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
  Plus,
  Trash2,
  Heart,
  Pin,
  Sparkles,
  Ticket,
  X,
  Tag,
  Share2,
} from 'lucide-react';
import { NEWS_ITEMS } from '../../data/mockData';
import { coursesApi, isApiConfigured } from '../../api/coursesApi';
import type { CatalogCourse, ServerEnrollment } from '../../api/coursesApi';

// MY COURSES PAGE
export const MyCoursesPage: React.FC = () => {
  const { courses, enrollments, currentUser } = useApp();
  const myCourses = courses.filter((c) =>
    currentUser?.role === 'TEACHER'
      ? c.instructorId === currentUser.id
      : enrollments.some((e) => e.studentId === currentUser?.id && e.courseCode === c.code && e.status === 'Approved')
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">My Enrolled Courses</h2>
        <p className="text-xs text-slate-500 mt-1">Fall 2026 Academic Semester • KBTU SITE</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myCourses.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-3 hover:border-[#0B3D91] transition-all">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">
                  {c.code} • {c.credits} ECTS
                </span>
                <h3 className="font-extrabold text-base text-[#0F1F3D] mt-2">{c.title}</h3>
              </div>
              <span className="text-xs font-mono font-bold text-slate-400">{c.room}</span>
            </div>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{c.description}</p>

            <div className="pt-3 border-t border-[#D6E2F5] flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0B3D91]" />
                {c.schedule}
              </span>
              <span>Instructor: <strong className="text-[#0F1F3D]">{c.instructorName}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// SCHEDULE PAGE
export const SchedulePage: React.FC = () => {
  const { currentUser, language } = useApp();
  const isTeacher = currentUser?.role === 'TEACHER';
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const teacherTimetable = [
    {
      id: 't-mon',
      code: 'INFT3107',
      day: 'Monday',
      time: '16:00 – 19:00',
      course: 'BIS (Basics of Information Systems) • Group IS-24A',
      room: 'Hall 301',
      teacher: currentUser?.fullName ?? 'Ainur Issabek',
    },
    {
      id: 't-tue',
      code: 'INFT3107',
      day: 'Tuesday',
      time: '17:00 – 20:00',
      course: 'BIS (Basics of Information Systems) • Group IS-24B',
      room: 'Auditorium 442',
      teacher: currentUser?.fullName ?? 'Ainur Issabek',
    },
    {
      id: 't-wed',
      code: 'INFT3107',
      day: 'Wednesday',
      time: '16:00 – 19:00',
      course: 'BIS (Basics of Information Systems) • Group IS-24C',
      room: 'Room 726 (Abay Press Center)',
      teacher: currentUser?.fullName ?? 'Ainur Issabek',
    },
    {
      id: 't-thu',
      code: 'INFT3107',
      day: 'Thursday',
      time: '17:00 – 20:00',
      course: 'BIS (Basics of Information Systems) • Group IS-24D',
      room: 'Computer Lab 204',
      teacher: currentUser?.fullName ?? 'Ainur Issabek',
    },
    {
      id: 't-fri',
      code: 'INFT3107',
      day: 'Friday',
      time: '16:00 – 19:00',
      course: 'BIS (Basics of Information Systems) • Group IS-24E',
      room: 'Auditorium 404',
      teacher: currentUser?.fullName ?? 'Ainur Issabek',
    },
  ];

  const studentTimetable = [
    // Monday
    {
      id: 'mon-1',
      code: 'LAN11102',
      day: 'Monday',
      time: '08:00 – 09:00',
      course: 'Academic Speaking (B2)',
      room: 'Room 228',
      teacher: 'Zhubanova S.',
    },
    {
      id: 'mon-2',
      code: 'INFT3107',
      day: 'Monday',
      time: '16:00 – 19:00',
      course: 'BIS (Basics of Information Systems)',
      room: 'Hall 301 / Room 726',
      teacher: 'Ainur Issabek',
    },
    // Tuesday
    {
      id: 'tue-1',
      code: 'INFT3106',
      day: 'Tuesday',
      time: '16:00 – 19:00',
      course: 'Fundamentals of Business for IS',
      room: 'Room 382',
      teacher: 'Kuzbakov Y.',
    },
    // Wednesday
    {
      id: 'wed-1',
      code: 'LAN11102',
      day: 'Wednesday',
      time: '08:00 – 09:00',
      course: 'Academic Speaking (B2)',
      room: 'Room 228',
      teacher: 'Zhubanova S.',
    },
    // Thursday
    {
      id: 'thu-1',
      code: 'CSCI2208',
      day: 'Thursday',
      time: '09:00 – 12:00',
      course: 'Software Engineering',
      room: 'Room 404',
      teacher: 'Aldamuratov Z.',
    },
    {
      id: 'thu-2',
      code: 'CSCI1402',
      day: 'Thursday',
      time: '17:00 – 18:00',
      course: 'Unity Game Engine 1',
      room: 'Room 280',
      teacher: 'Voitovich I.',
    },
    // Friday
    {
      id: 'fri-1',
      code: 'LAN11102',
      day: 'Friday',
      time: '08:00 – 09:00',
      course: 'Academic Speaking (B2)',
      room: 'Room 228',
      teacher: 'Zhubanova S.',
    },
    {
      id: 'fri-2',
      code: 'INFT4111',
      day: 'Friday',
      time: '11:00 – 13:00',
      course: 'Cybersecurity',
      room: 'Room 428',
      teacher: 'Davletov R.',
    },
    {
      id: 'fri-3',
      code: 'CSCI1402',
      day: 'Friday',
      time: '19:00 – 21:00',
      course: 'Unity Game Engine 1',
      room: 'Room 428',
      teacher: 'Tuchashvili D.',
    },
  ];

  const timetable = isTeacher ? teacherTimetable : studentTimetable;
  const subtitle = isTeacher
    ? language === 'RU'
      ? `Расписание преподавателя (${currentUser?.fullName}) • Пн/Ср/Пт 16:00–19:00, Вт/Чт 17:00–20:00`
      : language === 'KZ'
      ? `Оқытушы кестесі (${currentUser?.fullName}) • Дс/Ср/Жм 16:00–19:00, Сс/Бс 17:00–20:00`
      : `Instructor Teaching Schedule (${currentUser?.fullName}) • Mon/Wed/Fri 16:00–19:00, Tue/Thu 17:00–20:00`
    : 'Fall 2026 • Main Campus (Tole Bi 59)';

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Weekly Academic Timetable</h2>
        <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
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
                <div key={item.id} className="p-3 bg-[#F5F8FD] rounded-lg border border-[#D6E2F5] space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#0B3D91]" /> {item.time}
                  </span>
                  <div className="text-[10px] font-mono font-bold text-[#0B3D91]">
                    {item.code}
                  </div>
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
                  No classes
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
  const { currentUser, enrollments } = useApp();
  const matchedGrades = enrollments.filter(
    (e) => (e.studentId === currentUser?.id || e.studentId === currentUser?.studentId) && e.grade !== undefined
  );

  const fallbackGrades = [
    { id: 'tr-1', courseCode: 'INFT3107 — Basics of Information Systems (BIS)', semester: 'Fall 2026', credits: 5, score: 91.5, grade: 'A-' },
    { id: 'tr-2', courseCode: 'LAN11102 — Academic Speaking (B2)', semester: 'Fall 2026', credits: 5, score: 95.0, grade: 'A' },
    { id: 'tr-3', courseCode: 'INFT3106 — Fundamentals of Business for IS', semester: 'Fall 2026', credits: 5, score: 85.5, grade: 'B+' },
    { id: 'tr-4', courseCode: 'CSCI2208 — Software Engineering', semester: 'Fall 2026', credits: 5, score: 88.5, grade: 'B+' },
    { id: 'tr-5', courseCode: 'CSCI1402 — Unity Game Engine 1', semester: 'Fall 2026', credits: 5, score: 95.0, grade: 'A' },
    { id: 'tr-6', courseCode: 'INFT4111 — Cybersecurity Fundamentals', semester: 'Fall 2026', credits: 5, score: 83.0, grade: 'B' },
  ];

  const myGrades = matchedGrades.length > 0 ? matchedGrades : fallbackGrades;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">Academic Transcript & Grades</h2>
          <p className="text-xs text-slate-500 mt-1">Official Electronic Transcript • Cumulative GPA: <strong>{currentUser?.gpa?.toFixed(2) ?? 'GPA not available'}</strong></p>
        </div>
        <div className="px-4 py-2 bg-[#E8F0FE] text-[#0B3D91] font-bold text-xs rounded-xl border border-[#D6E2F5]">
          Final grades
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">Course</th>
              <th className="py-3 px-4">Semester</th>
              <th className="py-3 px-4">Credits</th>
              <th className="py-3 px-4">Points</th>
              <th className="py-3 px-4">Letter Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {!myGrades.length && <tr><td colSpan={5} className="p-4">No final grades available.</td></tr>}
            {myGrades.map((g, idx) => (
              <tr key={g.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{g.courseCode}</td>
                <td className="py-3 px-4 text-slate-600">{g.semester}</td>
                <td className="py-3 px-4 font-semibold">{g.credits} ECTS</td>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{g.score == null ? '—' : g.score + '/100'}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded font-extrabold bg-blue-50 text-[#0B3D91] border border-blue-200">
                    {g.grade ?? '—'}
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
  const { currentUser } = useApp();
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
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">Course Registration Portal</h2>
          <p className="text-xs text-slate-500 mt-1">
            Maximum 21 ECTS per semester
          </p>
        </div>
        <div className="text-xs font-bold text-[#0B3D91] bg-[#E8F0FE] px-3 py-1.5 rounded-xl border border-[#D6E2F5]">
          ECTS selected: {selectedCredits} / 21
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
          Loading courses from the server...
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
                    <h3 className="font-extrabold text-sm text-[#0F1F3D] mt-1.5">{c.title}</h3>
                  </div>
                  <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">
                    {c.taken_places}/{c.max_places} Seats
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>Faculty: {c.faculty}</p>
                  <p>Instructor: {c.teacher}</p>
                  <p>Schedule: {c.day}, {c.start_time}–{c.end_time}</p>
                  <p>Room: {c.room}</p>
                  <p>Available places: {c.free_places}</p>
                </div>

                <div className="pt-3 border-t border-[#D6E2F5] flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {isReg ? `Status: ${enrollment?.status}` :
                      noPlaces ? 'No available places' : 'Registration available'}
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
                    {registeringCode === c.course_code ? 'Registering...' :
                      isReg ? enrollment?.status : noPlaces ? 'Full' : 'Register Now'}
                  </button>
                  {enrollment?.status === 'Pending' && <button type="button" className="text-xs text-[#0B3D91] underline"
                    onClick={() => void cancelPending(enrollment.enrollment_id)}>Cancel request</button>}
                </div>
              </div>
            );
          })}
          {courses.length === 0 && (
            <div className="col-span-full bg-white rounded-xl border border-[#D6E2F5] p-8 text-center text-sm text-slate-500">
              No courses found in the database.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// MESSAGES PAGE
export const MessagesPage: React.FC = () => {
  const { notifications, mutate } = useApp();
  return <section className="mx-auto max-w-6xl space-y-3">
    <h2 className="rounded-xl border border-[#D6E2F5] bg-white p-5 text-xl font-extrabold">Messages</h2>
    {!notifications.length && <p className="text-sm text-slate-500">No messages.</p>}
    {notifications.map((message) => <article key={message.id}
      className="rounded-xl border border-[#D6E2F5] bg-white p-5">
      <h3 className="font-semibold">{message.subject}</h3>
      <p className="text-xs text-slate-500">{message.sender} · {new Date(message.date).toLocaleString()}</p>
      <p className="my-2 text-sm">{message.content}</p>
      {!message.read && <button className="text-sm text-[#0B3D91] underline"
        onClick={() => void mutate('/notifications/' + message.id, 'PATCH', {})}>Mark as read</button>}
    </article>)}
  </section>;
};

export const TeacherRatingsPage: React.FC = () => {
  const [rated, setRated] = useState<Record<string, number>>({ 'Ainur Issabek': 5, 'Arman Myrzakanurov': 5 });
  const teachers = ['Ainur Issabek (BIS201)', 'Arman Myrzakanurov (CS101)', 'Miras Asubay (DB202)'];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Faculty Evaluation & Teacher Ratings</h2>
        <p className="text-xs text-slate-500 mt-1">Anonymous student feedback for Fall 2026 course quality</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {teachers.map((tName) => (
          <div key={tName} className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm text-[#0F1F3D]">{tName}</h3>
            <p className="text-xs text-slate-500">Rate pedagogical quality, lecture clarity, and fairness.</p>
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
              ✓ Rating Submitted: {rated[tName] || 5}/5
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface NewsPageProps {
  initialTab?: 'afisha' | 'news';
}

// NEWS & AFISHA PAGE (KBTU App Style with Admin Posting)
export const NewsPage: React.FC<NewsPageProps> = ({ initialTab = 'afisha' }) => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'afisha' | 'news'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // Admin / Faculty / Club Head permission check
  // In KBTU App (kbtu.sow.kz), Saniya Niyazkhan is HEAD of ШИТиИ (103 participants)
  const canAdminPost =
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'MANAGER' ||
    currentUser?.username === 's_niyazkhan';

  // Modals
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);

  // Afisha Events State
  interface AfishaEvent {
    id: string;
    title: string;
    organizer: string;
    date: string;
    time: string;
    location: string;
    category: string;
    description: string;
    price: string;
    capacity: number;
    registeredCount: number;
    isUserGoing: boolean;
    needsVolunteers: boolean;
  }

  const [events, setEvents] = useState<AfishaEvent[]>([
    {
      id: 'ev-1',
      title: 'HackDay KBTU 2026: AI & Smart University Systems',
      organizer: 'Школа информационных технологий и инженерии (ШИТиИ)',
      date: '2026-12-05',
      time: '10:00 – 19:00',
      location: 'Independence Hall (Main Campus)',
      category: 'Хакатон',
      description: 'Главный университетский хакатон осеннего семестра! 24 часа интенсивной разработки веб-сервисов, мобильных приложений и AI-моделей. Призовой фонд 1 000 000 ₸.',
      price: 'Бесплатно',
      capacity: 120,
      registeredCount: 84,
      isUserGoing: true,
      needsVolunteers: true,
    },
    {
      id: 'ev-2',
      title: 'IT Career Fair: Big4, Kaspi & Kolesa Group',
      organizer: 'Career Center & ШИТиИ',
      date: '2026-12-10',
      time: '11:00 – 16:00',
      location: 'Атриум KBTU, Tole Bi 59',
      category: 'Карьера',
      description: 'Ярмарка вакансий и стажировок для студентов 2-4 курсов. Собеседования на месте, review резюме и подарки от партнеров.',
      price: 'Бесплатно',
      capacity: 300,
      registeredCount: 215,
      isUserGoing: false,
      needsVolunteers: false,
    },
    {
      id: 'ev-3',
      title: 'GameDev Workshop: Unity 3D & Shaders in Practice',
      organizer: 'KBTU GameDev Club',
      date: '2026-12-12',
      time: '17:00 – 19:30',
      location: 'Компьютерный класс 280',
      category: 'Воркшоп',
      description: 'Практический воркшоп по созданию шейдеров и оптимизации физики в Unity Engine от преподавателей кафедры и менторов сообщества.',
      price: 'Бесплатно',
      capacity: 40,
      registeredCount: 38,
      isUserGoing: false,
      needsVolunteers: false,
    },
    {
      id: 'ev-4',
      title: 'Academic Mobility 2027: Europe & Asia Universities',
      organizer: 'International Relations Office',
      date: '2026-12-15',
      time: '15:00 – 17:00',
      location: 'Аудитория 442',
      category: 'Академическое',
      description: 'Информационная сессия по программам обмена Erasmus+ и академической мобильности в вузы Германии, Южной Кореи и Польши на весенний семестр.',
      price: 'Бесплатно',
      capacity: 80,
      registeredCount: 56,
      isUserGoing: true,
      needsVolunteers: false,
    },
  ]);

  // News State
  interface NewsPost {
    id: string;
    title: string;
    content: string;
    tag: 'Новости' | 'Набор' | 'Итоги' | 'Кастинг';
    author: string;
    date: string;
    isPinned: boolean;
    likes: number;
    hasLiked: boolean;
    views: number;
  }

  const [posts, setPosts] = useState<NewsPost[]>([
    {
      id: 'post-1',
      title: 'ШИТиИ: Открыт набор в менторскую программу и студсовет Spring 2027!',
      content: 'Хочешь помогать первокурсникам осваивать программирование, организовывать хакатоны и представлять интересы факультета? Заполняй анкету отбора до 8 декабря!',
      tag: 'Набор',
      author: 'Школа информационных технологий и инженерии',
      date: '2026-11-28',
      isPinned: true,
      likes: 42,
      hasLiked: true,
      views: 380,
    },
    {
      id: 'post-2',
      title: 'Midterm Examination Schedule & Attendance Clearance Rules',
      content: 'Students must maintain at least 80% attendance in all lecture and seminar sessions to be admitted to midterm assessments. Please verify your electronic attendance records in the UMS portal.',
      tag: 'Новости',
      author: 'Academic Registrar Office',
      date: '2026-10-28',
      isPinned: false,
      likes: 19,
      hasLiked: false,
      views: 520,
    },
    {
      id: 'post-3',
      title: 'Team 7 Database Architecture Check-up Presentation',
      content: 'Team 7 (Monday group) successfully defended the UMS attendance tracking relational schema with GPS classroom centroid verification and 3NF normalization.',
      tag: 'Итоги',
      author: 'Ainur Issabek, BIS201 Instructor',
      date: '2026-10-26',
      isPinned: false,
      likes: 31,
      hasLiked: false,
      views: 290,
    },
  ]);

  // New Event Form State
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventOrganizer, setNewEventOrganizer] = useState(
    currentUser?.role === 'ADMIN' ? 'Администрация КБТУ' : 'ШИТиИ (Руководитель)'
  );
  const [newEventDate, setNewEventDate] = useState('2026-12-20');
  const [newEventTime, setNewEventTime] = useState('16:00 – 18:00');
  const [newEventLocation, setNewEventLocation] = useState('Hall 301');
  const [newEventCategory, setNewEventCategory] = useState('Мероприятие');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventCapacity, setNewEventCapacity] = useState('50');
  const [newEventVolunteers, setNewEventVolunteers] = useState(false);

  // New News Post Form State
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTag, setNewPostTag] = useState<'Новости' | 'Набор' | 'Итоги' | 'Кастинг'>('Новости');
  const [newPostPinned, setNewPostPinned] = useState(false);

  // Handlers
  const handleToggleRSVP = (eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const nextState = !ev.isUserGoing;
        return {
          ...ev,
          isUserGoing: nextState,
          registeredCount: nextState ? ev.registeredCount + 1 : Math.max(0, ev.registeredCount - 1),
        };
      })
    );
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextState = !p.hasLiked;
        return {
          ...p,
          hasLiked: nextState,
          likes: nextState ? p.likes + 1 : p.likes - 1,
        };
      })
    );
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newEv: AfishaEvent = {
      id: `ev-${Date.now()}`,
      title: newEventTitle.trim(),
      organizer: newEventOrganizer.trim() || 'ШИТиИ',
      date: newEventDate,
      time: newEventTime,
      location: newEventLocation,
      category: newEventCategory,
      description: newEventDesc.trim() || 'Описание события отсутствует.',
      price: 'Бесплатно',
      capacity: parseInt(newEventCapacity, 10) || 50,
      registeredCount: 1,
      isUserGoing: true,
      needsVolunteers: newEventVolunteers,
    };

    setEvents([newEv, ...events]);
    setIsEventModalOpen(false);
    setNewEventTitle('');
    setNewEventDesc('');
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim()) return;

    const newP: NewsPost = {
      id: `post-${Date.now()}`,
      title: newPostTitle.trim(),
      content: newPostContent.trim(),
      tag: newPostTag,
      author: currentUser?.fullName ? `${currentUser.fullName} (${currentUser.role})` : 'ШИТиИ (Руководитель)',
      date: new Date().toISOString().split('T')[0],
      isPinned: newPostPinned,
      likes: 1,
      hasLiked: true,
      views: 12,
    };

    setPosts([newP, ...posts]);
    setIsNewsModalOpen(false);
    setNewPostTitle('');
    setNewPostContent('');
  };

  const filteredEvents = events.filter((ev) => {
    if (filterCategory === 'ALL') return true;
    return ev.category === filterCategory;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Banner & Tab Switcher */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#E8F0FE] text-[#0B3D91] border border-[#D6E2F5]">
              KBTU APP • KBTU.SOW.KZ
            </span>
            {canAdminPost && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                Руководитель / Админ доступ
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-[#0F1F3D]">
            {activeTab === 'afisha' ? 'Афиша и события кампуса' : 'Новости и анонсы KBTU'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {activeTab === 'afisha'
              ? 'Все студенческие мероприятия, хакатоны, мастер-классы и ярмарки вакансий'
              : 'Официальные новости университета, публикации клубов и академические анонсы'}
          </p>
        </div>

        {/* Action Buttons & Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tab Selector */}
          <div className="bg-[#F5F8FD] p-1 rounded-xl border border-[#D6E2F5] flex items-center">
            <button
              type="button"
              onClick={() => setActiveTab('afisha')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'afisha'
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B3D91]'
              }`}
            >
              Афиша
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'news'
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B3D91]'
              }`}
            >
              Новости
            </button>
          </div>

          {/* Admin Publish Buttons */}
          {canAdminPost && (
            <div className="flex items-center gap-2">
              {activeTab === 'afisha' ? (
                <button
                  type="button"
                  onClick={() => setIsEventModalOpen(true)}
                  className="px-3.5 py-2 bg-[#0B3D91] hover:bg-[#0A3278] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Создать событие</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsNewsModalOpen(true)}
                  className="px-3.5 py-2 bg-[#0B3D91] hover:bg-[#0A3278] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Новый пост</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* AFISHA VIEW */}
      {activeTab === 'afisha' && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {['ALL', 'Хакатон', 'Карьера', 'Воркшоп', 'Академическое', 'Мероприятие'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-[#0B3D91] text-white shadow-xs'
                    : 'bg-white border border-[#D6E2F5] text-slate-600 hover:border-[#0B3D91]'
                }`}
              >
                {cat === 'ALL' ? 'Все события' : cat}
              </button>
            ))}
          </div>

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden group"
              >
                <div className="space-y-3">
                  {/* Top Bar of Event Card */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#E8F0FE] text-[#0B3D91]">
                        {ev.category}
                      </span>
                      {ev.needsVolunteers && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Нужны волонтёры
                        </span>
                      )}
                    </div>
                    {canAdminPost && (
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev.id)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg transition-colors cursor-pointer"
                        title="Удалить событие"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Title & Organizer */}
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F1F3D] leading-snug group-hover:text-[#0B3D91] transition-colors">
                      {ev.title}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                      {ev.organizer}
                    </p>
                  </div>

                  {/* Details Badges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-[#F5F8FD] p-3 rounded-xl border border-[#D6E2F5]">
                    <div className="flex items-center gap-2 truncate">
                      <Calendar className="w-3.5 h-3.5 text-[#0B3D91] shrink-0" />
                      <span className="truncate">{ev.date} • {ev.time}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#0B3D91] shrink-0" />
                      <span className="truncate">{ev.location}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <Ticket className="w-3.5 h-3.5 text-[#0B3D91] shrink-0" />
                      <span>{ev.price}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <Users className="w-3.5 h-3.5 text-[#0B3D91] shrink-0" />
                      <span>Идут: <strong>{ev.registeredCount}</strong> / {ev.capacity}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                {/* Footer Action */}
                <div className="pt-4 mt-3 border-t border-[#D6E2F5] flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold text-slate-400">
                    Осталось мест: {Math.max(0, ev.capacity - ev.registeredCount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleRSVP(ev.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      ev.isUserGoing
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[#0B3D91] hover:bg-[#0A3278] text-white shadow-xs'
                    }`}
                  >
                    {ev.isUserGoing ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Вы идёте</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Иду!</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEWS VIEW */}
      {activeTab === 'news' && (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-xs space-y-3 transition-all ${
                post.isPinned ? 'border-[#0B3D91] bg-blue-50/20' : 'border-[#D6E2F5]'
              }`}
            >
              {/* Post Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#0B3D91] text-white flex items-center justify-center font-black text-xs">
                    {post.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#0F1F3D]">{post.author}</h4>
                    <span className="text-[10px] text-slate-400 font-medium">{post.date}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {post.isPinned && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-[#0B3D91] bg-[#E8F0FE] px-2 py-0.5 rounded-full">
                      <Pin className="w-3 h-3" />
                      Закреплено
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      post.tag === 'Набор'
                        ? 'bg-amber-100 text-amber-800'
                        : post.tag === 'Итоги'
                        ? 'bg-emerald-100 text-emerald-800'
                        : post.tag === 'Кастинг'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {post.tag}
                  </span>
                  {canAdminPost && (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Удалить пост"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Title & Body */}
              <div>
                <h3 className="text-base font-extrabold text-[#0F1F3D]">{post.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-1.5 whitespace-pre-line">
                  {post.content}
                </p>
              </div>

              {/* Reactions & Views Footer */}
              <div className="pt-3 border-t border-[#D6E2F5] flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(post.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      post.hasLiked
                        ? 'bg-red-50 text-red-600'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${post.hasLiked ? 'fill-red-600' : ''}`} />
                    <span>{post.likes}</span>
                  </button>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {post.views} просмотров
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Обсуждение в Telegram</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE EVENT MODAL (Admin Only) */}
      {isEventModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D6E2F5] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0B3D91]" />
                <h3 className="text-lg font-black text-[#0F1F3D]">Новое событие в Афишу</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEventModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Название события *</label>
                <input
                  type="text"
                  required
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="Например: HackDay KBTU или Воркшоп по React"
                  className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Дата проведения</label>
                  <input
                    type="date"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Время (начало – конец)</label>
                  <input
                    type="text"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    placeholder="16:00 – 19:00"
                    className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Место / Локация</label>
                  <input
                    type="text"
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="Hall 301, Атриум или онлайн"
                    className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Категория</label>
                  <select
                    value={newEventCategory}
                    onChange={(e) => setNewEventCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  >
                    <option value="Хакатон">Хакатон</option>
                    <option value="Карьера">Карьера</option>
                    <option value="Воркшоп">Воркшоп</option>
                    <option value="Академическое">Академическое</option>
                    <option value="Мероприятие">Мероприятие</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Организатор / Клуб</label>
                <input
                  type="text"
                  value={newEventOrganizer}
                  onChange={(e) => setNewEventOrganizer(e.target.value)}
                  className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Описание события</label>
                <textarea
                  rows={3}
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="Расскажите о программе, спикерах и требованиях..."
                  className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newEventVolunteers}
                    onChange={(e) => setNewEventVolunteers(e.target.checked)}
                    className="w-4 h-4 rounded text-[#0B3D91]"
                  />
                  <span className="font-semibold text-slate-700">Требуются волонтёры</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700">Лимит мест:</span>
                  <input
                    type="number"
                    value={newEventCapacity}
                    onChange={(e) => setNewEventCapacity(e.target.value)}
                    className="w-20 px-2 py-1 border border-[#D6E2F5] rounded-lg text-center"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#D6E2F5] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEventModalOpen(false)}
                  className="px-4 py-2 border border-[#D6E2F5] rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0B3D91] hover:bg-[#0A3278] text-white rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  Опубликовать в Афишу
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEWS POST MODAL (Admin Only) */}
      {isNewsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#D6E2F5] pb-3">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#0B3D91]" />
                <h3 className="text-lg font-black text-[#0F1F3D]">Новый пост в ленту новостей</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Заголовок новости *</label>
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="Заголовок публикации..."
                  className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Текст публикации *</label>
                <textarea
                  rows={4}
                  required
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Что нового произошло на кампусе? Опишите подробнее..."
                  className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Метка (Тег)</label>
                  <select
                    value={newPostTag}
                    onChange={(e) => setNewPostTag(e.target.value as any)}
                    className="w-full px-3 py-2 border border-[#D6E2F5] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  >
                    <option value="Новости">Новости</option>
                    <option value="Набор">Набор</option>
                    <option value="Итоги">Итоги</option>
                    <option value="Кастинг">Кастинг</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={newPostPinned}
                      onChange={(e) => setNewPostPinned(e.target.checked)}
                      className="w-4 h-4 rounded text-[#0B3D91]"
                    />
                    <span className="font-semibold text-slate-700">Закрепить наверху</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D6E2F5] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewsModalOpen(false)}
                  className="px-4 py-2 border border-[#D6E2F5] rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0B3D91] hover:bg-[#0A3278] text-white rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  Опубликовать новость
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// GRADEBOOK PAGE (Teacher)
export const GradebookPage: React.FC = () => {
  const { users, enrollments } = useApp();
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
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Student ID</th>
              <th className="py-3 px-4">Assignments (30%)</th>
              <th className="py-3 px-4">Midterm (30%)</th>
              <th className="py-3 px-4">Total Score</th>
              <th className="py-3 px-4">Grade</th>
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
  const { classSessions } = useApp();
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
                WEEK {s.sessionNumber}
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
  const { users } = useApp();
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
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Student ID</th>
              <th className="py-3 px-4">Major</th>
              <th className="py-3 px-4">Year</th>
              <th className="py-3 px-4">Email</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {students.map((s, idx) => (
              <tr key={s.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{s.fullName}</td>
                <td className="py-3 px-4 font-mono font-semibold text-[#0B3D91]">{s.studentId}</td>
                <td className="py-3 px-4 text-slate-600">{s.major}</td>
                <td className="py-3 px-4">Year {s.year}</td>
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
  const { courses } = useApp();

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">University Course Catalog</h2>
        <p className="text-xs text-slate-500 mt-1">Curriculum registry, instructor assignments & maximum seat allocations</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Credits</th>
              <th className="py-3 px-4">Instructor</th>
              <th className="py-3 px-4">Capacity</th>
              <th className="py-3 px-4">Room</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {courses.map((c, idx) => (
              <tr key={c.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{c.code}</td>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{c.title}</td>
                <td className="py-3 px-4 font-semibold">{c.credits} ECTS</td>
                <td className="py-3 px-4">{c.instructorName}</td>
                <td className="py-3 px-4 font-semibold text-slate-700">{c.enrolledCount}/{c.maxCapacity}</td>
                <td className="py-3 px-4 text-slate-600">{c.room}</td>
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
  const { enrollments, mutate } = useApp();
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
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Registrations & Enrollments Queue</h2>
        <p className="text-xs text-slate-500 mt-1">Academic Registrar validation against prerequisites and credit caps</p>
      </div>

      {notice && <p role="status" className="text-sm">{notice}</p>}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-x-auto shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Course</th>
              <th className="py-3 px-4">Semester</th>
              <th className="py-3 px-4">Credits</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D6E2F5]/70">
            {enrollments.map((e, idx) => (
              <tr key={e.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8FD]'}>
                <td className="py-3 px-4 font-bold text-[#0F1F3D]">{e.studentName}</td>
                <td className="py-3 px-4 font-bold text-[#0B3D91]">{e.courseCode}</td>
                <td className="py-3 px-4 text-slate-600">{e.semester}</td>
                <td className="py-3 px-4">{e.credits} ECTS</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {e.status}
                  </span>
                  {e.status === 'Pending' && <div className="mt-2 flex gap-2">
                    <button className="text-[#0B3D91] underline" disabled={working === e.id} onClick={() => void decide(e.id, 'Approved')}>Approve</button>
                    <button className="text-red-700 underline" disabled={working === e.id} onClick={() => void decide(e.id, 'Rejected')}>Reject</button>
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
  const { courses, enrollments, getStudentAttendanceRate } = useApp();
  const report = courses.map((course) => {
    const approved = enrollments.filter((e) => e.courseCode === course.code && e.status === 'Approved');
    const grades = approved.flatMap((entry) => entry.score === undefined ? [] : [entry.score]);
    const atRisk = approved.filter((entry) => getStudentAttendanceRate(entry.studentId, entry.courseCode).isAtRisk).length;
    return { course, approved: approved.length, atRisk, finalized: grades.length,
      average: grades.length ? (grades.reduce((sum, score) => sum + score, 0) / grades.length).toFixed(1) : '—' };
  });
  return <section className="mx-auto max-w-6xl space-y-4">
    <h2 className="rounded-xl border border-[#D6E2F5] bg-white p-5 text-xl font-extrabold">Academic Performance</h2>
    <div className="overflow-x-auto rounded-xl border border-[#D6E2F5] bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#E8F0FE]"><tr>{['Course','Approved','Final grades','Average score','Attendance at risk'].map((h) =>
          <th className="p-3" key={h}>{h}</th>)}</tr></thead>
        <tbody>{report.map((r) => <tr key={r.course.id} className="border-t">
          <td className="p-3 font-semibold">{r.course.code}</td><td className="p-3">{r.approved}</td>
          <td className="p-3">{r.finalized}</td><td className="p-3">{r.average}</td><td className="p-3">{r.atRisk}</td>
        </tr>)}</tbody>
      </table>
      {!report.length && <p className="p-4">No courses available.</p>}
    </div>
  </section>;
};

// MENTORS PAGE (Manager)
export const MentorsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Academic Advisors & Mentors</h2>
        <p className="text-xs text-slate-500 mt-1">Cohort advising assignments and student support groups</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">Advisor</span>
          <h3 className="font-extrabold text-sm text-[#0F1F3D]">Ainur Issabek</h3>
          <p className="text-xs text-slate-600">Advisor for Information Systems 2nd Year Cohort (Groups IS-2401 to IS-2404).</p>
        </div>
        <div className="bg-white rounded-xl border border-[#D6E2F5] p-5 shadow-sm space-y-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">Advisor</span>
          <h3 className="font-extrabold text-sm text-[#0F1F3D]">Arman Myrzakanurov</h3>
          <p className="text-xs text-slate-600">Advisor for Computer Science & Software Engineering 1st Year Cohort.</p>
        </div>
      </div>
    </div>
  );
};

// USERS MANAGEMENT PAGE (Admin)
export const UsersPage: React.FC = () => {
  const { users } = useApp();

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
              <th className="py-3 px-4">Full Name</th>
              <th className="py-3 px-4">Username</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Department / ID</th>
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
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <h2 className="text-xl font-extrabold text-[#0F1F3D]">Role-Based Access Control (RBAC) Matrix</h2>
        <p className="text-xs text-slate-500 mt-1">Strict isolation policy: Students cannot access Teacher or Admin routes (403 Enforcement)</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6E2F5] overflow-hidden shadow-sm">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#E8F0FE] text-[#0B3D91] font-bold uppercase tracking-wider border-b border-[#D6E2F5]">
            <tr>
              <th className="py-3 px-4">Permission / Resource</th>
              <th className="py-3 px-4 text-center">STUDENT</th>
              <th className="py-3 px-4 text-center">TEACHER</th>
              <th className="py-3 px-4 text-center">MANAGER</th>
              <th className="py-3 px-4 text-center">ADMIN</th>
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
              { name: 'View Team 7 Project Docs', s: true, t: true, m: true, a: true },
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
