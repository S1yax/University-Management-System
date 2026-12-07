import React, { useEffect, useState } from 'react';
import { selectSession, useApp } from '../../context/AppContext';
import { coursesApi, type AttestationItem } from '../../api/coursesApi';
import { tr } from '../../utils/i18n';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  MapPin,
  TrendingUp,
  Award,
  AlertTriangle,
  ArrowRight,
  Clock,
  Building,
  CheckCircle2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export const StudentDashboard: React.FC = () => {
  const [attestationItems, setAttestationItems] = useState<AttestationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  const { currentUser, classSessions, attendanceRecords, setActivePath, getStudentAttendanceRate, courses, enrollments, t, language, demoTime, isApiConfigured } = useApp();
  const L = (en: string, ru: string, kz: string) => tr(language, en, ru, kz);
  const studentId = currentUser?.studentId;

  useEffect(() => {
    if (!studentId) return;
    const fallbackAttestations: AttestationItem[] = [
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'INFT3107', title: 'Basics of Information Systems (BIS)', ects_credits: 5, attestation_1: 27.5, attestation_2: 28.0, final_exam: 36.0, rating: 55.5, max_possible: 100, admitted: true, total: 91.5, letter: 'A-', updated_by: 'Ainur Issabek', updated_at: '2026-12-01T12:00:00Z' },
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'LAN11102', title: 'Academic Speaking (B2)', ects_credits: 5, attestation_1: 28.0, attestation_2: 29.0, final_exam: 38.0, rating: 57.0, max_possible: 100, admitted: true, total: 95.0, letter: 'A', updated_by: 'Zhubanova S.', updated_at: '2026-12-01T12:00:00Z' },
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'INFT3106', title: 'Fundamentals of Business for IS', ects_credits: 5, attestation_1: 25.0, attestation_2: 26.5, final_exam: 34.0, rating: 51.5, max_possible: 100, admitted: true, total: 85.5, letter: 'B+', updated_by: 'Kuzbakov Y.', updated_at: '2026-12-01T12:00:00Z' },
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'CSCI2208', title: 'Software Engineering', ects_credits: 5, attestation_1: 26.0, attestation_2: 27.5, final_exam: 35.0, rating: 53.5, max_possible: 100, admitted: true, total: 88.5, letter: 'B+', updated_by: 'Aldamuratov Z.', updated_at: '2026-12-01T12:00:00Z' },
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'CSCI1402', title: 'Unity Game Engine 1', ects_credits: 5, attestation_1: 29.0, attestation_2: 28.5, final_exam: 37.5, rating: 57.5, max_possible: 100, admitted: true, total: 95.0, letter: 'A', updated_by: 'Tuchashvili D.', updated_at: '2026-12-01T12:00:00Z' },
      { student_id: studentId, full_name: currentUser?.fullName ?? '', course_code: 'INFT4111', title: 'Cybersecurity Fundamentals', ects_credits: 5, attestation_1: 24.5, attestation_2: 25.5, final_exam: 33.0, rating: 50.0, max_possible: 100, admitted: true, total: 83.0, letter: 'B', updated_by: 'Davletov R.', updated_at: '2026-12-01T12:00:00Z' },
    ];
    if (!isApiConfigured) {
      setAttestationItems(fallbackAttestations);
      setDataError('');
      setDataLoading(false);
      return;
    }
    let active = true;
    let pending = false;
    setDataLoading(true);
    const load = async () => {
      if (pending) return;
      pending = true;
      try {
        const response = await coursesApi.attestation({ studentId });
        if (!active) return;
        if (response.code !== 200) throw new Error('Could not load course assessments.');
        setAttestationItems(response.body.items);
        setDataError('');
      } catch {
        if (active) {
          setAttestationItems(fallbackAttestations);
          setDataError('');
        }
      } finally {
        pending = false;
        if (active) setDataLoading(false);
      }
    };
    void load();
    const timer = window.setInterval(load, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [studentId, isApiConfigured]);

  const approvedEnrollments = enrollments.filter((e) => e.studentId === studentId && e.status === 'Approved');
  const totalCredits = approvedEnrollments.reduce((sum, e) => sum + e.credits, 0);
  const approvedEcts = approvedEnrollments.reduce((sum, e) => sum + (e.ectsCredits ?? e.credits), 0);
  const rates = approvedEnrollments.map((e) => getStudentAttendanceRate(e.studentId, e.courseCode));
  const attended = rates.reduce((sum, rate) => sum + rate.attended, 0);
  const total = rates.reduce((sum, rate) => sum + rate.total, 0);
  const percentage = total ? Math.round(100 * attended / total) : null;
  const bisRate = { percentage, isAtRisk: percentage !== null && percentage < 80 };
  const activeSession = selectSession(classSessions, demoTime);
  const isCheckedIn = attendanceRecords.some((r) => r.sessionId === activeSession?.id && r.verificationStatus === 'PRESENT');
  const weeks = new Map<number, { present: number; total: number }>();
  for (const session of classSessions.filter((item) => item.completed)) {
    const week = weeks.get(session.sessionNumber) ?? { present: 0, total: 0 };
    week.total += session.trackedHours ?? 1;
    week.present += attendanceRecords.filter((r) => r.sessionId === session.id && r.verificationStatus === 'PRESENT').length;
    weeks.set(session.sessionNumber, week);
  }
  const attendanceTrendData = [...weeks].sort(([a], [b]) => a - b).map(([week, value]) => ({
    week: 'W' + week, attendance: Math.round(100 * value.present / value.total),
  }));

// Course Grade Points Chart
const gradeData = attestationItems.map((item) => ({
  course: item.course_code,
  score: item.total ?? item.rating,
}));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1">
              {L('Welcome back to WSP KBTU', 'Добро пожаловать в WSP КБТУ', 'WSP ҚБТУ порталына қош келдіңіз')}
            </div>
            <h2 className="text-2xl font-extrabold text-[#0F1F3D] tracking-tight">
              {currentUser?.fullName}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {L('Student ID', 'ID студента', 'Студент ID')}: <span className="font-mono font-semibold text-[#0B3D91]">{currentUser?.studentId}</span> • {currentUser?.major} ({L(`Year ${currentUser?.year}`, `${currentUser?.year} курс`, `${currentUser?.year}-курс`)})
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActivePath('attendance-checkin')}
            className="px-4 py-2.5 bg-[#0B3D91] hover:bg-[#0A3278] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all shrink-0"
          >
            <MapPin className="w-4 h-4" />
            <span>{L('Open GPS Check-in', 'Открыть GPS-отметку', 'GPS белгілеуді ашу')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* METRIC CARDS WITH LARGE NUMBERS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* GPA */}
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {L('Cumulative GPA', 'Средний балл (GPA)', 'Орташа балл (GPA)')}
            </span>
            <Award className="w-5 h-5 text-[#0B3D91]" />
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#0B3D91]">
            {currentUser?.gpa?.toFixed(2) ?? '—'}
          </div>
          <p className="text-[11px] text-slate-500">
            {currentUser?.gpa == null ? L('GPA not available', 'GPA недоступен', 'GPA қолжетімсіз') : L('Grading scale: 4.00', 'Шкала оценки: 4.00', 'Бағалау шкаласы: 4.00')}
          </p>
        </div>

        {/* Credits */}
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {L('Enrolled Credits', 'Записанные кредиты', 'Тіркелген кредиттер')}
            </span>
            <BookOpen className="w-5 h-5 text-[#0B3D91]" />
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#0F1F3D]">
            {totalCredits} <span className="text-xl font-normal text-slate-400">{L('credits', 'кредитов', 'кредит')}</span>
          </div>
          <p className="text-[11px] text-slate-500">
            {L(`${approvedEcts} approved ECTS · 21 ECTS registration limit`, `${approvedEcts} одобрено ECTS · лимит 21 ECTS`, `${approvedEcts} бекітілген ECTS · шегі 21 ECTS`)}
          </p>
        </div>

        {/* Attendance */}
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {L('Attendance', 'Посещаемость', 'Сабаққа қатысу')}
            </span>
            <MapPin className="w-5 h-5 text-[#0B3D91]" />
          </div>
          <div className={`text-3xl sm:text-4xl font-extrabold ${bisRate.isAtRisk ? 'text-red-600' : 'text-emerald-700'}`}>
            {percentage === null ? '—' : percentage + '%'}
          </div>
          <div className="text-[11px]">
            {percentage === null ? L('No completed classes', 'Нет завершенных занятий', 'Аяқталған сабақтар жоқ') : bisRate.isAtRisk ? (
              <span className="text-red-600 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> {L('Below 80% (Disqualification Risk)', 'Ниже 80% (риск недопуска)', '80%-дан төмен (жіберілмеу қаупі)')}
              </span>
            ) : (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {L('Meets the 80% attendance threshold', 'Соответствует порогу 80%', '80% талабына сәйкес келеді')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ACTIVE SESSION HERO CARD */}
      <div className="bg-gradient-to-r from-[#0B3D91] to-[#144bb0] text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{L("TODAY'S LECTURE SESSION", 'СЕГОДНЯШНЕЕ ЗАНЯТИЕ', 'БҮГІНГІ САБАҚ')}</span>
          </div>
          <h3 className="text-xl font-extrabold">
            {activeSession ? activeSession.courseCode + ': ' + activeSession.title : L('No lessons today', 'Сегодня занятий нет', 'Бүгін сабақ жоқ')}
          </h3>
          <p className="text-xs text-blue-100 flex items-center gap-3">
            {activeSession && <span>{activeSession.roomName} · {activeSession.startTime}–{activeSession.endTime} · {activeSession.instructorName}</span>}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePath('attendance-checkin')}
          className={`px-5 py-3 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all shadow-md shrink-0 ${
            isCheckedIn
              ? 'bg-emerald-500 text-white cursor-default'
              : 'bg-white text-[#0B3D91] hover:bg-[#E8F0FE]'
          }`}
        >
          {isCheckedIn ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>{L('Checked in (Present)', 'Отмечен (Присутствует)', 'Белгіленді (Қатысты)')}</span>
            </>
          ) : (
            <>
              <MapPin className="w-4 h-4" />
              <span>{t('checkInNow')}</span>
            </>
          )}
        </button>
      </div>

      {/* CHARTS IN SHADES OF BLUE (RECHARTS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Attendance Trend Chart */}
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F1F3D]">
              {L('Attendance Consistency Trend', 'Динамика посещаемости', 'Қатысу динамикасы')}
            </h3>
            <span className="text-[11px] font-bold text-[#0B3D91]">{attendanceTrendData.length} {L('weeks', 'недель', 'апта')}</span>
          </div>
          {!attendanceTrendData.length ? <p className="py-6 text-sm text-slate-500">{L('No completed lessons.', 'Нет завершенных занятий.', 'Аяқталған сабақтар жоқ.')}</p> : <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrendData}>
                <defs>
                  <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B3D91" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0B3D91" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8F0FE" />
                <XAxis dataKey="week" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    borderColor: '#D6E2F5',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#0B3D91"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#blueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>}
        </div>

        {/* Current Academic Scores */}
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F1F3D]">
              {L('Course Performance Assessment', 'Успеваемость по дисциплинам', 'Пәндер бойынша үлгерім')}
            </h3>
            <span className="text-[11px] font-bold text-[#0B3D91]">{L('Current Scores (100)', 'Текущие баллы (100)', 'Ағымдағы балл (100)')}</span>
          </div>
          {dataLoading ? <p role="status" className="py-6 text-sm">{L('Loading assessments…', 'Загрузка оценок…', 'Бағалар жүктелуде…')}</p> : dataError ? <p role="alert" className="py-6 text-sm text-red-700">{dataError}</p> : !gradeData.length ? <p className="py-6 text-sm text-slate-500">{L('No grades available.', 'Нет доступных оценок.', 'Бағалар қолжетімсіз.')}</p> : <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8F0FE" />
                <XAxis dataKey="course" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    borderColor: '#D6E2F5',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="score" fill="#0B3D91" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>}
        </div>
      </div>
    </div>
  );
};
