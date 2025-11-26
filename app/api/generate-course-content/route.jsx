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

export async function POST(req) {
  try {
    const body = await req.json();
    console.log('generate-course-content POST body:', JSON.stringify(body));
    const { courseJson, courseTitle, courseId } = body;

    if (!process.env.GEMINI_API_KEY) {
      // In production we require the GEMINI key. In development, return a fallback so UI can be tested.
      if (process.env.NODE_ENV === 'production') {
        console.error('GEMINI_API_KEY is not set on the server. AI calls will fail.');
        return NextResponse.json({ error: 'GEMINI_API_KEY not set on server' }, { status: 500 });
      }

      console.warn('GEMINI_API_KEY not set — returning development fallback CourseContent');
      const fallback = (courseJson.chapters || []).map((chapter) => ({
        youtubeVideo: [],
        courseData: {
          chapterName: chapter?.chapterName || chapter?.chapterNames || chapter?.name || 'Chapter',
          topics: (chapter?.topics || []).map((t, i) => ({ topic: t || `Topic ${i + 1}`, content: 'Sample content (dev fallback)' })),
        },
      }));

      // write fallback to DB if possible (best-effort)
      try {
        await db.update(coursesTable).set({ courseContent: fallback }).where(eq(coursesTable.cid, courseId));
      } catch (e) {
        console.warn('Failed to write fallback CourseContent to DB', e?.stack || e);
      }

      return NextResponse.json({ courseName: courseTitle, CourseContent: fallback });
    }

    if (!courseJson || !Array.isArray(courseJson.chapters)) {
      console.error('Invalid input for generate-course-content, missing chapters');
      return NextResponse.json({ error: 'Invalid input: courseJson.chapters missing' }, { status: 400 });
    }

    const promises = courseJson.chapters.map(async (chapter, idx) => {
      try {
        const config = { responseMimeType: 'text/plain' };
        const model = 'gemini-2.0-flash';
        const contents = [
          {
            role: 'user',
            parts: [
              {
                text: PROMPT + JSON.stringify(chapter),
              },
            ],
          },
        ];

        const response = await ai.models.generateContent({ model, config, contents });
        const raw = response?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
        try {
          const parsed = JSON.parse(cleaned);
          console.log(`Chapter ${idx} parsed result:`, JSON.stringify(parsed));
          const youtubeQuery = chapter?.chapterName || chapter?.chapterNames || chapter?.name || chapter?.title;
          const youtubeData = await GetYoutubeVideo(youtubeQuery);
          console.log({
            youtubeVideo: youtubeData, courseData: parsed
          })
          
          return { youtubeVideo: youtubeData, courseData: parsed };
        } catch (parseErr) {
          console.warn(`Chapter ${idx} parse error:`, String(parseErr));
          return { parseError: String(parseErr), raw: cleaned };
        }
      } catch (chapterErr) {
        console.error(`Error generating content for chapter ${idx}:`, chapterErr?.stack || chapterErr);
        return { error: String(chapterErr) };
      }
    });

    const CourseContent = await Promise.all(promises);

    const dbResp= await db.update(coursesTable).set({
      courseContent: CourseContent
    }).where(eq(coursesTable.cid, courseId));

    try {
      console.log('generate-course-content request:', { courseTitle, courseId });
      console.log('Generated CourseContent:', JSON.stringify(CourseContent, null, 2));
    } catch (logErr) {
      console.log('Error logging generated content', logErr);
    }

    return NextResponse.json({ courseName: courseTitle, CourseContent });
  } catch (err) {
    console.error('generate-course-content POST error', err?.stack || err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: process.env.NODE_ENV === 'development' ? String(err) : undefined },
      { status: 500 }
    );
  }
}


const YOUTUBE_BASE_URL= 'https://www.googleapis.com/youtube/v3/search'
const GetYoutubeVideo = async (topic) => {
  // Return empty list if no API key is configured
  if (!process.env.YOUTUBE_API_KEY) {
    console.warn('GetYoutubeVideo: YOUTUBE_API_KEY not configured');
    return [];
  }

  const params = {
    part: 'snippet',
    q: topic,
    maxResults: 4,
    type: 'video',
    key: process.env.YOUTUBE_API_KEY,
  };

  try {
    const resp = await axios.get(YOUTUBE_BASE_URL, { params });
    const youtubeVideoListResp = resp.data?.items || [];
    const youtubeVideoList = [];

    youtubeVideoListResp.forEach((item) => {
      const data = {
        videoId: item?.id?.videoId || (item?.id?.kind === 'youtube#video' ? item?.id?.videoId || item?.id : undefined),
        title: item?.snippet?.title || '',
      };
      youtubeVideoList.push(data);
    });

    console.log('youtubeVideoList', youtubeVideoList);
    return youtubeVideoList;
  } catch (err) {
    console.error('GetYoutubeVideo error', err?.stack || err);
    return [];
  }
};