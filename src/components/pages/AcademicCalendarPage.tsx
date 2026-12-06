import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../utils/i18n';
import { CalendarDays, Clock, MapPin, User, GraduationCap, Info, Sparkles } from 'lucide-react';

export interface FinalExamItem {
  day: number; // Day of December 2026
  dateLabel: { EN: string; RU: string; KZ: string };
  code: string;
  title: { EN: string; RU: string; KZ: string };
  time: string;
  room: { EN: string; RU: string; KZ: string };
  proctor: string;
  format: { EN: string; RU: string; KZ: string };
}

export const FINAL_EXAMS_DEC_2026: FinalExamItem[] = [
  {
    day: 14,
    dateLabel: { EN: '14 Dec (Mon)', RU: '14 дек (Пн)', KZ: '14 жел (Дс)' },
    code: 'CSCI2208',
    title: {
      EN: 'Software Engineering',
      RU: 'Инструментальные средства разработки ПО (Software Engineering)',
      KZ: 'Бағдарламалық жасақтаманы әзірлеу (Software Engineering)',
    },
    time: '13:00 – 16:00',
    room: { EN: 'Independence Hall', RU: 'Independence Hall', KZ: 'Independence Hall' },
    proctor: 'Aldamuratov Z.U.',
    format: { EN: 'In-person Exam', RU: 'Очный экзамен', KZ: 'Офлайн емтихан' },
  },
  {
    day: 17,
    dateLabel: { EN: '17 Dec (Thu)', RU: '17 дек (Чт)', KZ: '17 жел (Бс)' },
    code: 'INFT3106',
    title: {
      EN: 'Fundamentals of Business for Information Systems',
      RU: 'Основы бизнеса для информационных систем',
      KZ: 'Ақпараттық жүйелерге арналған бизнес негіздері',
    },
    time: '17:00 – 20:00',
    room: { EN: 'Room 444', RU: 'Ауд. 444', KZ: '444-ауд.' },
    proctor: 'Kuzbakov Y.I.',
    format: { EN: 'In-person Exam', RU: 'Очный экзамен', KZ: 'Офлайн емтихан' },
  },
  {
    day: 18,
    dateLabel: { EN: '18 Dec (Fri)', RU: '18 дек (Пт)', KZ: '18 жел (Жм)' },
    code: 'CSCI1402',
    title: {
      EN: 'Unity Game Engine I',
      RU: 'Игровой движок Unity I',
      KZ: 'Unity I ойын қозғалтқышы',
    },
    time: '17:00 – 20:00',
    room: { EN: 'Room 404', RU: 'Ауд. 404', KZ: '404-ауд.' },
    proctor: 'Tuchashvili D.G.',
    format: { EN: 'In-person Exam', RU: 'Очный экзамен', KZ: 'Офлайн емтихан' },
  },
  {
    day: 20,
    dateLabel: { EN: '20 Dec (Sun)', RU: '20 дек (Вс)', KZ: '20 жел (Жс)' },
    code: 'INFT3107',
    title: {
      EN: 'Basics of Information Systems (BIS)',
      RU: 'Основы информационных систем (BIS)',
      KZ: 'Ақпараттық жүйелер негіздері (BIS)',
    },
    time: '18:00 – 21:00',
    room: { EN: 'Online', RU: 'Онлайн', KZ: 'Онлайн' },
    proctor: 'Issabek A.',
    format: { EN: 'Online Exam', RU: 'Онлайн экзамен', KZ: 'Онлайн емтихан' },
  },
  {
    day: 25,
    dateLabel: { EN: '25 Dec (Fri)', RU: '25 дек (Пт)', KZ: '25 жел (Жм)' },
    code: 'INFT4111',
    title: {
      EN: 'Cybersecurity Fundamentals',
      RU: 'Основы кибербезопасности',
      KZ: 'Киберқауіпсіздік негіздері',
    },
    time: '17:00 – 20:00',
    room: { EN: 'Room 365', RU: 'Ауд. 365', KZ: '365-ауд.' },
    proctor: 'Davletov R.R.',
    format: { EN: 'In-person Exam', RU: 'Очный экзамен', KZ: 'Офлайн емтихан' },
  },
  {
    day: 29,
    dateLabel: { EN: '29 Dec (Tue)', RU: '29 дек (Вт)', KZ: '29 жел (Сс)' },
    code: 'LAN11102',
    title: {
      EN: 'Academic Speaking (B1–B2)',
      RU: 'Академическое говорение (B1–B2)',
      KZ: 'Академиялық сөйлеу (B1–B2)',
    },
    time: '09:00 – 12:00',
    room: { EN: 'Room 336', RU: 'Ауд. 336', KZ: '336-ауд.' },
    proctor: 'Zhubanova S.A.',
    format: { EN: 'Oral Exam', RU: 'Устный экзамен', KZ: 'Ауызша емтихан' },
  },
];

interface CalendarRow {
  event: { EN: string; RU: string; KZ: string };
  fall: { EN: string; RU: string; KZ: string };
  spring: { EN: string; RU: string; KZ: string };
  summer: { EN: string; RU: string; KZ: string };
  highlight?: boolean;
}

const ACADEMIC_CALENDAR_ROWS: CalendarRow[] = [
  {
    event: { EN: 'Add / Drop Period', RU: 'Add/drop период', KZ: 'Add/drop кезеңі' },
    fall: { EN: 'Aug 31 – Sep 4, 2026', RU: '31 августа – 4 сентября 2026 г.', KZ: '31 тамыз – 4 қыркүйек 2026 ж.' },
    spring: { EN: 'Jan 18 – Jan 22, 2027 (ISE: Jan 5 – 11)', RU: '18 – 22 января 2027 г. (МШЭ: 5 – 11 янв)', KZ: '18 – 22 қаңтар 2027 ж. (ХЭМ: 5 – 11 қаң)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Late Registration (Paid)', RU: 'Поздняя регистрация на платной основе', KZ: 'Ақылы негізде кеш тіркелу' },
    fall: { EN: 'Sep 7 – Sep 11, 2026', RU: '7 – 11 сентября 2026 г.', KZ: '7 – 11 қыркүйек 2026 ж.' },
    spring: { EN: 'Jan 25 – Jan 29, 2027', RU: '25 – 29 января 2027 г.', KZ: '25 – 29 қаңтар 2027 ж.' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Class Schedule Formation', RU: 'Формирование расписания учебных занятий', KZ: 'Сабақ кестесін қалыптастыру' },
    fall: { EN: 'Aug 17 – Aug 29, 2026', RU: '17 – 29 августа 2026 г.', KZ: '17 – 29 тамыз 2026 ж.' },
    spring: { EN: 'Jan 8 – Jan 17, 2027 (ISE: Jan 5 – 11)', RU: '8 – 17 января 2027 г. (МШЭ: 5 – 11 янв)', KZ: '8 – 17 қаңтар 2027 ж. (ХЭМ: 5 – 11 қаң)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Course Withdrawal Deadline', RU: 'Withdrawal (снятие / отказ от дисциплины)', KZ: 'Пәннен бас тарту (Withdrawal)' },
    fall: { EN: 'Until Sep 28, 2026', RU: 'до 28 сентября 2026 г.', KZ: '28 қыркүйек 2026 ж. дейін' },
    spring: { EN: 'Until Feb 12, 2027 (ISE: Jan 31)', RU: 'до 12 февраля 2027 г. (МШЭ: до 31 янв)', KZ: '12 ақпан 2027 ж. дейін (ХЭМ: 31 қаң)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: '1st-Year Orientation & Placement Tests', RU: 'Ориентационный период для 1 курса (перезачет, языковые тесты)', KZ: '1-курс студенттеріне бейімделу кезеңі және тілдік тесттер' },
    fall: { EN: 'Aug 17 – Aug 31, 2026', RU: '17 – 31 августа 2026 г.', KZ: '17 – 31 тамыз 2026 ж.' },
    spring: { EN: '—', RU: '—', KZ: '—' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Spring Registration for 1st-Year Students', RU: 'Регистрация 1 курса на дисциплины весеннего семестра', KZ: '1-курстың көктемгі семестр пәндеріне тіркелуі' },
    fall: { EN: 'Oct 27 – Nov 8, 2026', RU: '27 октября – 8 ноября 2026 г.', KZ: '27 қазан – 8 қараша 2026 ж.' },
    spring: { EN: '—', RU: '—', KZ: '—' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Theoretical Study Period', RU: 'Период теоретического обучения (с учетом праздников)', KZ: 'Теориялық оқу кезеңі (мереке күндерін ескере отырып)' },
    fall: { EN: 'Sep 1 – Dec 12, 2026', RU: '1 сентября – 12 декабря 2026 г.', KZ: '1 қыркүйек – 12 желтоқсан 2026 ж.' },
    spring: { EN: 'Jan 18 – May 1, 2027 (ISE: Jan 4 – Apr 17)', RU: '18 января – 1 мая 2027 г. (МШЭ: 4 янв – 17 апр)', KZ: '18 қаңтар – 1 мамыр 2027 ж. (ХЭМ: 4 қаң – 17 сәу)' },
    summer: { EN: 'Jun 7 – Jul 17, 2027 (6 weeks, max 3 courses)', RU: '7 июня – 17 июля 2027 г. (6 нед., до 3 дисциплин)', KZ: '7 маусым – 17 шілде 2027 ж. (6 апта, 3 пәнге дейін)' },
  },
  {
    event: { EN: 'Midterm Examinations (Weeks 7–8)', RU: 'Midterm (7 – 8 неделя семестра)', KZ: 'Midterm (7–8 оқу аптасы)' },
    fall: { EN: 'Oct 12 – Oct 24, 2026', RU: '12 – 24 октября 2026 г.', KZ: '12 – 24 қазан 2026 ж.' },
    spring: { EN: 'Mar 1 – Mar 13, 2027 (ISE: Feb 22 – 27)', RU: '1 – 13 марта 2027 г. (МШЭ: 22 – 27 фев)', KZ: '1 – 13 наурыз 2027 ж. (ХЭМ: 22 – 27 ақп)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Course Registration for 2027–2028', RU: 'Регистрация на дисциплины 2027–2028 уч. года', KZ: '2027–2028 оқу жылының пәндеріне тіркелу' },
    fall: { EN: 'Mar 1 – Mar 31, 2027', RU: '1 – 31 марта 2027 г.', KZ: '1 – 31 наурыз 2027 ж.' },
    spring: { EN: 'Mar 1 – Mar 31, 2027', RU: '1 – 31 марта 2027 г.', KZ: '1 – 31 наурыз 2027 ж.' },
    summer: { EN: 'May 11 – May 23, 2027', RU: '11 – 23 мая 2027 г.', KZ: '11 – 23 мамыр 2027 ж.' },
  },
  {
    event: { EN: 'Final Examination Session', RU: 'Период промежуточной аттестации (Экзаменационная сессия)', KZ: 'Аралық аттестаттау кезеңі (Емтихан сессиясы)' },
    fall: { EN: 'Dec 14 – Dec 30, 2026 (ISE: Dec 14 – 26)', RU: '14 – 30 декабря 2026 г. (МШЭ: 14 – 26 дек)', KZ: '14 – 30 желтоқсан 2026 ж. (ХЭМ: 14 – 26 жел)' },
    spring: { EN: 'May 11 – May 28, 2027 (ISE: Apr 19 – 24)', RU: '11 – 28 мая 2027 г. (МШЭ: 19 – 24 апр)', KZ: '11 – 28 мамыр 2027 ж. (ХЭМ: 19 – 24 сәу)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
    highlight: true,
  },
  {
    event: { EN: 'FX Grade Retake Period', RU: 'Период пересдачи оценки «FX»', KZ: '«FX» бағасын қайта тапсыру кезеңі' },
    fall: { EN: 'Jan 5 – Jan 8, 2027', RU: '5 – 8 января 2027 г.', KZ: '5 – 8 қаңтар 2027 ж.' },
    spring: { EN: 'May 31 – Jun 4, 2027 (ISE: Apr 26 – May 22)', RU: '31 мая – 4 июня 2027 г. (МШЭ: 26 апр – 22 мая)', KZ: '31 мамыр – 4 маусым 2027 ж. (ХЭМ: 26 сәу – 22 мам)' },
    summer: { EN: 'Jul 19 – Jul 22, 2027', RU: '19 – 22 июля 2027 г.', KZ: '19 – 22 шілде 2027 ж.' },
  },
  {
    event: { EN: 'Educational & Computing Practice (1st–2nd yr)', RU: 'Учебно-ознакомительная и вычислительная практика (1–2 курс)', KZ: 'Оқу-таныстыру және есептеу практикасы (1–2 курс)' },
    fall: { EN: 'ISE during semester', RU: 'МШЭ в течение семестра', KZ: 'ХЭМ семестр бойы' },
    spring: { EN: 'May 31 – Jun 11, 2027', RU: '31 мая – 11 июня 2027 г.', KZ: '31 мамыр – 11 маусым 2027 ж.' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Final Attestation / Thesis Defense (SITE)', RU: 'Период итоговой аттестации (ШИТиИ / SITE)', KZ: 'Қорытынды аттестаттау кезеңі (АТжИМ / SITE)' },
    fall: { EN: 'Jan 11 – Feb 5, 2027', RU: '11 января – 5 февраля 2027 г.', KZ: '11 қаңтар – 5 ақпан 2027 ж.' },
    spring: { EN: 'May 31 – Jun 25, 2027 (Other schools: May 31 – Jun 19)', RU: '31 мая – 25 июня 2027 г. (Все школы: 31 мая – 19 июня)', KZ: '31 мамыр – 25 маусым 2027 ж. (Барлық мектептер: 31 мам – 19 мау)' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
  {
    event: { EN: 'Public Holidays*', RU: 'Праздничные дни*', KZ: 'Мереке күндері*' },
    fall: { EN: 'Oct 25, Dec 16, 2026', RU: '25 октября, 16 декабря 2026 г.', KZ: '25 қазан, 16 желтоқсан 2026 ж.' },
    spring: { EN: 'Jan 1–2, Jan 7, Mar 8, Mar 15, Mar 22–24, May 1, May 7, May 9, 2027', RU: '1–2, 7 янв; 8, 15, 22–24 мар; 1, 7, 9 мая 2027 г.', KZ: '1–2, 7 қаң; 8, 15, 22–24 нау; 1, 7, 9 мам 2027 ж.' },
    summer: { EN: 'Jul 6, 2027', RU: '6 июля 2027 г.', KZ: '6 шілде 2027 ж.' },
  },
  {
    event: { EN: 'Student Vacations / Break', RU: 'Каникулы', KZ: 'Демалыс күндері' },
    fall: { EN: 'Dec 31, 2026 – Jan 17, 2027 (ISE: Dec 28 – Jan 4)', RU: '31 декабря 2026 – 17 января 2027 (МШЭ: 28 дек – 4 янв)', KZ: '31 желтоқсан 2026 – 17 қаңтар 2027 (ХЭМ: 28 жел – 4 қаң)' },
    spring: { EN: 'Years 2–4: May 31 – Aug 31, 2027 | Year 1: Jun 14 – Aug 31, 2027', RU: '2–4 курс: 31 мая – 31 авг | 1 курс: 14 июня – 31 авг 2027', KZ: '2–4 курс: 31 мам – 31 там | 1 курс: 14 мау – 31 там 2027' },
    summer: { EN: '—', RU: '—', KZ: '—' },
  },
];

export function getVisibleExamsForUser(role?: string | null, fullName?: string | null): FinalExamItem[] {
  if (role !== 'TEACHER') return FINAL_EXAMS_DEC_2026;
  const surname = (fullName ?? '').trim().split(/\s+/).pop()?.toLowerCase() ?? '';
  const matched = surname
    ? FINAL_EXAMS_DEC_2026.filter((ex) => ex.proctor.toLowerCase().includes(surname))
    : [];
  // Default teacher demo account (e.g., Ainur Issabek) sees only her assigned BIS course exam
  return matched.length > 0 ? matched : FINAL_EXAMS_DEC_2026.filter((ex) => ex.code === 'INFT3107');
}

export const AcademicCalendarPage: React.FC = () => {
  const { language, currentUser } = useApp();
  const L = (en: string, ru: string, kz: string) => tr(language, en, ru, kz);
  const visibleExams = getVisibleExamsForUser(currentUser?.role, currentUser?.fullName);
  const [selectedDay, setSelectedDay] = useState<number>(visibleExams[0]?.day ?? 14);

  // December 2026 starts on Tuesday (index 1 in Mon..Sun grid)
  const leadingBlanks = 1;
  const totalDays = 31;
  const cells: Array<number | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const dayHeaders =
    language === 'RU'
      ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
      : language === 'KZ'
      ? ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const selectedExam = visibleExams.find((e) => e.day === selectedDay);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0B3D91] to-[#124cb1] rounded-2xl p-5 sm:p-7 text-white shadow-sm">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-200 mb-1">
          <GraduationCap className="w-4 h-4" />
          <span>{L('Approved by KBTU Academic Council • Protocol #11', 'Утверждено УС АО «КБТУ» • Протокол №11', '«ҚБТУ» АҚ ҒК бекіткен • №11 хаттама')}</span>
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          {L('Academic Calendar 2026–2027 & Final Exams', 'Академический календарь 2026–2027 и финальные экзамены', '2026–2027 академиялық күнтізбе және қорытынды емтихандар')}
        </h2>
        <p className="text-xs sm:text-sm text-blue-100 mt-1">
          {L(
            'Official Undergraduate Academic Calendar with interactive December 2026 Final Exam schedule by day and time.',
            'Официальный календарь бакалавриата КБТУ с интерактивным расписанием финальных экзаменов за декабрь 2026 по дням и времени.',
            'Бакалавриатқа арналған ресми академиялық күнтізбе және 2026 жылғы желтоқсан айының емтихан кестесі.'
          )}
        </p>
      </div>

      {/* Interactive December 2026 Final Exam Calendar */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D6E2F5] pb-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#0B3D91]" />
            <div>
              <h3 className="text-base font-extrabold text-[#0F1F3D]">
                {L('December 2026 — Final Examination Calendar', 'Декабрь 2026 — Календарь финальных экзаменов', 'Желтоқсан 2026 — Қорытынды емтихандар күнтізбесі')}
              </h3>
              <p className="text-xs text-slate-500">
                {L('Click any highlighted exam date to view full details (time, room, instructor).', 'Нажмите на выделенную дату экзамена, чтобы увидеть время, аудиторию и преподавателя.', 'Уақытын, аудиториясын және оқытушысын көру үшін белгіленген күнді басыңыз.')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-full bg-[#E8F0FE] text-[#0B3D91] border border-[#D6E2F5]">
              📘 {L('Final Exam', 'Финальный экзамен', 'Емтихан')}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              🎉 {L('Holiday (Dec 16)', 'Праздник (16 дек)', 'Мереке (16 жел)')}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              ❄️ {L('Vacation (Dec 31)', 'Каникулы (31 дек)', 'Демалыс (31 жел)')}
            </span>
          </div>
        </div>

        {/* Monthly Grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {dayHeaders.map((d) => (
            <div key={d} className="text-center text-[11px] font-extrabold text-[#0B3D91] uppercase py-1">
              {d}
            </div>
          ))}
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`blank-${idx}`} className="min-h-16 sm:min-h-24 rounded-xl bg-slate-50/60" />;
            }
            const exam = visibleExams.find((e) => e.day === day);
            const isHoliday = day === 16;
            const isVacation = day === 31;
            const isSelected = selectedDay === day;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`min-h-16 sm:min-h-24 p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  exam
                    ? isSelected
                      ? 'bg-[#0B3D91] text-white border-[#0B3D91] shadow-md ring-2 ring-[#0B3D91]/30'
                      : 'bg-[#E8F0FE] text-[#0F1F3D] border-[#0B3D91]/40 hover:border-[#0B3D91]'
                    : isHoliday
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : isVacation
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : isSelected
                    ? 'bg-slate-100 border-[#0B3D91] text-[#0F1F3D]'
                    : 'bg-white border-[#D6E2F5]/80 text-slate-700 hover:bg-[#F5F8FD]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-extrabold">{day}</span>
                  {exam && (
                    <span className={`text-[9px] font-mono font-bold px-1 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-white text-[#0B3D91]'}`}>
                      {exam.code}
                    </span>
                  )}
                </div>

                {exam ? (
                  <div className="mt-1 space-y-0.5">
                    <div className={`text-[10px] font-bold leading-tight line-clamp-2 ${isSelected ? 'text-white' : 'text-[#0F1F3D]'}`}>
                      {exam.title[language]}
                    </div>
                    <div className={`text-[9px] font-semibold flex items-center gap-0.5 ${isSelected ? 'text-blue-100' : 'text-[#0B3D91]'}`}>
                      <Clock className="w-2.5 h-2.5 shrink-0" />
                      <span>{exam.time}</span>
                    </div>
                  </div>
                ) : isHoliday ? (
                  <span className="text-[9px] font-bold text-rose-700 leading-tight">
                    {L('Independence Day', 'День Независимости', 'Тәуелсіздік күні')}
                  </span>
                ) : isVacation ? (
                  <span className="text-[9px] font-bold text-emerald-700 leading-tight">
                    {L('Winter Break', 'Начало каникул', 'Қысқы демалыс')}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Selected Day Details Card */}
        {selectedExam && (
          <div className="p-4 rounded-xl bg-[#F5F8FD] border border-[#0B3D91]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#0B3D91] text-white">
                  {selectedExam.dateLabel[language]} • {selectedExam.time}
                </span>
                <span className="text-xs font-mono font-bold text-[#0B3D91]">{selectedExam.code}</span>
              </div>
              <div className="font-extrabold text-sm text-[#0F1F3D]">{selectedExam.title[language]}</div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#0B3D91]" /> {selectedExam.room[language]}</span>
                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-[#0B3D91]" /> {selectedExam.proctor}</span>
                <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-[#0B3D91]" /> {selectedExam.format[language]}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Official Academic Calendar 2026-2027 Table */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-sm overflow-hidden">
        <div className="p-5 bg-[#F5F8FD] border-b border-[#D6E2F5]">
          <h3 className="text-base font-extrabold text-[#0F1F3D]">
            {L('Official Academic Calendar Table (2026–2027 Bachelor\'s)', 'Таблица Академического календаря на 2026–2027 учебный год (Бакалавриат)', '2026–2027 оқу жылының академиялық күнтізбесі (Бакалавриат)')}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0B3D91] text-white font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-1/3">{L('Academic Event / Milestone', 'Мероприятие / Период', 'Оқу кезеңі / Іс-шара')}</th>
                <th className="py-3 px-4">{L('Fall Semester', 'Осенний семестр', 'Күзгі семестр')}</th>
                <th className="py-3 px-4">{L('Spring Semester', 'Весенний семестр', 'Көктемгі семестр')}</th>
                <th className="py-3 px-4">{L('Summer Semester (6 wks)', 'Летний семестр (6 нед.)', 'Жазғы семестр (6 апта)')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E2F5]/70">
              {ACADEMIC_CALENDAR_ROWS.map((row, idx) => (
                <tr
                  key={idx}
                  className={
                    row.highlight
                      ? 'bg-[#E8F0FE]/70 font-semibold'
                      : idx % 2 === 0
                      ? 'bg-white hover:bg-[#F5F8FD]/50'
                      : 'bg-[#F8FAFC] hover:bg-[#F5F8FD]/80'
                  }
                >
                  <td className="py-3 px-4 font-bold text-[#0F1F3D]">{row.event[language]}</td>
                  <td className="py-3 px-4 text-slate-700">{row.fall[language]}</td>
                  <td className="py-3 px-4 text-slate-700">{row.spring[language]}</td>
                  <td className="py-3 px-4 text-slate-700">{row.summer[language]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-amber-50/70 border-t border-amber-200 text-xs text-amber-950 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            {L(
              '*Classes scheduled on Oct 26, Dec 16 (2026), Jan 7, Mar 8, Mar 15, Mar 22–24, May 1, and Jul 6 (2027) are conducted in asynchronous online format.',
              '*Занятия, запланированные по расписанию на 26 октября 2026 г., 16 декабря 2026 г., 7 января, 8 марта, 15 марта, 22–24 марта, 1 мая и 6 июля 2027 г., проводятся в асинхронном онлайн-формате.',
              '*2026 ж. 26 қазан, 16 желтоқсан және 2027 ж. 7 қаңтар, 8, 15, 22–24 наурыз, 1 мамыр, 6 шілде күндеріне жоспарланған сабақтар асинхронды онлайн форматта өткізіледі.'
            )}
          </span>
        </div>
      </div>
    </div>
  );
};
