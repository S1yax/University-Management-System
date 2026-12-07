import React from 'react';
import { selectSession, useApp } from '../../context/AppContext';
import { tr } from '../../utils/i18n';
import {
  Users,
  Radio,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  Building,
  Power,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const TeacherDashboard: React.FC = () => {
  const { currentUser, classSessions, attendanceRecords, setActivePath, toggleSessionStatus, t, language, courses, enrollments, demoTime, getStudentAttendanceRate } = useApp();
  const L = (en: string, ru: string, kz: string) => tr(language, en, ru, kz);

  const activeSession = selectSession(classSessions, demoTime);
  const isSessionOpen = activeSession?.status === 'OPEN';
  const approved = enrollments.filter((item) => item.status === 'Approved');
  const totalStudents = new Set(approved.map((item) => item.studentId)).size;
  const groupSize = approved.filter((item) => item.courseCode === activeSession?.courseCode).length;
  const presentCount = new Set(attendanceRecords.filter((r) => r.sessionId === activeSession?.id
    && r.verificationStatus === 'PRESENT').map((r) => r.studentId)).size;
  const atRisk = new Set(approved.filter((e) => getStudentAttendanceRate(e.studentId, e.courseCode).isAtRisk).map((e) => e.studentId)).size;
  const weeklyAttendanceData = classSessions.filter((session) => session.completed && session.courseCode === activeSession?.courseCode)
    .map((session) => {
      const present = attendanceRecords.filter((r) => r.sessionId === session.id && r.verificationStatus === 'PRESENT').length;
      return { week: 'W' + session.sessionNumber, present, absent: Math.max(0, groupSize * (session.trackedHours ?? 1) - present) };
    });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0B3D91] mb-1">
              {L('Faculty Management Console', 'Панель преподавателя', 'Оқытушы панелі')}
            </div>
            <h2 className="text-2xl font-extrabold text-[#0F1F3D]">
              {currentUser?.fullName}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {L('Department', 'Кафедра', 'Кафедра')}: {currentUser?.department} · {courses.length} {L('assigned courses', 'назначенных курсов', 'бекітілген пән')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActivePath('live-attendance')}
            className="px-4 py-2.5 bg-[#0B3D91] hover:bg-[#0A3278] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all shrink-0"
          >
            <Radio className="w-4 h-4 animate-pulse text-emerald-400" />
            <span>{L('Open Live Attendance', 'Открыть журнал присутствия', 'Тікелей қатысу журналын ашу')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {L('Total Enrolled Students', 'Всего студентов', 'Барлық студенттер')}
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#0B3D91]">
            {totalStudents}
          </div>
          <p className="text-[11px] text-slate-500">{L('Across your assigned courses', 'По вашим дисциплинам', 'Сіздің пәндеріңіз бойынша')}</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {L('Current Session Checked In', 'Отметились на текущем занятии', 'Ағымдағы сабақта белгіленгендер')}
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#0F1F3D]">
            {presentCount} <span className="text-xl font-normal text-slate-400">/ {groupSize}</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-bold">
            {groupSize ? Math.round(presentCount / groupSize * 100) + '% ' + t('present').toLowerCase() : L('No active group', 'Нет активной группы', 'Белсенді топ жоқ')}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {L('Students At-Risk (<80%)', 'Студенты в зоне риска (<80%)', 'Қауіп тобындағы студенттер (<80%)')}
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-red-600">
            {atRisk}
          </div>
          <p className="text-[11px] text-red-600 font-medium">
            {L('Across your assigned courses', 'По вашим дисциплинам', 'Сіздің пәндеріңіз бойынша')}
          </p>
        </div>
      </div>

      {/* ACTIVE SESSION CONTROLLER */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91]">
                {L('WEEK', 'НЕДЕЛЯ', 'АПТА')} {activeSession?.sessionNumber}
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  isSessionOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isSessionOpen ? L('CHECK-IN OPEN', 'ОКНО ОТКРЫТО', 'ТЕРЕЗЕ АШЫҚ') : L('CHECK-IN CLOSED', 'ОКНО ЗАКРЫТО', 'ТЕРЕЗЕ ЖАБЫҚ')}
              </span>
            </div>
            <h3 className="font-bold text-base text-[#0F1F3D]">
              {activeSession ? activeSession.courseCode + ': ' + activeSession.title : L('No sessions today', 'Сегодня занятий нет', 'Бүгін сабақ жоқ')}
            </h3>
            <p className="text-xs text-slate-500">
              {activeSession && activeSession.roomName + ' · ' + L('Campus radius', 'Радиус кампуса', 'Кампус радиусы') + ' ' + activeSession.allowedCampusRadiusM + ' m'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!activeSession}
              onClick={() => activeSession && toggleSessionStatus(activeSession.id)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-xs ${
                isSessionOpen
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{isSessionOpen ? L('Close Window', 'Закрыть окно', 'Терезені жабу') : L('Open Window', 'Открыть окно', 'Терезені ашу')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePath('live-attendance')}
              className="px-4 py-2.5 bg-[#0B3D91] hover:bg-[#0A3278] text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
            >
              {L('Live Student Roster', 'Список группы', 'Топ тізімі')}
            </button>
          </div>
        </div>
      </div>

      {/* ATTENDANCE RECHARTS VISUALIZATION */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F1F3D]">
            {L('Weekly Student Attendance Distribution (BIS201)', 'Еженедельная посещаемость студентов (BIS201)', 'Апталық студенттер қатысуы (BIS201)')}
          </h3>
          <span className="text-[11px] font-bold text-[#0B3D91]">{L('Target > 80%', 'Цель > 80%', 'Мақсат > 80%')}</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyAttendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F0FE" />
              <XAxis dataKey="week" stroke="#94A3B8" fontSize={11} />
              <YAxis domain={[0, 40]} stroke="#94A3B8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '8px',
                  borderColor: '#D6E2F5',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="present" fill="#0B3D91" name="Present" radius={[4, 4, 0, 0]} />
              <Bar dataKey="absent" fill="#D6E2F5" name="Absent" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
