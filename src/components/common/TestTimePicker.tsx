import React from 'react';
import { FlaskConical } from 'lucide-react';
import { useApp, TimeSimulationMode } from '../../context/AppContext';

const OPTIONS: { mode: TimeSimulationMode; label: Parameters<ReturnType<typeof useApp>['tr']>[0] }[] = [
  { mode: 'REAL_TIME', label: 'Real time' },
  { mode: 'BEFORE_LESSON', label: 'Before class 15:15' },
  { mode: 'DURING_LESSON_H1', label: 'Hour 1 · 16:25' },
  { mode: 'DURING_LESSON_H2', label: 'Hour 2 · 17:25' },
  { mode: 'DURING_LESSON_H3', label: 'Hour 3 · 18:25' },
  { mode: 'AFTER_LESSON', label: 'After class 19:45' },
];

/**
 * Test time for demos: makes the website (and the server) act as if it is that hour of the lesson.
 * The choice is kept in this browser. Choose it on every device you test with.
 */
export const TestTimePicker: React.FC = () => {
  const { tr, timeSimulationMode, setTimeSimulationMode, demoTime } = useApp();
  if (!demoTime) return null;
  const isTest = timeSimulationMode !== 'REAL_TIME';
  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
        isTest ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-slate-50 border-slate-200 text-slate-600'
      }`}
      title={tr("Test time: try hourly check-in at any time of day")}
    >
      <FlaskConical className="w-3.5 h-3.5" />
      <span>{tr("Test time:")}</span>
      <select
        value={timeSimulationMode === 'DURING_LESSON' ? 'DURING_LESSON_H1' : timeSimulationMode}
        onChange={(e) => setTimeSimulationMode(e.target.value as TimeSimulationMode)}
        className="bg-transparent font-bold outline-none cursor-pointer"
        aria-label={tr("Test time")}
      >
        {OPTIONS.map((o) => (
          <option key={o.mode} value={o.mode}>
            {tr(o.label)}
          </option>
        ))}
      </select>
    </label>
  );
};
