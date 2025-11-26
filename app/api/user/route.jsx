import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function POST(req) {
    try {
        const { email, name } = await req.json();

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 });
        }

        const users = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.email, email));

        if (!users || users.length === 0) {
            const result = await db
                .insert(usersTable)
                .values({
                    name: name,
                    email: email,
                })
                .returning();

            // returning() returns an array of inserted rows; return the first one
            return NextResponse.json(result?.[0] ?? result);
        }

        return NextResponse.json(users[0]);
    } catch (err) {
        console.error("/api/user POST error:", err);
        return NextResponse.json({ error: String(err) }, { status: 500 });
    }
}