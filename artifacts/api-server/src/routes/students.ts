import { Router, type IRouter } from "express";
import { and, desc, eq, ilike } from "drizzle-orm";
import { db, studentsTable } from "@workspace/db";
import {
  CreateStudentBody,
  CreateStudentResponse,
  DeleteStudentParams,
  GetDashboardSummaryResponse,
  GetStudentParams,
  GetStudentResponse,
  ListStudentsQueryParams,
  ListStudentsResponse,
  UpdateStudentBody,
  UpdateStudentParams,
  UpdateStudentResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const seedStudents = [
  {
    studentId: "STU-2024-001",
    firstName: "Aarav",
    lastName: "Mehta",
    email: "aarav.mehta@example.edu",
    phone: "+91 98765 43210",
    program: "Computer Science",
    year: 3,
    status: "active",
    gpa: 3.82,
    attendance: 94,
    joinedAt: "2022-08-15",
    avatarColor: "#7c3aed",
  },
  {
    studentId: "STU-2024-002",
    firstName: "Maya",
    lastName: "Sharma",
    email: "maya.sharma@example.edu",
    phone: "+91 99887 77665",
    program: "Business Administration",
    year: 2,
    status: "active",
    gpa: 3.56,
    attendance: 89,
    joinedAt: "2023-08-18",
    avatarColor: "#0891b2",
  },
  {
    studentId: "STU-2023-014",
    firstName: "Rohan",
    lastName: "Iyer",
    email: "rohan.iyer@example.edu",
    phone: "+91 91234 56789",
    program: "Data Science",
    year: 4,
    status: "graduated",
    gpa: 3.91,
    attendance: 97,
    joinedAt: "2021-08-12",
    avatarColor: "#ea580c",
  },
  {
    studentId: "STU-2024-008",
    firstName: "Nisha",
    lastName: "Patel",
    email: "nisha.patel@example.edu",
    phone: "+91 90909 87654",
    program: "Psychology",
    year: 1,
    status: "active",
    gpa: 3.28,
    attendance: 86,
    joinedAt: "2024-08-20",
    avatarColor: "#db2777",
  },
];

async function ensureSeeded() {
  const existing = await db.select({ id: studentsTable.id }).from(studentsTable).limit(1);
  if (existing.length === 0) {
    await db.insert(studentsTable).values(seedStudents);
  }
}

router.get("/students", async (req, res): Promise<void> => {
  await ensureSeeded();
  const query = ListStudentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const filters = [];
  if (query.data.search) {
    filters.push(ilike(studentsTable.firstName, `%${query.data.search}%`));
  }
  if (query.data.status) {
    filters.push(eq(studentsTable.status, query.data.status));
  }
  const students = await db
    .select()
    .from(studentsTable)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(studentsTable.id));
  res.json(ListStudentsResponse.parse(students));
});

router.post("/students", async (req, res): Promise<void> => {
  const body = CreateStudentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [student] = await db
    .insert(studentsTable)
    .values({ ...body.data, avatarColor: body.data.avatarColor ?? "#7c3aed" })
    .returning();
  res.status(201).json(CreateStudentResponse.parse(student));
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(GetStudentResponse.parse(student));
});

router.patch("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateStudentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const [student] = await db
    .update(studentsTable)
    .set(body.data)
    .where(eq(studentsTable.id, params.data.id))
    .returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(UpdateStudentResponse.parse(student));
});

router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [student] = await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  await ensureSeeded();
  const students = await db.select().from(studentsTable).orderBy(desc(studentsTable.id));
  const activeStudents = students.filter((student) => student.status === "active").length;
  const graduatedStudents = students.filter((student) => student.status === "graduated").length;
  const programCounts = new Map<string, number>();
  students.forEach((student) => programCounts.set(student.program, (programCounts.get(student.program) ?? 0) + 1));
  const summary = {
    totalStudents: students.length,
    activeStudents,
    graduatedStudents,
    averageGpa: students.length ? Number((students.reduce((sum, student) => sum + student.gpa, 0) / students.length).toFixed(2)) : 0,
    averageAttendance: students.length ? Number((students.reduce((sum, student) => sum + student.attendance, 0) / students.length).toFixed(1)) : 0,
    programBreakdown: Array.from(programCounts, ([program, count]) => ({ program, count })),
    recentStudents: students.slice(0, 4),
  };
  res.json(GetDashboardSummaryResponse.parse(summary));
});

export default router;