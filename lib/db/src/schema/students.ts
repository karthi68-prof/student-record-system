import { date, integer, pgTable, real, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  studentId: text("student_id").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  program: text("program").notNull(),
  year: integer("year").notNull(),
  status: text("status").notNull(),
  gpa: real("gpa").notNull(),
  attendance: real("attendance").notNull(),
  joinedAt: date("joined_at", { mode: "string" }).notNull(),
  avatarColor: text("avatar_color").notNull(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;