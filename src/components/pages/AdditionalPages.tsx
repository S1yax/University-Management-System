import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  Calendar,
  GraduationCap,
  PlusCircle,
  MessageSquare,
  Star,
  Newspaper,
  FileSpreadsheet,
  Users,
  FlaskConical,
  UserCheck,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  Clock,
  Building,
  Award,
  Search,
  Filter,
  Send,
  Download,
  AlertCircle,
  MapPin,
  Check,
} from 'lucide-react';
import { NEWS_ITEMS } from '../../data/mockData';
import { coursesApi, isApiConfigured } from '../../api/coursesApi';
import type { CatalogCourse, ServerEnrollment } from '../../api/coursesApi';

// MY COURSES PAGE
export const MyCoursesPage: React.FC = () => {
  const { tr, localize, courses, enrollments, currentUser } = useApp();
  const myCourses = courses.filter((c) =>
    currentUser?.role === 'TEACHER'
      ? c.instructorId === currentUser.id
      : enrollments.some((e) => e.studentId === currentUser?.id && e.courseCode === c.code && e.status === 'Approved')
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("My Enrolled Courses")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Fall 2026 Academic Semester • KBTU SITE")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myCourses.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-3 hover:border-[#0B3D91] transition-all">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">
                  {c.code} • {c.credits} ECTS
                </span>
                <h3 className="font-extrabold text-base text-[#0F1F3D] mt-2">{localize(c.title)}</h3>
              </div>
              <span className="text-xs font-mono font-bold text-slate-400">{localize(c.room)}</span>
            </div>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{c.description}</p>

            <div className="pt-3 border-t border-[#D6E2F5] flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0B3D91]" />
                {c.schedule}
              </span>
              <span>{tr("Instructor:")} <strong className="text-[#0F1F3D]">{c.instructorName}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// SCHEDULE PAGE
export const SchedulePage: React.FC = () => {
  const { tr, localize, locale, courses, enrollments, currentUser } = useApp();
  const days = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, 0, 5 + index)));
  const timetable = courses.filter((course) => currentUser?.role !== 'STUDENT' ||
    enrollments.some((e) => e.courseCode === course.code && e.status === 'Approved'))
    .map((course) => ({ code: course.code, day: days[(course.dayOfWeek ?? 1) - 1],
      time: course.startTime + ' – ' + course.endTime, course: course.code + ' ' + localize(course.title),
      room: localize(course.room), teacher: course.instructorName })).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Weekly Academic Timetable")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Fall 2026 • Main Campus (Tole Bi 59)")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {days.map((day) => {
          const items = timetable.filter((t) => t.day === day);
          return (
            <div key={day} className="bg-white rounded-xl border border-[#D6E2F5] p-4 shadow-sm space-y-3">
              <div className="font-extrabold text-xs text-[#0B3D91] uppercase tracking-wider pb-2 border-b border-[#D6E2F5]">
                {day}
              </div>
              {items.length ? items.map((item) => (
                <div key={item.code} className="p-3 bg-[#F5F8FD] rounded-lg border border-[#D6E2F5] space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#0B3D91]" /> {item.time}
                  </span>
                  <div className="font-bold text-xs text-[#0F1F3D] leading-tight">
                    {item.course}
                  </div>
                  <div className="text-[11px] text-[#0B3D91] font-medium flex items-center gap-1">
                    <Building className="w-3 h-3" /> {item.room}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {item.teacher}
                  </div>
                </div>
              )) : (
                <div className="text-xs text-slate-400 py-6 text-center italic">
                  {tr("No classes")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// GRADES & TRANSCRIPT PAGE
export const GradesTranscriptPage: React.FC = () => {
  const { tr, locale, localizeSemester, currentUser, enrollments } = useApp();
  const myGrades = enrollments.filter((e) => e.studentId === currentUser?.id && (e.grade !== undefined || e.demoGrade !== undefined));
  const sampleRows = myGrades.some((row) => !row.grade && row.demoGrade);
  const actualGpa = currentUser?.gpa;
  const demoGpa = currentUser?.demoGpa;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Academic Transcript & Grades")}</h2>
          <p className="text-xs text-slate-500 mt-1">{actualGpa != null ? tr("Cumulative GPA") : demoGpa != null ? tr("Demo GPA") : tr("Cumulative GPA")} · <strong>{(actualGpa ?? demoGpa)?.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? 'GPA not available'}</strong></p>
        </div>
        <div className="px-4 py-2 bg-[#E8F0FE] text-[#0B3D91] font-bold text-xs rounded-xl border border-[#D6E2F5]">
          {sampleRows ? tr("Includes demo grades") : tr("Final grades")}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Course")}</th>
              <th className="py-3 px-4">{tr("Semester")}</th>
              <th className="py-3 px-4">{tr("Credits")}</th>
              <th className="py-3 px-4">{tr("Points")}</th>
              <th className="py-3 px-4">{tr("Letter Grade")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {!myGrades.length && <tr><td colSpan={5} className="p-4">{tr("No final grades available.")}</td></tr>}
            {myGrades.map((g, idx) => (
              <tr key={g.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{g.courseCode}{!g.grade && g.demoGrade && <span className="ml-2 text-xs text-amber-800">{tr("Demo")}</span>}</td>
                <td className="py-3 px-4 text-slate-600">{localizeSemester(g.semester)}</td>
                <td className="py-3 px-4 font-semibold">{g.ectsCredits ?? g.credits} ECTS</td>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{(g.score ?? g.demoScore) == null ? '—' : (g.score ?? g.demoScore) + '/100'}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded font-extrabold bg-blue-50 text-[#0B3D91] border border-blue-200">
                    {g.grade ?? g.demoGrade ?? '—'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};


// COURSE REGISTRATION PAGE
export const CourseRegistrationPage: React.FC = () => {
  const { tr, localize, currentUser } = useApp();
  const studentId = currentUser?.studentId;

  const [courses, setCourses] = useState<CatalogCourse[]>([]);
  const [enrollments, setEnrollments] = useState<ServerEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringCode, setRegisteringCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    if (!isApiConfigured) {
      throw new Error('Backend API is not configured. Check the .env.local file.');
    }
    if (!studentId) {
      throw new Error('Student ID is missing. Please sign in with a student account.');
    }

    const [catalogResult, enrollmentResult] = await Promise.all([
      coursesApi.catalog(),
      coursesApi.enrollments({ studentId }),
    ]);

    if (catalogResult.code < 200 || catalogResult.code >= 300) {
      throw new Error('Could not load the course catalog.');
    }
    if (enrollmentResult.code < 200 || enrollmentResult.code >= 300) {
      throw new Error('Could not load your registrations.');
    }

    setCourses(catalogResult.body.courses);
    setEnrollments(enrollmentResult.body.enrollments);
  }, [studentId]);

  useEffect(() => {
    setLoading(true);
    loadData()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load course data.');
      })
      .finally(() => setLoading(false));
    const interval = window.setInterval(() => { if (!document.hidden) void loadData().catch(() => undefined); }, 5000);
    return () => window.clearInterval(interval);
  }, [loadData]);

  const activeEnrollments = enrollments.filter(
    (e) => e.status === 'Approved' || e.status === 'Pending'
  );

  const selectedCredits = activeEnrollments.reduce(
    (total, e) => total + (e.ects_credits ?? e.credits),
    0
  );

  const handleRegister = async (code: string) => {
    if (!studentId || registeringCode) return;

    setRegisteringCode(code);
    setError('');
    setNotice('');

    try {
      const result = await coursesApi.register(studentId, code);

      if (result.code < 200 || result.code >= 300) {
        throw new Error(result.body.message || 'Registration was rejected.');
      }

      await loadData();
      setNotice(result.body.message || `Successfully registered for ${code}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setRegisteringCode(null);
    }
  };

  const cancelPending = async (id: number) => {
    setError('');
    setNotice('');
    try {
      const result = await coursesApi.cancel(id);
      if (result.code >= 400) throw new Error(result.body.message);
      await loadData();
      setNotice(result.body.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not cancel the registration.');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Course Registration Portal")}</h2>
          <p className="text-xs text-slate-500 mt-1">
            {tr("Maximum 21 ECTS per semester")}
          </p>
        </div>
        <div className="text-xs font-bold text-[#0B3D91] bg-[#E8F0FE] px-3 py-1.5 rounded-xl border border-[#D6E2F5]">
          {tr("ECTS selected:")} {selectedCredits} / 21
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 text-sm">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-8 text-center text-sm text-slate-500">
          {tr("Loading courses from the server...")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((c) => {
            const enrollment = enrollments.find(
              (e) => e.course_code === c.course_code
            );
            const isReg = enrollment !== undefined;
            const courseCredits = c.ects_credits ?? c.credits;
            const noPlaces = c.free_places <= 0;

            return (
              <div key={c.course_code} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">
                      {c.course_code} • {courseCredits} ECTS
                    </span>
                    <h3 className="font-extrabold text-sm text-[#0F1F3D] mt-1.5">{localize(c.title)}</h3>
                  </div>
                  <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">
                    {c.taken_places}/{c.max_places} {tr("Seats")}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>{tr("Faculty:")} {c.faculty}</p>
                  <p>{tr("Instructor:")} {c.teacher}</p>
                  <p>{tr("Schedule:")} {localize(c.day)}, {c.start_time}–{c.end_time}</p>
                  <p>{tr("Room:")} {localize(c.room)}</p>
                  <p>{tr("Available places:")} {c.free_places}</p>
                </div>

                <div className="pt-3 border-t border-[#D6E2F5] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {isReg ? tr('Status') + ': ' + localize(enrollment?.status ?? '') :
                      noPlaces ? tr("No available places") : tr("Registration available")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRegister(c.course_code)}
                    disabled={Boolean(isReg || noPlaces || registeringCode || !studentId)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isReg
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                        : noPlaces || registeringCode
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-[#0B3D91] hover:bg-[#0A3278] text-white shadow-xs'
                    }`}
                  >
                    {registeringCode === c.course_code ? tr("Registering...") :
                      isReg ? enrollment?.status : noPlaces ? tr("Full") : tr("Register Now")}
                  </button>
                  {enrollment?.status === 'Pending' && <button type="button" className="text-xs text-[#0B3D91] underline"
                    onClick={() => void cancelPending(enrollment.enrollment_id)}>{tr("Cancel request")}</button>}
                </div>
              </div>
            );
          })}
          {courses.length === 0 && (
            <div className="col-span-full bg-white rounded-xl border border-[#D6E2F5] p-8 text-center text-sm text-slate-500">
              {tr("No courses found in the database.")}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// MESSAGES PAGE
export const MessagesPage: React.FC = () => {
  const { tr, localize, locale, notifications, mutate } = useApp();
  return <section className="mx-auto max-w-6xl space-y-3">
    <h2 className="rounded-xl border border-[#D6E2F5] bg-white p-5 text-xl font-extrabold">{tr("Messages")}</h2>
    {!notifications.length && <p className="text-sm text-slate-500">{tr("No messages.")}</p>}
    {notifications.map((message) => <article key={message.id}
      className="rounded-xl border border-[#D6E2F5] bg-white p-5">
      <h3 className="font-semibold">{message.demo ? localize(message.subject) : message.subject}</h3>
      <p className="text-xs text-slate-500">{message.demo ? localize(message.sender) : message.sender} · {new Date(message.date).toLocaleString(locale)}{message.demo ? ' · ' + tr('Demo message') : ''}</p>
      <p className="my-2 text-sm">{message.demo ? localize(message.content) : message.content}</p>
      {!message.read && <button className="text-sm text-[#0B3D91] underline"
        onClick={() => void mutate('/notifications/' + message.id, 'PATCH', {})}>{tr("Mark as read")}</button>}
    </article>)}
  </section>;
};

export const TeacherRatingsPage: React.FC = () => {
  const { tr } = useApp();
  const [rated, setRated] = useState<Record<string, number>>({ 'Ainur Issabek': 5, 'Arman Myrzakanurov': 5 });
  const teachers = ['Ainur Issabek (BIS201)', 'Arman Myrzakanurov (CS101)', 'Miras Asubay (DB202)'];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Faculty Evaluation & Teacher Ratings")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Anonymous student feedback for Fall 2026 course quality")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {teachers.map((tName) => (
          <div key={tName} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm text-[#0F1F3D]">{tName}</h3>
            <p className="text-xs text-slate-500">{tr("Rate pedagogical quality, lecture clarity, and fairness.")}</p>
            <div className="flex gap-1.5 pt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRated({ ...rated, [tName]: star })}
                  className="p-1 text-amber-400 hover:scale-110 transition-transform"
                >
                  <Star className="w-5 h-5 fill-amber-400" />
                </button>
              ))}
            </div>
            <span className="text-xs text-emerald-700 font-bold block pt-1">
              {tr("✓ Rating Submitted:")} {rated[tName] || 5}/5
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// NEWS PAGE
export const NewsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">KBTU Official News Feed</h2>
        <p className="text-xs text-slate-500 mt-1">Announcements, academic deadlines & campus events</p>
      </div>

      <div className="space-y-4">
        {NEWS_ITEMS.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="px-2 py-0.5 rounded-full font-bold bg-[#E8F0FE] text-[#0B3D91]">
                {item.category}
              </span>
              <span className="text-slate-400 font-medium">{item.date}</span>
            </div>
            <h3 className="font-extrabold text-base text-[#0F1F3D]">{item.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{item.summary}</p>
            <div className="text-[11px] text-slate-400 pt-2 border-t border-[#D6E2F5]">
              Published by: {item.author}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// GRADEBOOK PAGE (Teacher)
export const GradebookPage: React.FC = () => {
  const { tr, users, enrollments } = useApp();
  const students = users.filter((u) => u.role === 'STUDENT');

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">Electronic Gradebook (BIS201)</h2>
          <p className="text-xs text-slate-500 mt-1">Fall 2026 • Instructor: Ainur Issabek</p>
        </div>
        <button className="px-4 py-2 bg-white border border-[#D6E2F5] text-[#0B3D91] font-bold text-xs rounded-xl flex items-center gap-2">
          <Download className="w-4 h-4" /> Export Gradebook
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Student")}</th>
              <th className="py-3 px-4">{tr("Student ID")}</th>
              <th className="py-3 px-4">Assignments (30%)</th>
              <th className="py-3 px-4">Midterm (30%)</th>
              <th className="py-3 px-4">Total Score</th>
              <th className="py-3 px-4">{tr("Grade")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {students.map((s, idx) => (
              <tr key={s.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{s.fullName}</td>
                <td className="py-3 px-4 font-mono text-slate-600">{s.studentId}</td>
                <td className="py-3 px-4">28/30</td>
                <td className="py-3 px-4">27/30</td>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">
                  {s.username === 's_nurlybay' ? '72' : s.username === 's_zholdassali' ? '74' : '94'}
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded font-bold bg-blue-50 text-[#0B3D91] border border-blue-200">
                    {s.username === 's_nurlybay' ? 'C+' : s.username === 's_zholdassali' ? 'C+' : 'A'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// LESSONS PAGE (Teacher)
export const LessonsPage: React.FC = () => {
  const { tr, classSessions } = useApp();
  const bisSessions = classSessions.filter((s) => s.courseCode === 'BIS201');

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">15-Week Syllabus & Lesson Plan (BIS201)</h2>
        <p className="text-xs text-slate-500 mt-1">Hall 301 • Mondays 16:00 – 19:00 • Allowed Radius 150m</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {bisSessions.map((s) => (
          <div key={s.id} className="bg-white rounded-xl border border-[#D6E2F5] p-4 shadow-sm flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">
                {tr("WEEK")} {s.sessionNumber}
              </span>
              <h4 className="font-bold text-xs text-[#0F1F3D]">{s.title}</h4>
              <p className="text-[11px] text-slate-500">{s.date} • {s.startTime}–{s.endTime} • {s.roomName}</p>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${s.status === 'OPEN' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
              {s.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// STUDENTS PAGE (Teacher)
export const StudentsPage: React.FC = () => {
  const { tr, users } = useApp();
  const students = users.filter((u) => u.role === 'STUDENT');

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Enrolled Student Roster (BIS201)</h2>
        <p className="text-xs text-slate-500 mt-1">Class of Fall 2026 • 36 Total Registered Students</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Full Name")}</th>
              <th className="py-3 px-4">{tr("Student ID")}</th>
              <th className="py-3 px-4">{tr("Major")}</th>
              <th className="py-3 px-4">{tr("Year")}</th>
              <th className="py-3 px-4">{tr("Email")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {students.map((s, idx) => (
              <tr key={s.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{s.fullName}</td>
                <td className="py-3 px-4 font-mono font-semibold text-[#0B3D91]">{s.studentId}</td>
                <td className="py-3 px-4 text-slate-600">{s.major}</td>
                <td className="py-3 px-4">{tr("Year")} {s.year}</td>
                <td className="py-3 px-4 text-slate-500">{s.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// RESEARCH PAGE (Teacher)
export const ResearchPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">Faculty Scientific Research & Publications</h2>
          <p className="text-xs text-slate-500 mt-1">Scopus / Web of Science Indexing & Citation Indices</p>
        </div>
        <div className="px-4 py-2 bg-[#E8F0FE] text-[#0B3D91] font-bold text-xs rounded-xl border border-[#D6E2F5]">
          Faculty h-index: <strong>14</strong> • Citations: <strong>680</strong>
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0B3D91]">
            IEEE Transactions on Learning Technologies (2026)
          </span>
          <h3 className="font-extrabold text-sm text-[#0F1F3D]">
            Geolocation-Based Continuous Attendance Authentication in Massive Lecture Theatres
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Co-authored by Ainur Issabek and KBTU SITE researchers on Haversine geofencing and Wi-Fi multipath mitigation.
          </p>
        </div>
      </div>
    </div>
  );
};

// COURSES CATALOG (Manager / Admin)
export const CoursesCatalogPage: React.FC = () => {
  const { tr, localize, courses } = useApp();

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("University Course Catalog")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Curriculum registry, instructor assignments & maximum seat allocations")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Code")}</th>
              <th className="py-3 px-4">{tr("Title")}</th>
              <th className="py-3 px-4">{tr("Credits")}</th>
              <th className="py-3 px-4">{tr("Instructor")}</th>
              <th className="py-3 px-4">{tr("Capacity")}</th>
              <th className="py-3 px-4">{tr("Room")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {courses.map((c, idx) => (
              <tr key={c.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{c.code}</td>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{localize(c.title)}</td>
                <td className="py-3 px-4 font-semibold">{c.credits} ECTS</td>
                <td className="py-3 px-4">{c.instructorName}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{c.enrolledCount}/{c.maxCapacity}</td>
                <td className="py-3 px-4 text-slate-600">{localize(c.room)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ENROLLMENTS PAGE (Manager)
export const EnrollmentsPage: React.FC = () => {
  const { tr, localize, localizeSemester, enrollments, mutate } = useApp();
  const [working, setWorking] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const decide = async (id: string, status: string) => {
    setWorking(id);
    const result = await mutate('/enrollments/' + id, 'PATCH', { status });
    setNotice(result.message);
    setWorking(null);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Registrations & Enrollments Queue")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Academic Registrar validation against prerequisites and credit caps")}</p>
      </div>

      {notice && <p role="status" className="text-sm">{notice}</p>}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-x-auto shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Student")}</th>
              <th className="py-3 px-4">{tr("Course")}</th>
              <th className="py-3 px-4">{tr("Semester")}</th>
              <th className="py-3 px-4">{tr("Credits")}</th>
              <th className="py-3 px-4">{tr("Status")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {enrollments.map((e, idx) => (
              <tr key={e.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{e.studentName}</td>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{e.courseCode}</td>
                <td className="py-3 px-4 text-slate-600">{localizeSemester(e.semester)}</td>
                <td className="py-3 px-4">{e.credits} ECTS</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {localize(e.status)}
                  </span>
                  {e.status === 'Pending' && <div className="mt-2 flex gap-2">
                    <button className="text-[#0B3D91] underline" disabled={working === e.id} onClick={() => void decide(e.id, 'Approved')}>{tr("Approve")}</button>
                    <button className="text-red-700 underline" disabled={working === e.id} onClick={() => void decide(e.id, 'Rejected')}>{tr("Reject")}</button>
                  </div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// PERFORMANCE REPORTS PAGE (Manager)
export const PerformanceReportsPage: React.FC = () => {
  const { tr, courses, enrollments, getStudentAttendanceRate } = useApp();
  const report = courses.map((course) => {
    const approved = enrollments.filter((e) => e.courseCode === course.code && e.status === 'Approved');
    const grades = approved.flatMap((entry) => entry.score === undefined ? [] : [entry.score]);
    const atRisk = approved.filter((entry) => getStudentAttendanceRate(entry.studentId, entry.courseCode).isAtRisk).length;
    return { course, approved: approved.length, atRisk, finalized: grades.length,
      average: grades.length ? (grades.reduce((sum, score) => sum + score, 0) / grades.length).toFixed(1) : '—' };
  });
  return <section className="mx-auto max-w-6xl space-y-4">
    <h2 className="rounded-xl border border-[#D6E2F5] bg-white p-5 text-xl font-extrabold">{tr("Academic Performance")}</h2>
    <div className="overflow-x-auto rounded-xl border border-[#D6E2F5] bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#E8F0FE]"><tr>{['Course','Approved','Final grades','Average score','Attendance at risk'].map((h) =>
          <th className="p-3" key={h}>{h}</th>)}</tr></thead>
        <tbody>{report.map((r) => <tr key={r.course.id} className="border-t">
          <td className="p-3 font-semibold">{r.course.code}</td><td className="p-3">{r.approved}</td>
          <td className="p-3">{r.finalized}</td><td className="p-3">{r.average}</td><td className="p-3">{r.atRisk}</td>
        </tr>)}</tbody>
      </table>
      {!report.length && <p className="p-4">{tr("No courses available.")}</p>}
    </div>
  </section>;
};

// MENTORS PAGE (Manager)
export const MentorsPage: React.FC = () => {
  const { tr } = useApp();
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Academic Advisors & Mentors")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Cohort advising assignments and student support groups")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">{tr("Advisor")}</span>
          <h3 className="font-extrabold text-sm text-[#0F1F3D]">Ainur Issabek</h3>
          <p className="text-xs text-slate-600">Advisor for Information Systems 2nd Year Cohort (Groups IS-2401 to IS-2404).</p>
        </div>
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">{tr("Advisor")}</span>
          <h3 className="font-extrabold text-sm text-[#0F1F3D]">Arman Myrzakanurov</h3>
          <p className="text-xs text-slate-600">Advisor for Computer Science & Software Engineering 1st Year Cohort.</p>
        </div>
      </div>
    </div>
  );
};

// USERS MANAGEMENT PAGE (Admin)
export const UsersPage: React.FC = () => {
  const { tr, users } = useApp();

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">User Accounts & Directory</h2>
        <p className="text-xs text-slate-500 mt-1">Identity directory for KBTU students, faculty, and administrative staff</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Full Name")}</th>
              <th className="py-3 px-4">{tr("Username")}</th>
              <th className="py-3 px-4">{tr("Role")}</th>
              <th className="py-3 px-4">{tr("Email")}</th>
              <th className="py-3 px-4">{tr("Department / ID")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {users.map((u, idx) => (
              <tr key={u.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{u.fullName}</td>
                <td className="py-3 px-4 font-mono font-bold text-[#0B3D91]">{u.username}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                    u.role === 'TEACHER' ? 'bg-amber-100 text-amber-800' :
                    u.role === 'MANAGER' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="py-3 px-4 text-slate-600">{u.email}</td>
                <td className="py-3 px-4 text-slate-500">{u.studentId || u.department || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ROLES & PERMISSIONS PAGE (Admin)
export const RolesPermissionsPage: React.FC = () => {
  const { tr } = useApp();
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">{tr("Role-Based Access Control (RBAC) Matrix")}</h2>
        <p className="text-xs text-slate-500 mt-1">{tr("Strict isolation policy: Students cannot access Teacher or Admin routes (403 Enforcement)")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">{tr("Permission / Resource")}</th>
              <th className="py-3 px-4 text-center">{tr("STUDENT")}</th>
              <th className="py-3 px-4 text-center">{tr("TEACHER")}</th>
              <th className="py-3 px-4 text-center">{tr("MANAGER")}</th>
              <th className="py-3 px-4 text-center">{tr("ADMIN")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {[
              { name: 'Perform GPS Check-in', s: true, t: false, m: false, a: false },
              { name: 'Open / Close Session Window', s: false, t: true, m: false, a: true },
              { name: 'Teacher Manual Attendance Override', s: false, t: true, m: false, a: true },
              { name: 'Send Early-Warning Alerts', s: false, t: false, m: true, a: true },
              { name: 'View Audit Log Trail', s: false, t: false, m: false, a: true },
              { name: 'Manage System Geofence Nodes', s: false, t: false, m: false, a: true },
              { name: 'View Team 39 Project Docs', s: true, t: true, m: true, a: true },
            ].map((row, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{row.name}</td>
                <td className="py-3 px-4 text-center">{row.s ? '✓' : '—'}</td>
                <td className="py-3 px-4 text-center">{row.t ? '✓' : '—'}</td>
                <td className="py-3 px-4 text-center">{row.m ? '✓' : '—'}</td>
                <td className="py-3 px-4 text-center font-bold text-[#0B3D91]">{row.a ? '✓' : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// APPLICATIONS PAGE (Admin)
export const ApplicationsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Administrative Student Applications</h2>
        <p className="text-xs text-slate-500 mt-1">Dormitory requests, official certificate generation, and leave approvals</p>
      </div>

      <div className="space-y-3">
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0B3D91]">Academic Certificate</span>
            <h4 className="font-bold text-xs text-[#0F1F3D] mt-1">Official Enrollment Verification for Saniya Niyazkhan</h4>
            <p className="text-[11px] text-slate-500">Requested 2026-10-31 • Signed with KBTU Digital Seal</p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            Processed
          </span>
        </div>
      </div>
    </div>
  );
};

// SYSTEM SETTINGS PAGE (Admin)
export const SystemSettingsPage: React.FC = () => {
  const [radius, setRadius] = useState(150);
  const [lat, setLat] = useState('43.238949');
  const [lng, setLng] = useState('76.889709');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">System Settings & Campus Geofence Configuration</h2>
        <p className="text-xs text-slate-500 mt-1">Manage global GPS parameters, centroid coordinates, and allowed radius</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-bold text-[#0F1F3D] mb-1">
              Campus Allowed Radius (Meters)
            </label>
            <input
              type="number"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full h-10 px-3 bg-white border border-[#D6E2F5] rounded-xl text-xs font-bold text-[#0B3D91]"
            />
            <p className="text-[11px] text-slate-500 mt-1">Default: 150m for Hall 301 and surrounding lecture halls.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0F1F3D] mb-1">
                Centroid Latitude
              </label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-[#D6E2F5] rounded-xl text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F1F3D] mb-1">
                Centroid Longitude
              </label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-[#D6E2F5] rounded-xl text-xs font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F1F3D] mb-1">
              Wi-Fi AP Verification (Week 10 Ready)
            </label>
            <input
              type="text"
              defaultValue="KBTU-STUDENT-AP-301; KBTU-STUDENT-AP-442"
              className="w-full h-10 px-3 bg-slate-50 border border-[#D6E2F5] rounded-xl text-xs font-mono text-slate-700"
              readOnly
            />
          </div>

          {saved && (
            <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
              ✓ Geofence configurations persisted successfully!
            </div>
          )}

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#0B3D91] hover:bg-[#0A3278] text-white font-bold text-xs rounded-xl shadow-xs"
          >
            Save Geofence Settings
          </button>
        </form>
      </div>
    </div>
  );
};
