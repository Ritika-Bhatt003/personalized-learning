import { NextResponse } from "next/server";
import { ai } from "../generate-course-layout/route";
import axios from 'axios';
import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { eq } from 'drizzle-orm';

const PROMPT = `
Depends on Chapter name and Topic Generate content for each topic in HTML
and give response in JSON format.
Schema:
{
  chapterName:<>,
  {
    topic:<>,
    content:<>  
  }
}
User Input:
`;

const YOUTUBE_BASE_URL = 'https://www.googleapis.com/youtube/v3/search';

const GetYoutubeVideo = async (topic) => {
  if (!process.env.YOUTUBE_API_KEY) return [];

  try {
    const resp = await axios.get(YOUTUBE_BASE_URL, {
      params: {
        part: 'snippet',
        q: topic,
        maxResults: 4,
        type: 'video',
        key: process.env.YOUTUBE_API_KEY,
      },
    });

    return (resp.data?.items || []).map(item => ({
      videoId: item?.id?.videoId || (item?.id?.kind === 'youtube#video' ? item?.id?.videoId || item?.id : undefined),
      title: item?.snippet?.title || '',
    }));
  } catch (err) {
    console.warn('GetYoutubeVideo error', err?.stack || err);
    return [];
  }
};

export async function POST(req) {
  try {
    const body = await req.json();
    const { courseJson, courseTitle, courseId } = body;

    // Handle dev fallback if GEMINI key is missing
    if (!process.env.GEMINI_API_KEY) {
      const fallback = (courseJson.chapters || []).map((chapter) => ({
        youtubeVideo: [],
        images: [],
        courseData: {
          chapterName: chapter?.chapterName || chapter?.name || 'Chapter',
          topics: (chapter?.topics || []).map((t, i) => ({
            topic: t || `Topic ${i + 1}`,
            content: 'Sample content (dev fallback)'
          })),
        },
      }));

      try {
        await db.update(coursesTable)
          .set({ courseContent: fallback })
          .where(eq(coursesTable.cid, courseId));
      } catch (e) {
        console.warn('Failed to write fallback CourseContent to DB', e?.stack || e);
      }

      return NextResponse.json({ courseName: courseTitle, CourseContent: fallback });
    }

    if (!courseJson || !Array.isArray(courseJson.chapters)) {
      return NextResponse.json({ error: 'Invalid input: courseJson.chapters missing' }, { status: 400 });
    }

    const promises = courseJson.chapters.map(async (chapter, idx) => {
      try {
        const model = 'gemini-2.5-flash-lite';
        const config = { responseMimeType: 'text/plain' };
        const contents = [{
          role: 'user',
          parts: [{ text: PROMPT + JSON.stringify(chapter) }],
        }];

        // Generate content
        let parsedContent = {};
        try {
          const response = await ai.models.generateContent({ model, config, contents });
          const raw = response?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
          parsedContent = JSON.parse(cleaned);
        } catch (genErr) {
          console.warn(`Content generation failed for chapter ${idx}:`, genErr?.stack || genErr);
          parsedContent = {
            chapterName: chapter?.chapterName || 'Chapter',
            topics: (chapter?.topics || []).map((t, i) => ({ topic: t || `Topic ${i + 1}`, content: 'Sample content (fallback)' }))
          };
        }

        // Fetch YouTube videos safely
        let youtubeData = [];
        try {
          const youtubeQuery = chapter?.chapterName || chapter?.name || 'Chapter';
          youtubeData = await GetYoutubeVideo(youtubeQuery);
        } catch (ytErr) {
          console.warn(`YouTube fetch failed for chapter ${idx}:`, ytErr?.stack || ytErr);
          youtubeData = [];
        }

        // Skip image generation for now (empty array or placeholder)
        const imageData = []; // or ["https://placehold.co/1024x1024?text=AI+Image"]

        return { youtubeVideo: youtubeData, images: imageData, courseData: parsedContent };
      } catch (err) {
        console.error(`Unexpected error for chapter ${idx}:`, err?.stack || err);
        return { youtubeVideo: [], images: [], courseData: {} };
      }
    });

    const CourseContent = await Promise.all(promises);

    await db.update(coursesTable)
      .set({ courseContent: CourseContent })
      .where(eq(coursesTable.cid, courseId));

    return NextResponse.json({ courseName: courseTitle, CourseContent });
  } catch (err) {
    console.error('generate-course-content POST error', err?.stack || err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: process.env.NODE_ENV === 'development' ? String(err) : undefined },
      { status: 500 }
    );
  }
}
