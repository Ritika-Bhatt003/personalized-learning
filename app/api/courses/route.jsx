import { db } from "@/config/db";
import { coursesTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET(req){
    try {
            const { searchParams } = new URL(req.url);
            const courseId = searchParams?.get('courseId');
            const user = await currentUser();

            if(courseId==0){
                const result = await db.select().from(coursesTable)
                .where(sql`${coursesTable.courseContent}::jsonb != '{}' :: jsonb`);
                console.log('GET /api/courses result (all):', result);

                if (!result || result.length === 0) {
                    return NextResponse.json([]);
                }

                return NextResponse.json(result);
            }

            if (courseId) {
                const result = await db.select().from(coursesTable).where(eq(coursesTable.cid, courseId));
                console.log('GET /api/courses result (single):', result);

                if (!result || result.length === 0) {
                    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
                }

                return NextResponse.json(result[0]);
            } else {
                // return courses for the current user (if available)
                const userEmail = user?.primaryEmailAddress?.emailAddress;
                if (!userEmail) {
                    // no user available - return empty list
                    return NextResponse.json([]);
                }

                const result = await db.select().from(coursesTable).where(eq(coursesTable.userEmail, userEmail));
                console.log('GET /api/courses result (user list):', result?.length ?? 0);

                return NextResponse.json(result || []);
            }
    } catch (err) {
        console.error('/api/courses GET error:', err);
        return NextResponse.json({ error: String(err) }, { status: 500 });
    }
}