import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/AppShell";
import { I18nProvider } from "./i18n";
import { ThemeProvider } from "./theme";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound.tsx";

const Students       = lazy(() => import("./pages/Students"));
const Teachers       = lazy(() => import("./pages/Teachers"));
const Parents        = lazy(() => import("./pages/Parents"));
const Classes        = lazy(() => import("./pages/Classes"));
const Subjects       = lazy(() => import("./pages/Subjects"));
const Timetable      = lazy(() => import("./pages/Timetable"));
const Attendance     = lazy(() => import("./pages/Attendance"));
const Exams          = lazy(() => import("./pages/Exams"));
const Grades         = lazy(() => import("./pages/Grades"));
const Fees           = lazy(() => import("./pages/Fees"));
const Invoices       = lazy(() => import("./pages/Invoices"));
const Payments       = lazy(() => import("./pages/Payments"));
const MyChildren     = lazy(() => import("./pages/MyChildren"));
const MyGrades       = lazy(() => import("./pages/MyGrades"));
const MyAttendance   = lazy(() => import("./pages/MyAttendance"));

const queryClient = new QueryClient();

const Loading = () => <div className="p-8 text-sm text-muted-foreground">Loading…</div>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <I18nProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/students" element={<Students />} />
                  <Route path="/teachers" element={<Teachers />} />
                  <Route path="/parents" element={<Parents />} />
                  <Route path="/classes" element={<Classes />} />
                  <Route path="/subjects" element={<Subjects />} />
                  <Route path="/timetable" element={<Timetable />} />
                  <Route path="/attendance" element={<Attendance />} />
                  <Route path="/exams" element={<Exams />} />
                  <Route path="/grades" element={<Grades />} />
                  <Route path="/fees" element={<Fees />} />
                  <Route path="/invoices" element={<Invoices />} />
                  <Route path="/payments" element={<Payments />} />
                  <Route path="/my/children" element={<MyChildren />} />
                  <Route path="/my/grades" element={<MyGrades />} />
                  <Route path="/my/attendance" element={<MyAttendance />} />
                </Route>
                <Route path="/index" element={<Navigate to="/" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </I18nProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
