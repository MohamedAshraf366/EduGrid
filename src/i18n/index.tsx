import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, string>;

const en: Dict = {
  // Brand
  "brand.name": "EduGrid",
  "brand.tag": "School Management System",

  // Roles
  "role.admin": "Administrator",
  "role.teacher": "Teacher",
  "role.student": "Student",
  "role.parent": "Parent",
  "role.accountant": "Accountant",

  // Auth
  "auth.signin": "Sign in",
  "auth.signin.title": "Welcome back",
  "auth.signin.subtitle": "Choose a demo account to explore the system",
  "auth.username": "Username",
  "auth.password": "Password",
  "auth.password.hint": "Demo: any password works",
  "auth.demo": "Demo accounts",
  "auth.signout": "Sign out",
  "auth.switch": "Switch account",

  // Nav
  "nav.dashboard": "Dashboard",
  "nav.students": "Students",
  "nav.teachers": "Teachers",
  "nav.parents": "Parents",
  "nav.classes": "Classes",
  "nav.subjects": "Subjects",
  "nav.attendance": "Attendance",
  "nav.exams": "Exams",
  "nav.grades": "Grades",
  "nav.timetable": "Timetable",
  "nav.fees": "Fee Structure",
  "nav.invoices": "Invoices",
  "nav.payments": "Payments",
  "nav.myclass": "My Class",
  "nav.mychildren": "My Children",
  "nav.mygrades": "My Grades",
  "nav.myattendance": "My Attendance",
  "nav.section.academic": "Academic",
  "nav.section.people": "People",
  "nav.section.finance": "Finance",
  "nav.footer": "Demo · localStorage",

  // Common
  "common.add": "Add",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.close": "Close",
  "common.search": "Search…",
  "common.all": "All",
  "common.actions": "Actions",
  "common.name": "Name",
  "common.fullName": "Full name",
  "common.email": "Email",
  "common.phone": "Phone",
  "common.gender": "Gender",
  "common.male": "Male",
  "common.female": "Female",
  "common.date": "Date",
  "common.status": "Status",
  "common.amount": "Amount",
  "common.total": "Total",
  "common.empty": "No records yet.",
  "common.confirm.delete": "Are you sure you want to delete this?",
  "common.export": "Export",
  "common.print": "Print",
  "common.reset": "Reset demo data",
  "common.view": "View",
  "common.create": "Create",
  "common.update": "Update",
  "common.required": "Required",
  "common.optional": "Optional",
  "common.yes": "Yes",
  "common.no": "No",

  // Dashboard
  "dash.welcome": "Welcome back,",
  "dash.overview": "School overview",
  "dash.students.total": "Total students",
  "dash.teachers.total": "Total teachers",
  "dash.classes.total": "Active classes",
  "dash.attendance.today": "Today's attendance",
  "dash.fees.collected": "Fees collected",
  "dash.fees.pending": "Pending payments",
  "dash.recent.attendance": "Recent attendance",
  "dash.upcoming.exams": "Upcoming exams",
  "dash.outstanding.invoices": "Outstanding invoices",
  "dash.my.classes.today": "Today's classes",
  "dash.my.upcoming.exams": "Your upcoming exams",
  "dash.my.average": "Overall average",
  "dash.my.attendance.rate": "Attendance rate",
  "dash.children.summary": "Your children",
  "dash.no.classes.today": "No classes scheduled today.",

  // Students
  "std.title": "Students",
  "std.subtitle": "Manage student enrollment, profile and class assignment.",
  "std.add": "Add student",
  "std.new": "New student",
  "std.edit": "Edit student",
  "std.no": "Student #",
  "std.dob": "Date of birth",
  "std.class": "Class",
  "std.parent": "Parent",
  "std.guardianPhone": "Guardian phone",
  "std.address": "Address",
  "std.enrollDate": "Enrollment date",
  "std.noParent": "— None —",
  "std.profile": "Student profile",

  // Teachers
  "tch.title": "Teachers",
  "tch.subtitle": "Faculty members, subjects they teach and salary records.",
  "tch.add": "Add teacher",
  "tch.new": "New teacher",
  "tch.edit": "Edit teacher",
  "tch.staffNo": "Staff #",
  "tch.subjects": "Subjects",
  "tch.hireDate": "Hire date",
  "tch.salary": "Monthly salary",

  // Parents
  "par.title": "Parents",
  "par.subtitle": "Guardian contacts and their linked students.",
  "par.add": "Add parent",
  "par.new": "New parent",
  "par.edit": "Edit parent",
  "par.children": "Children",
  "par.linked": "linked",

  // Classes
  "cls.title": "Classes",
  "cls.subtitle": "Class sections by grade with their homeroom teacher.",
  "cls.add": "Add class",
  "cls.new": "New class",
  "cls.edit": "Edit class",
  "cls.grade": "Grade",
  "cls.section": "Section",
  "cls.capacity": "Capacity",
  "cls.homeroom": "Homeroom teacher",
  "cls.enrolled": "Enrolled",

  // Subjects
  "sub.title": "Subjects",
  "sub.subtitle": "The curriculum: subjects taught across grades.",
  "sub.add": "Add subject",
  "sub.new": "New subject",
  "sub.edit": "Edit subject",
  "sub.code": "Code",

  // Attendance
  "att.title": "Attendance",
  "att.subtitle": "Mark daily student attendance per class.",
  "att.markAll.present": "Mark all present",
  "att.save": "Save attendance",
  "att.saved": "Attendance saved",
  "att.status.present": "Present",
  "att.status.absent": "Absent",
  "att.status.late": "Late",
  "att.status.excused": "Excused",
  "att.summary": "{present}/{total} present · {absent} absent · {late} late",
  "att.selectClass": "Select a class",

  // Exams
  "exm.title": "Exams",
  "exm.subtitle": "Schedule exams, quizzes and assignments per class & subject.",
  "exm.add": "Add exam",
  "exm.new": "New exam",
  "exm.edit": "Edit exam",
  "exm.maxScore": "Max score",
  "exm.weight": "Weight (%)",
  "exm.type": "Type",
  "exm.type.quiz": "Quiz",
  "exm.type.midterm": "Midterm",
  "exm.type.final": "Final",
  "exm.type.assignment": "Assignment",

  // Grades
  "grd.title": "Grades",
  "grd.subtitle": "Enter and review student scores per exam.",
  "grd.score": "Score",
  "grd.average": "Average",
  "grd.percentage": "%",
  "grd.selectExam": "Select an exam",
  "grd.notGraded": "Not graded",
  "grd.saved": "Grade saved",

  // Timetable
  "tt.title": "Timetable",
  "tt.subtitle": "Weekly schedule per class.",
  "tt.add": "Add slot",
  "tt.new": "New slot",
  "tt.day": "Day",
  "tt.start": "Start time",
  "tt.end": "End time",
  "tt.room": "Room",
  "tt.day.0": "Sunday",
  "tt.day.1": "Monday",
  "tt.day.2": "Tuesday",
  "tt.day.3": "Wednesday",
  "tt.day.4": "Thursday",
  "tt.day.5": "Friday",
  "tt.day.6": "Saturday",

  // Fees / Invoices
  "fee.title": "Fee Structure",
  "fee.subtitle": "Term fees configured per grade.",
  "fee.add": "Add fee",
  "fee.new": "New fee structure",
  "fee.dueDate": "Due date",

  "inv.title": "Invoices",
  "inv.subtitle": "Student invoices, statuses and outstanding balances.",
  "inv.no": "Invoice #",
  "inv.issued": "Issued",
  "inv.due": "Due",
  "inv.balance": "Balance",
  "inv.paid": "Paid",
  "inv.collect": "Record payment",
  "inv.status.unpaid": "Unpaid",
  "inv.status.partial": "Partial",
  "inv.status.paid": "Paid",
  "inv.status.overdue": "Overdue",
  "inv.generate": "Generate invoices",
  "inv.generated": "{n} invoice(s) generated",

  "pay.title": "Payments",
  "pay.subtitle": "Recorded payments against invoices.",
  "pay.method": "Method",
  "pay.method.cash": "Cash",
  "pay.method.card": "Card",
  "pay.method.bank_transfer": "Bank transfer",
  "pay.reference": "Reference",
  "pay.recorded": "Payment recorded",
  "pay.amount.placeholder": "Amount in SAR",

  // Time greetings
  "greet.morning": "Good morning",
  "greet.afternoon": "Good afternoon",
  "greet.evening": "Good evening",
};

const ar: Dict = {
  "brand.name": "إدوجريد",
  "brand.tag": "نظام إدارة المدارس",

  "role.admin": "مدير النظام",
  "role.teacher": "معلم",
  "role.student": "طالب",
  "role.parent": "ولي أمر",
  "role.accountant": "محاسب",

  "auth.signin": "تسجيل الدخول",
  "auth.signin.title": "أهلاً بعودتك",
  "auth.signin.subtitle": "اختر حسابًا تجريبيًا لاستكشاف النظام",
  "auth.username": "اسم المستخدم",
  "auth.password": "كلمة المرور",
  "auth.password.hint": "تجريبي: أي كلمة مرور تعمل",
  "auth.demo": "حسابات تجريبية",
  "auth.signout": "تسجيل الخروج",
  "auth.switch": "تبديل الحساب",

  "nav.dashboard": "لوحة التحكم",
  "nav.students": "الطلاب",
  "nav.teachers": "المعلمون",
  "nav.parents": "أولياء الأمور",
  "nav.classes": "الفصول",
  "nav.subjects": "المواد الدراسية",
  "nav.attendance": "الحضور والغياب",
  "nav.exams": "الاختبارات",
  "nav.grades": "الدرجات",
  "nav.timetable": "الجدول الدراسي",
  "nav.fees": "هيكل الرسوم",
  "nav.invoices": "الفواتير",
  "nav.payments": "المدفوعات",
  "nav.myclass": "فصلي",
  "nav.mychildren": "أبنائي",
  "nav.mygrades": "درجاتي",
  "nav.myattendance": "حضوري",
  "nav.section.academic": "أكاديمي",
  "nav.section.people": "الأشخاص",
  "nav.section.finance": "الماليات",
  "nav.footer": "نسخة تجريبية · تخزين محلي",

  "common.add": "إضافة",
  "common.save": "حفظ",
  "common.cancel": "إلغاء",
  "common.delete": "حذف",
  "common.edit": "تعديل",
  "common.close": "إغلاق",
  "common.search": "بحث…",
  "common.all": "الكل",
  "common.actions": "إجراءات",
  "common.name": "الاسم",
  "common.fullName": "الاسم الكامل",
  "common.email": "البريد الإلكتروني",
  "common.phone": "الهاتف",
  "common.gender": "الجنس",
  "common.male": "ذكر",
  "common.female": "أنثى",
  "common.date": "التاريخ",
  "common.status": "الحالة",
  "common.amount": "المبلغ",
  "common.total": "الإجمالي",
  "common.empty": "لا توجد بيانات بعد.",
  "common.confirm.delete": "هل أنت متأكد من الحذف؟",
  "common.export": "تصدير",
  "common.print": "طباعة",
  "common.reset": "إعادة تعيين البيانات",
  "common.view": "عرض",
  "common.create": "إنشاء",
  "common.update": "تحديث",
  "common.required": "مطلوب",
  "common.optional": "اختياري",
  "common.yes": "نعم",
  "common.no": "لا",

  "dash.welcome": "أهلاً بعودتك،",
  "dash.overview": "نظرة عامة على المدرسة",
  "dash.students.total": "إجمالي الطلاب",
  "dash.teachers.total": "إجمالي المعلمين",
  "dash.classes.total": "الفصول النشطة",
  "dash.attendance.today": "حضور اليوم",
  "dash.fees.collected": "الرسوم المحصلة",
  "dash.fees.pending": "المدفوعات المعلقة",
  "dash.recent.attendance": "آخر سجل حضور",
  "dash.upcoming.exams": "الاختبارات القادمة",
  "dash.outstanding.invoices": "الفواتير المستحقة",
  "dash.my.classes.today": "حصص اليوم",
  "dash.my.upcoming.exams": "اختباراتك القادمة",
  "dash.my.average": "المعدل العام",
  "dash.my.attendance.rate": "نسبة الحضور",
  "dash.children.summary": "أبناؤك",
  "dash.no.classes.today": "لا توجد حصص مجدولة اليوم.",

  "std.title": "الطلاب",
  "std.subtitle": "إدارة قيد الطلاب وملفاتهم وتوزيعهم على الفصول.",
  "std.add": "إضافة طالب",
  "std.new": "طالب جديد",
  "std.edit": "تعديل بيانات الطالب",
  "std.no": "رقم الطالب",
  "std.dob": "تاريخ الميلاد",
  "std.class": "الفصل",
  "std.parent": "ولي الأمر",
  "std.guardianPhone": "هاتف ولي الأمر",
  "std.address": "العنوان",
  "std.enrollDate": "تاريخ القيد",
  "std.noParent": "— لا يوجد —",
  "std.profile": "ملف الطالب",

  "tch.title": "المعلمون",
  "tch.subtitle": "أعضاء هيئة التدريس، المواد التي يدرّسونها وسجلات الرواتب.",
  "tch.add": "إضافة معلم",
  "tch.new": "معلم جديد",
  "tch.edit": "تعديل بيانات المعلم",
  "tch.staffNo": "الرقم الوظيفي",
  "tch.subjects": "المواد",
  "tch.hireDate": "تاريخ التعيين",
  "tch.salary": "الراتب الشهري",

  "par.title": "أولياء الأمور",
  "par.subtitle": "بيانات أولياء الأمور والطلاب المرتبطين بهم.",
  "par.add": "إضافة ولي أمر",
  "par.new": "ولي أمر جديد",
  "par.edit": "تعديل بيانات ولي الأمر",
  "par.children": "الأبناء",
  "par.linked": "مرتبط",

  "cls.title": "الفصول",
  "cls.subtitle": "أقسام الفصول حسب الصف الدراسي ومعلم الفصل.",
  "cls.add": "إضافة فصل",
  "cls.new": "فصل جديد",
  "cls.edit": "تعديل الفصل",
  "cls.grade": "الصف",
  "cls.section": "القسم",
  "cls.capacity": "السعة",
  "cls.homeroom": "معلم الفصل",
  "cls.enrolled": "المسجلون",

  "sub.title": "المواد الدراسية",
  "sub.subtitle": "المنهج: المواد التي تُدرَّس عبر الصفوف.",
  "sub.add": "إضافة مادة",
  "sub.new": "مادة جديدة",
  "sub.edit": "تعديل المادة",
  "sub.code": "الكود",

  "att.title": "الحضور والغياب",
  "att.subtitle": "تسجيل حضور الطلاب اليومي لكل فصل.",
  "att.markAll.present": "تحديد الكل حاضر",
  "att.save": "حفظ الحضور",
  "att.saved": "تم حفظ الحضور",
  "att.status.present": "حاضر",
  "att.status.absent": "غائب",
  "att.status.late": "متأخر",
  "att.status.excused": "بعذر",
  "att.summary": "{present}/{total} حاضر · {absent} غائب · {late} متأخر",
  "att.selectClass": "اختر فصلاً",

  "exm.title": "الاختبارات",
  "exm.subtitle": "جدولة الاختبارات والكويزات والواجبات لكل فصل ومادة.",
  "exm.add": "إضافة اختبار",
  "exm.new": "اختبار جديد",
  "exm.edit": "تعديل الاختبار",
  "exm.maxScore": "الدرجة العظمى",
  "exm.weight": "الوزن (%)",
  "exm.type": "النوع",
  "exm.type.quiz": "كويز",
  "exm.type.midterm": "نصفي",
  "exm.type.final": "نهائي",
  "exm.type.assignment": "واجب",

  "grd.title": "الدرجات",
  "grd.subtitle": "إدخال ومراجعة درجات الطلاب لكل اختبار.",
  "grd.score": "الدرجة",
  "grd.average": "المعدل",
  "grd.percentage": "٪",
  "grd.selectExam": "اختر اختباراً",
  "grd.notGraded": "لم تُرصد",
  "grd.saved": "تم حفظ الدرجة",

  "tt.title": "الجدول الدراسي",
  "tt.subtitle": "الجدول الأسبوعي لكل فصل.",
  "tt.add": "إضافة حصة",
  "tt.new": "حصة جديدة",
  "tt.day": "اليوم",
  "tt.start": "بداية الحصة",
  "tt.end": "نهاية الحصة",
  "tt.room": "القاعة",
  "tt.day.0": "الأحد",
  "tt.day.1": "الاثنين",
  "tt.day.2": "الثلاثاء",
  "tt.day.3": "الأربعاء",
  "tt.day.4": "الخميس",
  "tt.day.5": "الجمعة",
  "tt.day.6": "السبت",

  "fee.title": "هيكل الرسوم",
  "fee.subtitle": "الرسوم الفصلية المُعدَّة لكل صف دراسي.",
  "fee.add": "إضافة رسوم",
  "fee.new": "هيكل رسوم جديد",
  "fee.dueDate": "تاريخ الاستحقاق",

  "inv.title": "الفواتير",
  "inv.subtitle": "فواتير الطلاب وحالاتها والأرصدة المتبقية.",
  "inv.no": "رقم الفاتورة",
  "inv.issued": "تاريخ الإصدار",
  "inv.due": "تاريخ الاستحقاق",
  "inv.balance": "المتبقي",
  "inv.paid": "المدفوع",
  "inv.collect": "تسجيل دفعة",
  "inv.status.unpaid": "غير مدفوعة",
  "inv.status.partial": "مدفوعة جزئياً",
  "inv.status.paid": "مدفوعة",
  "inv.status.overdue": "متأخرة",
  "inv.generate": "توليد فواتير",
  "inv.generated": "تم إنشاء {n} فاتورة",

  "pay.title": "المدفوعات",
  "pay.subtitle": "الدفعات المسجلة على الفواتير.",
  "pay.method": "طريقة الدفع",
  "pay.method.cash": "نقدي",
  "pay.method.card": "بطاقة",
  "pay.method.bank_transfer": "تحويل بنكي",
  "pay.reference": "المرجع",
  "pay.recorded": "تم تسجيل الدفعة",
  "pay.amount.placeholder": "المبلغ بالريال",

  "greet.morning": "صباح الخير",
  "greet.afternoon": "مساء الخير",
  "greet.evening": "مساء الخير",
};

const dictionaries: Record<Lang, Dict> = { en, ar };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
}

const Ctx = createContext<I18nCtx | null>(null);
const STORAGE_KEY = "edugrid_lang";

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return saved === "ar" || saved === "en" ? saved : "en";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let v = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
      if (vars) {
        for (const [k, val] of Object.entries(vars)) {
          v = v.replace(new RegExp(`\\{${k}\\}`, "g"), String(val));
        }
      }
      return v;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t, dir }), [lang, setLang, t, dir]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
