import { db } from '@/config/db';
import { coursesTable } from '@/config/schema';
import { auth, currentUser } from '@clerk/nextjs/server';
import { GoogleGenAI } from '@google/genai';
import axios from 'axios';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';

const PROMPT = `
Generate Learning Course depends on following details. In which Make sure to add Course Name, Description, Course Banner Image Prompt (Create a modern, flat-style 2D digital illustration representing user Topic. Include UI/UX elements such as mockup screens, text blocks, icons, buttons, and creative workspace tools. Add symbolic elements related to user Course, like sticky notes, design components, and visual aids. Use a vibrant color palette (blues, purples, oranges) with a clean, professional look. The illustration should feel creative, tech-savvy, and educational, ideal for visualizing concepts in user Course) for Course Banner in 3d format Chapter Name, topic under each chapters , Duration for each chapters etc, in JSON format only
Schema :
{
  "course": {
    "name": "string",
    "description": "string",
    "category": "string",
    "level": "string",
    "includeVideo": "boolean",
    "noOfChapters": "number",
    "bannerImagePrompt": "string",
    "chapters": [
      {
        "chapterNames": "string",
        "duration": "string",
        "topics": [
          "string"
        ]
      }
    ]
  }
}
User Input:
`;

export const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req) {
  try {
    const { courseId, ...formData } = await req.json();
    const user = await currentUser();
    const { has } = await auth();
    const hasPremiumAccess = has({ plan: 'starter' });

    // Check course creation limit for non-premium users
    if (!hasPremiumAccess) {
      const result = await db.select().from(coursesTable)
        .where(eq(coursesTable.userEmail, user?.primaryEmailAddress.emailAddress));
      if (result?.length >= 1) {
        return NextResponse.json({ resp: 'limit exceed' });
      }
    }

    // Generate course content using Gemini
    const config = { responseMimeType: 'text/plain' };
    const model = 'gemini-2.5-flash-lite';
    const contents = [{ role: 'user', parts: [{ text: PROMPT + JSON.stringify(formData) }] }];

    let JSONResp = {};
    try {
      const response = await ai.models.generateContent({ model, config, contents });
      const rawResp = response?.candidates[0]?.content.parts[0]?.text || '';
      const cleaned = rawResp.replace('```json', '').replace('```', '').trim();
      JSONResp = JSON.parse(cleaned);
    } catch (genErr) {
      console.warn('Gemini content generation failed, using fallback:', genErr?.stack || genErr);
      JSONResp = {
        course: {
          name: formData.courseName || 'Course',
          description: formData.description || 'Sample description',
          category: formData.category || 'General',
          level: formData.level || 'Beginner',
          includeVideo: false,
          noOfChapters: formData.noOfChapters || 1,
          bannerImagePrompt: formData.bannerImagePrompt || 'Sample course banner',
          chapters: formData.chapters || [],
        },
      };
    }

    // Extract image prompt
    const ImagePrompt = JSONResp?.course?.bannerImagePrompt || 'Sample course banner';

    // Generate banner image safely
    let bannerImageURL = '';
    try {
      bannerImageURL = await GenerateImage(ImagePrompt);
    } catch (imgErr) {
      console.warn('Image generation failed, using placeholder:', imgErr?.stack || imgErr);
      bannerImageURL = 'https://placehold.co/1024x1024?text=Course+Banner';
    }

    // Insert course into DB
    await db.insert(coursesTable).values({
      ...formData,
      courseJson: JSONResp,
      userEmail: user?.primaryEmailAddress?.emailAddress,
      cid: courseId,
      bannerImageURL: bannerImageURL,
    });

    return NextResponse.json({ courseId: courseId });
  } catch (err) {
    console.error('POST /generate-course error:', err?.stack || err);
    return NextResponse.json(
      { error: 'Internal Server Error', details: process.env.NODE_ENV === 'development' ? String(err) : undefined },
      { status: 500 }
    );
  }
}

// Safe GenerateImage function
const GenerateImage = async (ImagePrompt) => {
  const BASE_URL = 'https://aigurulab.tech';
  try {
    const result = await axios.post(
      BASE_URL + '/api/generate-image',
      {
        width: 1024,
        height: 1024,
        input: ImagePrompt,
        model: 'flux',
        aspectRatio: '16:9',
      },
      {
        headers: {
          'x-api-key': process?.env?.AI_GURU_LAB_API,
          'Content-Type': 'application/json',
        },
      }
    );
    return result.data.image || 'https://placehold.co/1024x1024?text=Course+Banner';
  } catch (err) {
    console.warn('GenerateImage API call failed:', err?.stack || err);
    return 'https://placehold.co/1024x1024?text=Course+Banner';
  }
};
