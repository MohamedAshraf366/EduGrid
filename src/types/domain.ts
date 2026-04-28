// Domain types — School Management System (Educational ERP)
// All currency in SAR. All persistence via localStorage (zustand/persist).

export type Role = "admin" | "teacher" | "student" | "parent" | "accountant";

export type Gender = "male" | "female";

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  email?: string;
  /** linked profile id depending on role */
  profileId?: string;
}

export interface Student {
  id: string;
  studentNo: string; // school registration number
  fullName: string;
  gender: Gender;
  dob: string; // ISO date
  classId: string;
  parentId?: string;
  enrollmentDate: string; // ISO
  guardianPhone?: string;
  address?: string;
}

export interface Teacher {
  id: string;
  staffNo: string;
  fullName: string;
  gender: Gender;
  email?: string;
  phone?: string;
  hireDate: string;
  /** subject ids the teacher can teach */
  subjectIds: string[];
  salary: number; // SAR / month
}

export interface Parent {
  id: string;
  fullName: string;
  phone?: string;
  email?: string;
  /** linked student ids */
  studentIds: string[];
}

export interface SchoolClass {
  id: string;
  name: string; // e.g. "Grade 5 - A"
  grade: number; // 1..12
  section: string; // A / B / C
  homeroomTeacherId?: string;
  capacity: number;
}

export interface Subject {
  id: string;
  code: string; // "MATH"
  name: string; // "Mathematics"
}

/** A teacher teaches a subject to a class */
export interface ClassSubjectAssignment {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
}

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // ISO date (YYYY-MM-DD)
  status: AttendanceStatus;
  note?: string;
}

export type ExamType = "quiz" | "midterm" | "final" | "assignment";

export interface Exam {
  id: string;
  name: string;
  type: ExamType;
  classId: string;
  subjectId: string;
  date: string; // ISO date
  maxScore: number;
  weight: number; // 0..100 (% of final grade)
}

export interface Grade {
  id: string;
  examId: string;
  studentId: string;
  score: number; // 0..maxScore
  remark?: string;
}

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // Sun=0..Sat=6

export interface TimetableSlot {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  day: DayOfWeek;
  /** "08:00" .. "14:00" */
  startTime: string;
  endTime: string;
  room?: string;
}

export interface FeeStructure {
  id: string;
  name: string; // "Tuition Term 1"
  grade: number; // applies to a grade
  amount: number; // SAR
  dueDate: string; // ISO
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  studentId: string;
  feeStructureId: string;
  amount: number;
  issuedAt: string; // ISO
  dueDate: string; // ISO
  status: "unpaid" | "partial" | "paid" | "overdue";
  paidAmount: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: "cash" | "card" | "bank_transfer";
  paidAt: string; // ISO
  reference?: string;
}
