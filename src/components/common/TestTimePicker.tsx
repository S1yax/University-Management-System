import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useApp, TimeSimulationMode } from '../../context/AppContext';
import { tr } from '../../utils/i18n';

/**
 * Test time for demos: makes the website (and the server) act as if it is that hour of the lesson.
 * The choice is kept in this browser. Choose it on every device you test with.
 */
export const TestTimePicker: React.FC = () => {
  const { timeSimulationMode, setTimeSimulationMode, demoTime, language } = useApp();
  if (!demoTime) return null;
  const isTest = timeSimulationMode !== 'REAL_TIME';

  const options: { mode: TimeSimulationMode; label: string }[] = [
    { mode: 'REAL_TIME', label: tr(language, 'Real time', 'Реальное время', 'Нақты уақыт') },
    { mode: 'BEFORE_LESSON', label: tr(language, 'Before class 15:15', 'До урока 15:15', 'Сабаққа дейін 15:15') },
    { mode: 'DURING_LESSON_H1', label: tr(language, 'Hour 1 · 16:25', 'Час 1 · 16:25', '1-сағат · 16:25') },
    { mode: 'DURING_LESSON_H2', label: tr(language, 'Hour 2 · 17:25', 'Час 2 · 17:25', '2-сағат · 17:25') },
    { mode: 'DURING_LESSON_H3', label: tr(language, 'Hour 3 · 18:25', 'Час 3 · 18:25', '3-сағат · 18:25') },
    { mode: 'AFTER_LESSON', label: tr(language, 'After class 19:45', 'После урока 19:45', 'Сабақтан кейін 19:45') },
  ];

  const labelText = tr(language, 'Demo time:', 'Тестовое время:', 'Сынақ уақыты:');
  const titleText = tr(
    language,
    'Demo time: test hourly attendance check-in at any time of day',
    'Тестовое время: проверить почасовую отметку в любое время дня',
    'Сынақ уақыты: сағаттық белгілеуді кез келген уақытта тексеру'
  );

  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
        isTest ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}
      title={titleText}
    >
      <FlaskConical className="w-3.5 h-3.5" />
      <span>{labelText}</span>
      <select
        value={timeSimulationMode === 'DURING_LESSON' ? 'DURING_LESSON_H1' : timeSimulationMode}
        onChange={(e) => setTimeSimulationMode(e.target.value as TimeSimulationMode)}
        className="bg-transparent font-bold outline-none cursor-pointer"
        aria-label={labelText}
      >
        {options.map((o) => (
          <option key={o.mode} value={o.mode}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
};
