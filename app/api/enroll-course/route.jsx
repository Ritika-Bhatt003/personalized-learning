import { coursesTable, enrollCoursesTable } from "@/config/schema";
import { db } from "@/config/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq, desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const { courseId } = await req.json();
        const user = await currentUser();

        if (!user?.primaryEmailAddress?.emailAddress) {
            return NextResponse.json({ error: "User not authenticated" }, { status: 401 });
        }

        const enrollCourses = await db.select().from(enrollCoursesTable)
            .where(and(
                eq(enrollCoursesTable.userEmail, user.primaryEmailAddress.emailAddress),
                eq(enrollCoursesTable.cid, courseId)
            ));

        if (enrollCourses.length === 0) {
            const result = await db.insert(enrollCoursesTable).values({
                cid: courseId,
                userEmail: user.primaryEmailAddress.emailAddress
            }).returning();
            return NextResponse.json(result);
        }

        return NextResponse.json({ resp: "Already Enrolled" });
    } catch (error) {
        console.error("Error in enroll-course POST:", error);
        return NextResponse.json(
            { error: "Internal server error", details: error.message },
            { status: 500 }
        );
    }
}


export async function GET(req) {
    try {
        const user = await currentUser();

        if (!user?.primaryEmailAddress?.emailAddress) {
            return NextResponse.json({ error: "User not authenticated" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const courseId = searchParams?.get("courseId");

        if (courseId) {
            // Check if user is enrolled in this course
            const enrollmentResult = await db
                .select()
                .from(coursesTable)
                .innerJoin(
                    enrollCoursesTable,
                    eq(coursesTable.cid, enrollCoursesTable.cid)
                )
                .where(and(
                    eq(enrollCoursesTable.userEmail, user.primaryEmailAddress.emailAddress),
                    eq(enrollCoursesTable.cid, courseId)
                ));

            if (enrollmentResult.length > 0) {
                return NextResponse.json(enrollmentResult[0]);
            }

            // If not enrolled, fetch just the course (allow viewing before enrollment)
            const courseResult = await db
                .select()
                .from(coursesTable)
                .where(eq(coursesTable.cid, courseId));

            if (courseResult.length > 0) {
                return NextResponse.json({
                    courses: courseResult[0],
                    enrollCourses: null
                });
            }

            return NextResponse.json({ error: "Course not found" }, { status: 404 });
        }

        // Get all enrolled courses for the user
        const result = await db
            .select()
            .from(coursesTable)
            .innerJoin(
                enrollCoursesTable,
                eq(coursesTable.cid, enrollCoursesTable.cid)
            )
            .where(eq(enrollCoursesTable.userEmail, user.primaryEmailAddress.emailAddress))
            .orderBy(desc(enrollCoursesTable.id));

        return NextResponse.json(result);
    } catch (error) {
        console.error("Error in enroll-course GET:", error);
        return NextResponse.json(
            { error: "Internal server error", details: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(req) {
    try {
        const { completedChapter, courseId } = await req.json();
        const user = await currentUser();

        if (!user?.primaryEmailAddress?.emailAddress) {
            return NextResponse.json({ error: "User not authenticated" }, { status: 401 });
        }

        const result = await db.update(enrollCoursesTable).set({
            completedChapters: completedChapter
        }).where(and(
            eq(enrollCoursesTable.cid, courseId),
            eq(enrollCoursesTable.userEmail, user.primaryEmailAddress.emailAddress)
        ))
        .returning();

        return NextResponse.json(result);
    } catch (error) {
        console.error("Error in enroll-course PUT:", error);
        return NextResponse.json(
            { error: "Internal server error", details: error.message },
            { status: 500 }
        );
    }
}

