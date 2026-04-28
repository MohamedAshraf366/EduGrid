import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Student, Teacher, Parent, SchoolClass, Subject, ClassSubjectAssignment,
  AttendanceRecord, Exam, Grade, TimetableSlot, FeeStructure, Invoice, Payment, User,
} from "@/types/domain";

const uid = () => Math.random().toString(36).slice(2, 10);

// ---------- Seed ----------
const seedSubjects: Subject[] = [
  { id: "sub_math", code: "MATH", name: "Mathematics" },
  { id: "sub_sci",  code: "SCI",  name: "Science" },
  { id: "sub_eng",  code: "ENG",  name: "English" },
  { id: "sub_ara",  code: "ARA",  name: "Arabic" },
  { id: "sub_isl",  code: "ISL",  name: "Islamic Studies" },
  { id: "sub_his",  code: "HIS",  name: "History" },
];

const seedClasses: SchoolClass[] = [
  { id: "cls_5a",  name: "Grade 5 - A",  grade: 5,  section: "A", capacity: 30, homeroomTeacherId: "tch_aisha" },
  { id: "cls_5b",  name: "Grade 5 - B",  grade: 5,  section: "B", capacity: 30, homeroomTeacherId: "tch_omar" },
  { id: "cls_8a",  name: "Grade 8 - A",  grade: 8,  section: "A", capacity: 32, homeroomTeacherId: "tch_layla" },
  { id: "cls_10a", name: "Grade 10 - A", grade: 10, section: "A", capacity: 28, homeroomTeacherId: "tch_khalid" },
];

const seedTeachers: Teacher[] = [
  { id: "tch_aisha",  staffNo: "T-001", fullName: "Aisha Al-Saud",   gender: "female", email: "aisha@school.sa",  phone: "0551111111", hireDate: "2020-09-01", subjectIds: ["sub_math","sub_sci"], salary: 9000 },
  { id: "tch_omar",   staffNo: "T-002", fullName: "Omar Al-Harbi",   gender: "male",   email: "omar@school.sa",   phone: "0552222222", hireDate: "2019-09-01", subjectIds: ["sub_eng"], salary: 8500 },
  { id: "tch_layla",  staffNo: "T-003", fullName: "Layla Al-Qahtani",gender: "female", email: "layla@school.sa",  phone: "0553333333", hireDate: "2021-02-01", subjectIds: ["sub_ara","sub_isl"], salary: 8800 },
  { id: "tch_khalid", staffNo: "T-004", fullName: "Khalid Al-Mutairi",gender: "male",  email: "khalid@school.sa", phone: "0554444444", hireDate: "2018-09-01", subjectIds: ["sub_his","sub_eng"], salary: 9500 },
];

const seedParents: Parent[] = [
  { id: "par_ahmed",  fullName: "Ahmed Al-Ghamdi",  phone: "0560000001", email: "ahmed@parent.sa",  studentIds: ["std_sara","std_yousef"] },
  { id: "par_fatima", fullName: "Fatima Al-Otaibi", phone: "0560000002", email: "fatima@parent.sa", studentIds: ["std_noura"] },
  { id: "par_majed",  fullName: "Majed Al-Dosari",  phone: "0560000003", email: "majed@parent.sa",  studentIds: ["std_faisal","std_reem"] },
];

const seedStudents: Student[] = [
  { id: "std_sara",   studentNo: "S-2024-001", fullName: "Sara Al-Ghamdi",   gender: "female", dob: "2014-03-12", classId: "cls_5a",  parentId: "par_ahmed",  enrollmentDate: "2024-09-01", guardianPhone: "0560000001" },
  { id: "std_yousef", studentNo: "S-2024-002", fullName: "Yousef Al-Ghamdi", gender: "male",   dob: "2011-07-22", classId: "cls_8a",  parentId: "par_ahmed",  enrollmentDate: "2024-09-01", guardianPhone: "0560000001" },
  { id: "std_noura",  studentNo: "S-2024-003", fullName: "Noura Al-Otaibi",  gender: "female", dob: "2014-11-05", classId: "cls_5a",  parentId: "par_fatima", enrollmentDate: "2024-09-01", guardianPhone: "0560000002" },
  { id: "std_faisal", studentNo: "S-2024-004", fullName: "Faisal Al-Dosari", gender: "male",   dob: "2009-01-18", classId: "cls_10a", parentId: "par_majed",  enrollmentDate: "2024-09-01", guardianPhone: "0560000003" },
  { id: "std_reem",   studentNo: "S-2024-005", fullName: "Reem Al-Dosari",   gender: "female", dob: "2014-06-30", classId: "cls_5b",  parentId: "par_majed",  enrollmentDate: "2024-09-01", guardianPhone: "0560000003" },
  { id: "std_ali",    studentNo: "S-2024-006", fullName: "Ali Al-Shehri",    gender: "male",   dob: "2011-04-09", classId: "cls_8a",  enrollmentDate: "2024-09-01" },
  { id: "std_huda",   studentNo: "S-2024-007", fullName: "Huda Al-Zahrani",  gender: "female", dob: "2009-08-14", classId: "cls_10a", enrollmentDate: "2024-09-01" },
  { id: "std_mohammed", studentNo: "S-2024-008", fullName: "Mohammed Al-Anzi", gender: "male", dob: "2014-12-02", classId: "cls_5b",  enrollmentDate: "2024-09-01" },
];

const seedAssignments: ClassSubjectAssignment[] = [
  { id: "asg_1", classId: "cls_5a",  subjectId: "sub_math", teacherId: "tch_aisha" },
  { id: "asg_2", classId: "cls_5a",  subjectId: "sub_sci",  teacherId: "tch_aisha" },
  { id: "asg_3", classId: "cls_5a",  subjectId: "sub_eng",  teacherId: "tch_omar" },
  { id: "asg_4", classId: "cls_5a",  subjectId: "sub_ara",  teacherId: "tch_layla" },
  { id: "asg_5", classId: "cls_8a",  subjectId: "sub_math", teacherId: "tch_aisha" },
  { id: "asg_6", classId: "cls_8a",  subjectId: "sub_eng",  teacherId: "tch_khalid" },
  { id: "asg_7", classId: "cls_10a", subjectId: "sub_his",  teacherId: "tch_khalid" },
  { id: "asg_8", classId: "cls_10a", subjectId: "sub_isl",  teacherId: "tch_layla" },
];

const seedExams: Exam[] = [
  { id: "exm_1", name: "Math Quiz 1",     type: "quiz",    classId: "cls_5a",  subjectId: "sub_math", date: "2025-10-15", maxScore: 20, weight: 10 },
  { id: "exm_2", name: "Math Midterm",    type: "midterm", classId: "cls_5a",  subjectId: "sub_math", date: "2025-11-20", maxScore: 50, weight: 30 },
  { id: "exm_3", name: "English Quiz",    type: "quiz",    classId: "cls_5a",  subjectId: "sub_eng",  date: "2025-10-22", maxScore: 20, weight: 15 },
  { id: "exm_4", name: "Math Final G8",   type: "final",   classId: "cls_8a",  subjectId: "sub_math", date: "2025-12-15", maxScore: 100, weight: 50 },
  { id: "exm_5", name: "History Midterm", type: "midterm", classId: "cls_10a", subjectId: "sub_his",  date: "2025-11-25", maxScore: 50, weight: 30 },
];

const seedGrades: Grade[] = [
  { id: "grd_1", examId: "exm_1", studentId: "std_sara",  score: 18 },
  { id: "grd_2", examId: "exm_1", studentId: "std_noura", score: 16 },
  { id: "grd_3", examId: "exm_2", studentId: "std_sara",  score: 44 },
  { id: "grd_4", examId: "exm_2", studentId: "std_noura", score: 39 },
  { id: "grd_5", examId: "exm_3", studentId: "std_sara",  score: 17 },
  { id: "grd_6", examId: "exm_4", studentId: "std_yousef",score: 82 },
  { id: "grd_7", examId: "exm_4", studentId: "std_ali",   score: 71 },
  { id: "grd_8", examId: "exm_5", studentId: "std_faisal",score: 41 },
  { id: "grd_9", examId: "exm_5", studentId: "std_huda",  score: 47 },
];

// Generate attendance for last 14 days
const seedAttendance: AttendanceRecord[] = [];
const statuses: AttendanceRecord["status"][] = ["present","present","present","present","present","late","absent","excused"];
for (let d = 0; d < 14; d++) {
  const date = new Date();
  date.setDate(date.getDate() - d);
  // skip Fri/Sat (5,6) — Saudi weekend
  if (date.getDay() === 5 || date.getDay() === 6) continue;
  const iso = date.toISOString().slice(0, 10);
  for (const s of seedStudents) {
    seedAttendance.push({
      id: `att_${iso}_${s.id}`,
      studentId: s.id,
      classId: s.classId,
      date: iso,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    });
  }
}

const seedTimetable: TimetableSlot[] = [
  // cls_5a — Sunday
  { id: "tt_1", classId: "cls_5a", subjectId: "sub_math", teacherId: "tch_aisha", day: 0, startTime: "08:00", endTime: "08:45", room: "101" },
  { id: "tt_2", classId: "cls_5a", subjectId: "sub_eng",  teacherId: "tch_omar",  day: 0, startTime: "09:00", endTime: "09:45", room: "101" },
  { id: "tt_3", classId: "cls_5a", subjectId: "sub_sci",  teacherId: "tch_aisha", day: 0, startTime: "10:00", endTime: "10:45", room: "Lab-1" },
  { id: "tt_4", classId: "cls_5a", subjectId: "sub_ara",  teacherId: "tch_layla", day: 0, startTime: "11:00", endTime: "11:45", room: "101" },
  // Monday
  { id: "tt_5", classId: "cls_5a", subjectId: "sub_math", teacherId: "tch_aisha", day: 1, startTime: "08:00", endTime: "08:45", room: "101" },
  { id: "tt_6", classId: "cls_5a", subjectId: "sub_ara",  teacherId: "tch_layla", day: 1, startTime: "09:00", endTime: "09:45", room: "101" },
  { id: "tt_7", classId: "cls_5a", subjectId: "sub_eng",  teacherId: "tch_omar",  day: 1, startTime: "10:00", endTime: "10:45", room: "101" },
  // Tuesday
  { id: "tt_8", classId: "cls_5a", subjectId: "sub_sci",  teacherId: "tch_aisha", day: 2, startTime: "08:00", endTime: "08:45", room: "Lab-1" },
  { id: "tt_9", classId: "cls_5a", subjectId: "sub_math", teacherId: "tch_aisha", day: 2, startTime: "09:00", endTime: "09:45", room: "101" },
  // cls_8a Sunday
  { id: "tt_10", classId: "cls_8a", subjectId: "sub_math", teacherId: "tch_aisha",  day: 0, startTime: "08:00", endTime: "08:45", room: "201" },
  { id: "tt_11", classId: "cls_8a", subjectId: "sub_eng",  teacherId: "tch_khalid", day: 0, startTime: "09:00", endTime: "09:45", room: "201" },
  // cls_10a Sunday
  { id: "tt_12", classId: "cls_10a", subjectId: "sub_his", teacherId: "tch_khalid", day: 0, startTime: "08:00", endTime: "08:45", room: "301" },
  { id: "tt_13", classId: "cls_10a", subjectId: "sub_isl", teacherId: "tch_layla",  day: 0, startTime: "09:00", endTime: "09:45", room: "301" },
];

const seedFees: FeeStructure[] = [
  { id: "fee_g5",  name: "Tuition Term 1 - Grade 5",  grade: 5,  amount: 8000,  dueDate: "2025-10-30" },
  { id: "fee_g8",  name: "Tuition Term 1 - Grade 8",  grade: 8,  amount: 10000, dueDate: "2025-10-30" },
  { id: "fee_g10", name: "Tuition Term 1 - Grade 10", grade: 10, amount: 12000, dueDate: "2025-10-30" },
];

const seedInvoices: Invoice[] = seedStudents.map((s, idx) => {
  const cls = seedClasses.find((c) => c.id === s.classId)!;
  const fee = seedFees.find((f) => f.grade === cls.grade)!;
  const isPaid = idx % 3 === 0;
  const isPartial = idx % 4 === 0 && !isPaid;
  return {
    id: `inv_${s.id}`,
    invoiceNo: `INV-2025-${String(idx + 1).padStart(4, "0")}`,
    studentId: s.id,
    feeStructureId: fee.id,
    amount: fee.amount,
    issuedAt: "2025-09-01",
    dueDate: fee.dueDate,
    status: isPaid ? "paid" : isPartial ? "partial" : "unpaid",
    paidAmount: isPaid ? fee.amount : isPartial ? fee.amount / 2 : 0,
  };
});

const seedPayments: Payment[] = seedInvoices
  .filter((i) => i.paidAmount > 0)
  .map((i) => ({
    id: `pay_${i.id}`,
    invoiceId: i.id,
    amount: i.paidAmount,
    method: "bank_transfer",
    paidAt: "2025-09-15",
    reference: `TXN-${i.invoiceNo}`,
  }));

const seedUsers: User[] = [
  { id: "usr_admin", username: "admin",   fullName: "School Admin",     role: "admin" },
  { id: "usr_tch_aisha", username: "aisha", fullName: "Aisha Al-Saud",  role: "teacher",   profileId: "tch_aisha" },
  { id: "usr_std_sara",  username: "sara",  fullName: "Sara Al-Ghamdi", role: "student",   profileId: "std_sara" },
  { id: "usr_par_ahmed", username: "ahmed", fullName: "Ahmed Al-Ghamdi",role: "parent",    profileId: "par_ahmed" },
  { id: "usr_acc",       username: "accountant", fullName: "Finance Officer", role: "accountant" },
];

interface State {
  users: User[];

  students: Student[];
  teachers: Teacher[];
  parents: Parent[];
  classes: SchoolClass[];
  subjects: Subject[];
  assignments: ClassSubjectAssignment[];
  attendance: AttendanceRecord[];
  exams: Exam[];
  grades: Grade[];
  timetable: TimetableSlot[];
  fees: FeeStructure[];
  invoices: Invoice[];
  payments: Payment[];

  // Students
  addStudent: (s: Omit<Student, "id">) => void;
  updateStudent: (id: string, p: Partial<Student>) => void;
  removeStudent: (id: string) => void;

  // Teachers
  addTeacher: (t: Omit<Teacher, "id">) => void;
  updateTeacher: (id: string, p: Partial<Teacher>) => void;
  removeTeacher: (id: string) => void;

  // Parents
  addParent: (p: Omit<Parent, "id">) => void;
  updateParent: (id: string, p: Partial<Parent>) => void;
  removeParent: (id: string) => void;

  // Classes
  addClass: (c: Omit<SchoolClass, "id">) => void;
  updateClass: (id: string, p: Partial<SchoolClass>) => void;
  removeClass: (id: string) => void;

  // Subjects
  addSubject: (s: Omit<Subject, "id">) => void;
  updateSubject: (id: string, p: Partial<Subject>) => void;
  removeSubject: (id: string) => void;

  // Assignments
  addAssignment: (a: Omit<ClassSubjectAssignment, "id">) => void;
  removeAssignment: (id: string) => void;

  // Attendance
  setAttendance: (record: Omit<AttendanceRecord, "id">) => void;
  bulkSetAttendance: (records: Omit<AttendanceRecord, "id">[]) => void;

  // Exams & Grades
  addExam: (e: Omit<Exam, "id">) => void;
  updateExam: (id: string, p: Partial<Exam>) => void;
  removeExam: (id: string) => void;
  setGrade: (g: Omit<Grade, "id">) => void;

  // Timetable
  addTimetableSlot: (s: Omit<TimetableSlot, "id">) => void;
  removeTimetableSlot: (id: string) => void;

  // Fees / Invoices / Payments
  addFee: (f: Omit<FeeStructure, "id">) => void;
  removeFee: (id: string) => void;
  addInvoice: (i: Omit<Invoice, "id">) => void;
  addPayment: (p: Omit<Payment, "id">) => void;

  resetSeed: () => void;
}

const initial = {
  users: seedUsers,
  students: seedStudents,
  teachers: seedTeachers,
  parents: seedParents,
  classes: seedClasses,
  subjects: seedSubjects,
  assignments: seedAssignments,
  attendance: seedAttendance,
  exams: seedExams,
  grades: seedGrades,
  timetable: seedTimetable,
  fees: seedFees,
  invoices: seedInvoices,
  payments: seedPayments,
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,

      addStudent: (s) => set((st) => ({ students: [...st.students, { ...s, id: uid() }] })),
      updateStudent: (id, p) => set((st) => ({ students: st.students.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeStudent: (id) => set((st) => ({
        students: st.students.filter((x) => x.id !== id),
        attendance: st.attendance.filter((a) => a.studentId !== id),
        grades: st.grades.filter((g) => g.studentId !== id),
        invoices: st.invoices.filter((i) => i.studentId !== id),
      })),

      addTeacher: (t) => set((st) => ({ teachers: [...st.teachers, { ...t, id: uid() }] })),
      updateTeacher: (id, p) => set((st) => ({ teachers: st.teachers.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeTeacher: (id) => set((st) => ({
        teachers: st.teachers.filter((x) => x.id !== id),
        assignments: st.assignments.filter((a) => a.teacherId !== id),
      })),

      addParent: (p) => set((st) => ({ parents: [...st.parents, { ...p, id: uid() }] })),
      updateParent: (id, p) => set((st) => ({ parents: st.parents.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeParent: (id) => set((st) => ({ parents: st.parents.filter((x) => x.id !== id) })),

      addClass: (c) => set((st) => ({ classes: [...st.classes, { ...c, id: uid() }] })),
      updateClass: (id, p) => set((st) => ({ classes: st.classes.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeClass: (id) => set((st) => ({ classes: st.classes.filter((x) => x.id !== id) })),

      addSubject: (s) => set((st) => ({ subjects: [...st.subjects, { ...s, id: uid() }] })),
      updateSubject: (id, p) => set((st) => ({ subjects: st.subjects.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeSubject: (id) => set((st) => ({ subjects: st.subjects.filter((x) => x.id !== id) })),

      addAssignment: (a) => set((st) => ({ assignments: [...st.assignments, { ...a, id: uid() }] })),
      removeAssignment: (id) => set((st) => ({ assignments: st.assignments.filter((x) => x.id !== id) })),

      setAttendance: (r) => set((st) => {
        const existing = st.attendance.find((x) => x.studentId === r.studentId && x.date === r.date);
        if (existing) {
          return { attendance: st.attendance.map((x) => (x.id === existing.id ? { ...x, ...r } : x)) };
        }
        return { attendance: [...st.attendance, { ...r, id: uid() }] };
      }),
      bulkSetAttendance: (records) => set((st) => {
        let next = [...st.attendance];
        for (const r of records) {
          const idx = next.findIndex((x) => x.studentId === r.studentId && x.date === r.date);
          if (idx >= 0) next[idx] = { ...next[idx], ...r };
          else next.push({ ...r, id: uid() });
        }
        return { attendance: next };
      }),

      addExam: (e) => set((st) => ({ exams: [...st.exams, { ...e, id: uid() }] })),
      updateExam: (id, p) => set((st) => ({ exams: st.exams.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeExam: (id) => set((st) => ({
        exams: st.exams.filter((x) => x.id !== id),
        grades: st.grades.filter((g) => g.examId !== id),
      })),
      setGrade: (g) => set((st) => {
        const existing = st.grades.find((x) => x.examId === g.examId && x.studentId === g.studentId);
        if (existing) {
          return { grades: st.grades.map((x) => (x.id === existing.id ? { ...x, ...g } : x)) };
        }
        return { grades: [...st.grades, { ...g, id: uid() }] };
      }),

      addTimetableSlot: (s) => set((st) => ({ timetable: [...st.timetable, { ...s, id: uid() }] })),
      removeTimetableSlot: (id) => set((st) => ({ timetable: st.timetable.filter((x) => x.id !== id) })),

      addFee: (f) => set((st) => ({ fees: [...st.fees, { ...f, id: uid() }] })),
      removeFee: (id) => set((st) => ({ fees: st.fees.filter((x) => x.id !== id) })),
      addInvoice: (i) => set((st) => ({ invoices: [...st.invoices, { ...i, id: uid() }] })),
      addPayment: (p) => set((st) => {
        const id = uid();
        const newPayment = { ...p, id };
        const updatedInvoices = st.invoices.map((inv) => {
          if (inv.id !== p.invoiceId) return inv;
          const newPaid = inv.paidAmount + p.amount;
          const status: Invoice["status"] =
            newPaid >= inv.amount ? "paid" : newPaid > 0 ? "partial" : inv.status;
          return { ...inv, paidAmount: newPaid, status };
        });
        return { payments: [...st.payments, newPayment], invoices: updatedInvoices };
      }),

      resetSeed: () => set({ ...initial }),
    }),
    { name: "edugrid-school-store-v1" },
  ),
);
