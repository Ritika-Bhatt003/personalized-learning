import { coursesTable, enrollCoursesTable } from "@/config/schema";
import { db } from "@/config/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq, desc } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { courseId } = await req.json();
    const user = await currentUser();

    const enrollCourses = await db.select().from(enrollCoursesTable)
        .where(and(
            eq(enrollCoursesTable.userEmail, user?.primaryEmailAddress.emailAddress),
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
}


export async function GET(req) {
    const user = await currentUser();

    const result = await db
        .select()
        .from(coursesTable)
        .innerJoin(
            enrollCoursesTable,
            eq(coursesTable.cid, enrollCoursesTable.cid)
        )
        .where(eq(enrollCoursesTable.userEmail, user?.primaryEmailAddress.emailAddress))
        .orderBy(desc(enrollCoursesTable.id));

    return NextResponse.json(result);
}
