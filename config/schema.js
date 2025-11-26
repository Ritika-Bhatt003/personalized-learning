import { integer, jsonb, pgTable, varchar, text, boolean } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  subscriptionId: varchar()
});

export const coursesTable = pgTable("courses", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  cid: varchar().notNull().unique(),
  name: varchar(),
  description: varchar(),
  noOfChapters: integer().notNull(),
  includeVideo: boolean().default(false),
  level: varchar().notNull(),
  category: varchar(),

  courseJson: jsonb("courseJson").notNull(),

  bannerImageURL: varchar().default(''),
  courseContent: jsonb().default('{}'),
  userEmail: varchar("userEmail")
    .references(() => usersTable.email)
    .notNull()
});

export const enrollCoursesTable = pgTable("enrollCourses", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  cid: varchar('cid').references(() => coursesTable.cid),
  userEmail: varchar("userEmail").references(() => usersTable.email).notNull(),
  completedChapters: jsonb()
})