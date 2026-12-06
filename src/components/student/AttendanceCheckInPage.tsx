import React, { useState, useEffect } from 'react';
import { selectSession, useApp } from '../../context/AppContext';
import {
  MapPin,
  Compass,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Building,
  User,
  Wifi,
  Navigation,
  Send,
  ShieldAlert,
  LocateFixed,
  Crosshair,
  Lock,
  Calendar,
} from 'lucide-react';
import {
  formatDistance,
  KBTU_HALL_301_COORDS,
  calculateHaversineDistance,
  needsManualReview,
} from '../../utils/geo';
import { CampusMap } from '../common/CampusMap';
import { DataSourceBadge } from '../common/DataSourceBadge';
import { TestTimePicker } from '../common/TestTimePicker';
import { tr } from '../../utils/i18n';

export const AttendanceCheckInPage: React.FC = () => {
  const {
    currentUser,
    classSessions,
    demoTime,
    attendanceRecords,
    checkInGPSAsync,
    requestManualReview,
    getStudentAttendanceRate,
    courses,
    t,
    language,
    checkSessionTime,
  } = useApp();
  const L = (en: string, ru: string, kz: string) => tr(language, en, ru, kz);

  // Active session for BIS201 (Week 8)
  const activeSession = selectSession(classSessions, demoTime);

  // Time Window Check (Monday 16:00 - 19:00 / с 4 до 7 в понедельник)
  const sessionTimeStatus = checkSessionTime(activeSession?.id || '');

  // Check hourly records for this 3-hour session
  const hour1Record = attendanceRecords.find(
    (r) => r.sessionId === activeSession?.id && r.studentId === currentUser?.id && (r.hourSlot || 1) === 1
  );
  const hour2Record = attendanceRecords.find(
    (r) => r.sessionId === activeSession?.id && r.studentId === currentUser?.id && r.hourSlot === 2
  );
  const hour3Record = attendanceRecords.find(
    (r) => r.sessionId === activeSession?.id && r.studentId === currentUser?.id && r.hourSlot === 3
  );

  const activeHourSlot: 1 | 2 | 3 = sessionTimeStatus.currentHourSlot || 1;
  const currentHourRecord = activeHourSlot === 1 ? hour1Record : activeHourSlot === 2 ? hour2Record : hour3Record;
  const existingRecord = currentHourRecord;

  // User's current location state (Real browser device GPS)
  const [studentCoords, setStudentCoords] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
    source: 'REAL_BROWSER' | 'INSIDE' | 'OUTSIDE' | 'DRIFT';
    sourceLabel: string;
  }>({
    lat: KBTU_HALL_301_COORDS.lat,
    lng: KBTU_HALL_301_COORDS.lng,
    accuracy: 15,
    source: 'REAL_BROWSER',
    sourceLabel: 'Device GPS',
  });

  const [mapView, setMapView] = useState<'LEAFLET' | 'ALMATY_SCHEMATIC' | 'RADAR'>('LEAFLET');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsAcquired, setGpsAcquired] = useState(false);
  const [gpsErrorMsg, setGpsErrorMsg] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Result Banner State
  const [checkInResult, setCheckInResult] = useState<{
    type: 'SUCCESS' | 'REJECTED' | 'ALREADY' | 'DRIFT';
    message: string;
    distance?: number;
    timestamp?: string;
  } | null>(null);

  // Manual Review Form State
  const [showManualReviewForm, setShowManualReviewForm] = useState(false);
  const [manualReviewReason, setManualReviewReason] = useState(
    'Present in Hall 301, row 3. Weak GPS signal inside the auditorium.'
  );
  const [reviewSentToast, setReviewSentToast] = useState(false);

  // Real-time calculated Haversine distance from student coordinates to KBTU Hall 301 Centroid
  const currentDistanceM = calculateHaversineDistance(
    studentCoords.lat,
    studentCoords.lng,
    KBTU_HALL_301_COORDS.lat,
    KBTU_HALL_301_COORDS.lng
  );

  const allowedRadiusM = activeSession?.allowedCampusRadiusM || KBTU_HALL_301_COORDS.allowedRadiusM;
  const isWithinRadius = currentDistanceM <= allowedRadiusM;
  const isDriftMode = studentCoords.source === 'DRIFT';
  // Weak GPS near the campus, or a "too perfect" accuracy inside it, goes to manual review
  const isWeakSignal =
    isDriftMode || needsManualReview(currentDistanceM, studentCoords.accuracy, allowedRadiusM);

  // Synchronize existing status if student already has a record for the current active hour
  useEffect(() => {
    if (currentHourRecord) {
      if (currentHourRecord.verificationStatus === 'PRESENT') {
        setCheckInResult({
          type: 'SUCCESS',
          message: L(
            `Attendance for Hour ${activeHourSlot} confirmed! Distance: ${formatDistance(currentHourRecord.distanceToCenterM)}`,
            `Посещаемость за Час ${activeHourSlot} подтверждена! Дистанция: ${formatDistance(currentHourRecord.distanceToCenterM)}`,
            `${activeHourSlot}-сағатқа қатысу расталды! Қашықтық: ${formatDistance(currentHourRecord.distanceToCenterM)}`
          ),
          distance: currentHourRecord.distanceToCenterM,
          timestamp: currentHourRecord.checkInTime,
        });
      } else if (currentHourRecord.verificationStatus === 'REJECTED') {
        setCheckInResult({
          type: 'REJECTED',
          message:
            currentHourRecord.rejectionReason ||
            L(
              `Check-in for Hour ${activeHourSlot} was rejected.`,
              `Отметка за Час ${activeHourSlot} отклонена.`,
              `${activeHourSlot}-сағатқа белгілену қабылданбады.`
            ),
          distance: currentHourRecord.distanceToCenterM,
          timestamp: currentHourRecord.checkInTime,
        });
      } else if (currentHourRecord.verificationStatus === 'MANUAL_REVIEW') {
        setCheckInResult({
          type: 'DRIFT',
          message: L(
            `Weak GPS signal — Hour ${activeHourSlot} request is pending teacher review`,
            `Слабый GPS-сигнал — запрос за Час ${activeHourSlot} на проверке у преподавателя`,
            `Әлсіз GPS сигналы — ${activeHourSlot}-сағат сұранысы оқытушы тексеруінде`
          ),
          distance: currentHourRecord.distanceToCenterM,
          timestamp: currentHourRecord.checkInTime,
        });
      }
    } else {
      setCheckInResult(null);
    }
  }, [currentHourRecord, activeHourSlot]);

  // Request real device GPS from browser
  const handleDetectRealGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsErrorMsg(L('Geolocation is not supported by your device or browser.', 'Геолокация не поддерживается вашим устройством или браузером.', 'Құрылғыңыз немесе браузеріңіз геолокацияны қолдамайды.'));
      return;
    }

    setGpsAcquired(false);
    setIsDetectingGps(true);
    setGpsErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsAcquired(true);
        setIsDetectingGps(false);
        setStudentCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy, // not rounded: 0.4 m must stay "too perfect"
          source: 'REAL_BROWSER',
          sourceLabel: L(
            `Real device GPS (±${Math.round(pos.coords.accuracy)}m)`,
            `Реальный GPS устройства (±${Math.round(pos.coords.accuracy)}м)`,
            `Нақты құрылғы GPS (±${Math.round(pos.coords.accuracy)}м)`
          ),
        });
      },
      (err) => {
        setIsDetectingGps(false);
        let msg = L('Could not retrieve device GPS coordinates.', 'Не удалось получить GPS-координаты устройства.', 'Құрылғының GPS координаттарын алу мүмкін болмады.');
        if (err.code === err.PERMISSION_DENIED) {
          msg = L(
            'Geolocation permission denied. Please enable location access in browser settings.',
            'Доступ к геолокации запрещен. Пожалуйста, разрешите доступ к местоположению в настройках браузера.',
            'Геолокацияға рұқсат берілмеді. Браузер баптауларынан орынды анықтауға рұқсат беріңіз.'
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          msg = L('Location sensor is unavailable on this device.', 'Датчик геолокации недоступен на вашем устройстве.', 'Бұл құрылғыда геолокация сенсоры қолжетімсіз.');
        } else if (err.code === err.TIMEOUT) {
          msg = L('GPS request timed out. Click "Detect my GPS" to retry.', 'Время запроса GPS истекло. Нажмите «Обновить GPS», чтобы повторить.', 'GPS сұрау уақыты аяқталды. Қайталау үшін батырманы басыңыз.');
        }
        setGpsErrorMsg(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Automatically request GPS when student opens the check-in page
  useEffect(() => {
    handleDetectRealGps();
  }, []);

  // Perform GPS Check-in verification
  const handlePerformCheckIn = (forceAttempt: boolean = false) => {
    if (!activeSession || !currentUser) return;
    if (!demoTime && (!gpsAcquired || studentCoords.source !== 'REAL_BROWSER')) {
      setGpsErrorMsg('Detect your current location before submitting a GPS check-in.');
      return;
    }

    // Check time condition
    if (!sessionTimeStatus.active && !forceAttempt) {
      setCheckInResult({
        type: 'REJECTED',
        message: L(
          `Check-in blocked by schedule: class runs Mondays 16:00–19:00. ${sessionTimeStatus.reason || ''}`,
          `Чек-ин заблокирован по времени: занятие проводится по понедельникам с 16:00 до 19:00. ${sessionTimeStatus.reason || ''}`,
          `Уақыт бойынша бұғатталған: сабақ дүйсенбі 16:00–19:00 аралығында өтеді. ${sessionTimeStatus.reason || ''}`
        ),
      });
      return;
    }

    // Check geofence condition
    if (!isWithinRadius && !forceAttempt && !isWeakSignal) {
      setCheckInResult({
        type: 'REJECTED',
        message: L(
          `Distance ${formatDistance(currentDistanceM)} exceeds the allowed campus radius (${allowedRadiusM} m). Check-in blocked.`,
          `Дистанция ${formatDistance(currentDistanceM)} находится вне допустимого радиуса кампуса (${allowedRadiusM} м). Отметка заблокирована.`,
          `${formatDistance(currentDistanceM)} қашықтығы рұқсат етілген радиустан (${allowedRadiusM} м) асып кетті.`
        ),
        distance: currentDistanceM,
      });
      return;
    }

    setIsLocating(true);

    // Saved on the server (PostgreSQL) when it is online, otherwise in this browser
    checkInGPSAsync(
      activeSession.id,
      studentCoords.lat,
      studentCoords.lng,
      isWeakSignal,
      activeHourSlot,
      studentCoords.accuracy
    )
      .then(processCheckInResult)
      .finally(() => setIsLocating(false));
  };

  const processCheckInResult = (result: any) => {
    if (result.status === 'SUCCESS_PRESENT') {
      setCheckInResult({
        type: 'SUCCESS',
        message: result.message,
        distance: result.distanceM,
        timestamp: new Date().toLocaleTimeString(),
      });
    } else if (result.status === 'MANUAL_REVIEW_SUBMITTED') {
      setCheckInResult({
        type: 'DRIFT',
        message: result.message,
        distance: result.distanceM,
        timestamp: new Date().toLocaleTimeString(),
      });
      setShowManualReviewForm(true);
    } else if (result.status === 'ALREADY_CHECKED_IN') {
      setCheckInResult({
        type: 'ALREADY',
        message: result.message,
      });
    } else {
      setCheckInResult({
        type: 'REJECTED',
        message: result.message,
        distance: result.distanceM,
      });
    }
  };

  const handleSendManualReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;
    const result = await requestManualReview(activeSession.id, manualReviewReason);
    if (!result.success) return;
    setReviewSentToast(true);
    setShowManualReviewForm(false);
    setTimeout(() => setReviewSentToast(false), 5000);
  };

  // Student's attendance rate for BIS201
  const bis201Rate = currentUser
    ? getStudentAttendanceRate(currentUser.id, activeSession?.courseCode ?? '')
    : { attended: 0, total: 8, percentage: 0, isAtRisk: false };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Toast Notification */}
      {reviewSentToast && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between shadow-md animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs font-semibold">
              {t('manualReviewSent')} ({L('Recorded in instructor Ainur Issabek\'s log', 'Записано в журнал преподавателя Аинур Исабек', 'Оқытушы Айнұр Исабектің журналына жазылды')})
            </span>
          </div>
          <button
            onClick={() => setReviewSentToast(false)}
            className="text-xs text-emerald-700 font-bold hover:underline cursor-pointer"
          >
            {t('close')}
          </button>
        </div>
      )}

      {/* HERO SECTION: Course & Active Session Header */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#0B3D91] to-[#124cb1] text-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-xs rounded-full text-xs font-semibold">
              <span className={`w-2 h-2 rounded-full ${sessionTimeStatus.active ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>
                {sessionTimeStatus.active
                  ? L(`CLASS IN PROGRESS • WEEK ${activeSession?.sessionNumber}`, `УРОК ИДЕТ • НЕДЕЛЯ ${activeSession?.sessionNumber}`, `САБАҚ ӨТІП ЖАТЫР • ${activeSession?.sessionNumber}-АПТА`)
                  : L(`OUTSIDE CLASS WINDOW • WEEK ${activeSession?.sessionNumber}`, `ВНЕ ВРЕМЕНИ УРОКА • НЕДЕЛЯ ${activeSession?.sessionNumber}`, `САБАҚ УАҚЫТЫНАН ТЫС • ${activeSession?.sessionNumber}-АПТА`)}
              </span>
            </div>
            <div className="text-xs font-medium text-blue-100 flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-blue-200" />
              <span>{L('Monday 16:00 – 19:00', 'Понедельник с 16:00 до 19:00', 'Дүйсенбі 16:00 – 19:00')}</span>
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-3">
            {activeSession?.courseCode} — {courses.find((c) => c.code === activeSession?.courseCode)?.title}
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            {activeSession?.title}
          </p>
          <div className="mt-2">
            <div className="flex flex-wrap items-center gap-2">
              <DataSourceBadge />
              <TestTimePicker />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-blue-200 shrink-0" />
              <span>
                {L('Room', 'Аудитория', 'Аудитория')}: <strong className="text-white">{activeSession?.roomName}</strong> ({L('Tole Bi, 59', 'Толе би, 59', 'Төле би, 59')})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-blue-200 shrink-0" />
              <span>
                {L('Instructor', 'Преподаватель', 'Оқытушы')}: <strong className="text-white">{activeSession?.instructorName}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-200 shrink-0" />
              <span>
                {L('Allowed radius', 'Радиус допуска', 'Рұқсат радиусы')}: <strong className="text-white">{allowedRadiusM} {L('meters', 'метров', 'метр')}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* LESSON TIME STATUS NOTIFICATION */}
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
              sessionTimeStatus.active
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Clock className={`w-4 h-4 shrink-0 ${sessionTimeStatus.active ? 'text-emerald-700' : 'text-amber-700'}`} />
              <div>
                <span className="font-bold">
                  {sessionTimeStatus.active
                    ? L(
                        `Class window is active (${sessionTimeStatus.scheduledDay} ${sessionTimeStatus.scheduledTime}):`,
                        `Окно урока активно (${sessionTimeStatus.scheduledDay} ${sessionTimeStatus.scheduledTime}):`,
                        `Сабақ терезесі белсенді (${sessionTimeStatus.scheduledDay} ${sessionTimeStatus.scheduledTime}):`
                      )
                    : L('Class window is closed by schedule:', 'Окно урока закрыто по времени:', 'Сабақ уақыты бойынша жабық:')}
                </span>{' '}
                <span>
                  {sessionTimeStatus.active
                    ? L(
                        `Current time: ${sessionTimeStatus.currentTime}. Active Hour ${activeHourSlot} (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'}).`,
                        `Текущее время: ${sessionTimeStatus.currentTime}. Активен Час ${activeHourSlot} (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'}).`,
                        `Ағымдағы уақыт: ${sessionTimeStatus.currentTime}. Белсенді ${activeHourSlot}-сағат (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'}).`
                      )
                    : sessionTimeStatus.reason}
                </span>
              </div>
            </div>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                sessionTimeStatus.active
                  ? 'bg-emerald-200 text-emerald-900'
                  : 'bg-amber-200 text-amber-900'
              }`}
            >
              {sessionTimeStatus.active ? L(`Hour ${activeHourSlot} of 3`, `Час ${activeHourSlot} из 3`, `${activeHourSlot} / 3 сағат`) : L('Out of slot', 'Вне слота', 'Уақыттан тыс')}
            </span>
          </div>

          {/* 3-HOUR LESSON ATTENDANCE PROGRESS TRACKER */}
          <div className="bg-[#F5F8FD] rounded-xl border border-[#D6E2F5] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E2F5] pb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0B3D91]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#0F1F3D]">
                  {L(
                    `Hourly check-in: 3-hour class (${sessionTimeStatus.scheduledDay} 16:00 – 19:00)`,
                    `Почасовая отметка: 3-часовой урок (${sessionTimeStatus.scheduledDay} 16:00 – 19:00)`,
                    `Сағаттық белгілеу: 3 сағаттық сабақ (${sessionTimeStatus.scheduledDay} 16:00 – 19:00)`
                  )}
                </h3>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#0B3D91]">
                {L(
                  `Session total: ${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length} of 3 check-ins`,
                  `Итого за пару: ${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length} из 3 отметок`,
                  `Сабақ қорытындысы: ${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length} / 3 белгі`
                )}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              {L(
                'Under KBTU policy, attendance is recorded for each hour of a 3-hour session (3 check-ins total):',
                'По правилам КБТУ отметка считается за каждый час 3-часового занятия. Всего необходимо отметиться 3 раза:',
                'ҚБТУ ережесі бойынша 3 сағаттық сабақтың әр сағаты бөлек белгіленеді (барлығы 3 рет):'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Hour 1 (16:00 - 17:00) */}
              <div
                className={`p-3 rounded-xl border transition-all ${
                  hour1Record?.verificationStatus === 'PRESENT'
                    ? 'bg-emerald-50 border-emerald-300'
                    : hour1Record?.verificationStatus === 'REJECTED'
                    ? 'bg-red-50 border-red-300'
                    : activeHourSlot === 1 && sessionTimeStatus.active
                    ? 'bg-white border-[#0B3D91] ring-2 ring-[#0B3D91]/20 shadow-xs'
                    : 'bg-white/80 border-[#D6E2F5]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F1F3D]">{L('Hour 1 (16:00 – 17:00)', 'Час 1 (16:00 – 17:00)', '1-сағат (16:00 – 17:00)')}</span>
                  {activeHourSlot === 1 && sessionTimeStatus.active && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-[#0B3D91] animate-pulse">
                      {L('Active now', 'Идет сейчас', 'Қазір белсенді')}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs">
                  {hour1Record?.verificationStatus === 'PRESENT' ? (
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{L('Checked in', 'Отмечен', 'Белгіленді')} ({hour1Record.checkInTime.split(' ')[1] || '16:04'})</span>
                    </div>
                  ) : hour1Record?.verificationStatus === 'REJECTED' ? (
                    <div className="flex items-center gap-1.5 text-red-800 font-bold">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{L('Rejected', 'Отклонен', 'Қабылданбады')} ({formatDistance(hour1Record.distanceToCenterM)})</span>
                    </div>
                  ) : activeHourSlot === 1 && sessionTimeStatus.active ? (
                    <span className="text-[#0B3D91] font-semibold">⏳ {L('Check-in required', 'Требуется чек-ин', 'Белгілену қажет')}</span>
                  ) : (
                    <span className="text-slate-400">⚪ {L('Not checked in', 'Не отмечен', 'Белгіленбеген')}</span>
                  )}
                </div>
              </div>

              {/* Hour 2 (17:00 - 18:00) */}
              <div
                className={`p-3 rounded-xl border transition-all ${
                  hour2Record?.verificationStatus === 'PRESENT'
                    ? 'bg-emerald-50 border-emerald-300'
                    : hour2Record?.verificationStatus === 'REJECTED'
                    ? 'bg-red-50 border-red-300'
                    : activeHourSlot === 2 && sessionTimeStatus.active
                    ? 'bg-white border-[#0B3D91] ring-2 ring-[#0B3D91]/20 shadow-xs'
                    : 'bg-white/80 border-[#D6E2F5]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F1F3D]">{L('Hour 2 (17:00 – 18:00)', 'Час 2 (17:00 – 18:00)', '2-сағат (17:00 – 18:00)')}</span>
                  {activeHourSlot === 2 && sessionTimeStatus.active && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-[#0B3D91] animate-pulse">
                      {L('Active now', 'Идет сейчас', 'Қазір белсенді')}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs">
                  {hour2Record?.verificationStatus === 'PRESENT' ? (
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{L('Checked in', 'Отмечен', 'Белгіленді')} ({hour2Record.checkInTime.split(' ')[1] || '17:02'})</span>
                    </div>
                  ) : hour2Record?.verificationStatus === 'REJECTED' ? (
                    <div className="flex items-center gap-1.5 text-red-800 font-bold">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{L('Rejected', 'Отклонен', 'Қабылданбады')} ({formatDistance(hour2Record.distanceToCenterM)})</span>
                    </div>
                  ) : activeHourSlot === 2 && sessionTimeStatus.active ? (
                    <span className="text-[#0B3D91] font-semibold">⏳ {L('Check-in required', 'Требуется чек-ин', 'Белгілену қажет')}</span>
                  ) : (
                    <span className="text-slate-400">⚪ {L('Waiting (from 17:00)', 'Ожидание (с 17:00)', 'Күтуде (17:00-ден)')}</span>
                  )}
                </div>
              </div>

              {/* Hour 3 (18:00 - 19:00) */}
              <div
                className={`p-3 rounded-xl border transition-all ${
                  hour3Record?.verificationStatus === 'PRESENT'
                    ? 'bg-emerald-50 border-emerald-300'
                    : hour3Record?.verificationStatus === 'REJECTED'
                    ? 'bg-red-50 border-red-300'
                    : activeHourSlot === 3 && sessionTimeStatus.active
                    ? 'bg-white border-[#0B3D91] ring-2 ring-[#0B3D91]/20 shadow-xs'
                    : 'bg-white/80 border-[#D6E2F5]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F1F3D]">{L('Hour 3 (18:00 – 19:00)', 'Час 3 (18:00 – 19:00)', '3-сағат (18:00 – 19:00)')}</span>
                  {activeHourSlot === 3 && sessionTimeStatus.active && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-[#0B3D91] animate-pulse">
                      {L('Active now', 'Идет сейчас', 'Қазір белсенді')}
                    </span>
                  )}
                </div>
                <div className="mt-2 text-xs">
                  {hour3Record?.verificationStatus === 'PRESENT' ? (
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{L('Checked in', 'Отмечен', 'Белгіленді')} ({hour3Record.checkInTime.split(' ')[1] || '18:03'})</span>
                    </div>
                  ) : hour3Record?.verificationStatus === 'REJECTED' ? (
                    <div className="flex items-center gap-1.5 text-red-800 font-bold">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{L('Rejected', 'Отклонен', 'Қабылданбады')} ({formatDistance(hour3Record.distanceToCenterM)})</span>
                    </div>
                  ) : activeHourSlot === 3 && sessionTimeStatus.active ? (
                    <span className="text-[#0B3D91] font-semibold">⏳ {L('Check-in required', 'Требуется чек-ин', 'Белгілену қажет')}</span>
                  ) : (
                    <span className="text-slate-400">⚪ {L('Waiting (from 18:00)', 'Ожидание (с 18:00)', 'Күтуде (18:00-ден)')}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* GEOLOCATION COMPARISON & GEOFENCE VALIDATOR PANEL */}
          <div className="bg-[#F5F8FD] rounded-xl border border-[#D6E2F5] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D6E2F5] pb-3">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#0B3D91]" />
                <h3 className="text-xs sm:text-sm font-bold text-[#0F1F3D]">
                  {L('Geolocation Comparison & KBTU Geofence Check (150 m)', 'Сравнение геолокации и проверка геозоны КБТУ (150 м)', 'Геолокацияны салыстыру және ҚБТУ геоаймағын тексеру (150 м)')}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleDetectRealGps}
                disabled={isDetectingGps}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B3D91] hover:bg-[#0A3278] text-white text-xs font-semibold rounded-lg shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isDetectingGps ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>{L('Detecting coordinates...', 'Определение координат...', 'Координаттарды анықтау...')}</span>
                  </>
                ) : (
                  <>
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>{L('Detect my real GPS', 'Определить мой реальный GPS', 'Нақты GPS анықтау')}</span>
                  </>
                )}
              </button>
            </div>

            {gpsErrorMsg && (
              <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{gpsErrorMsg}</span>
              </div>
            )}

            {/* Side-by-Side Coordinates Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Target: KBTU Centroid */}
              <div className="bg-white p-3.5 rounded-lg border border-[#D6E2F5] space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-bold text-[#0B3D91]">
                  <span className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-[#0B3D91]" />
                    <span>{L('KBTU Centroid (Hall 301)', 'Центроид КБТУ (Hall 301)', 'ҚБТУ центроиді (Hall 301)')}</span>
                  </span>
                  <span className="text-[10px] bg-[#E8F0FE] text-[#0B3D91] px-2 py-0.5 rounded-full font-semibold">
                    {L('Main Building', 'Главный корпус', 'Бас ғимарат')}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  {L('59 Tole Bi St (Astana Square, Almaty)', 'ул. Толе би, 59 (площадь Астана, Алматы)', 'Төле би к-сі, 59 (Астана алаңы, Алматы)')}
                </div>
                <div className="font-mono text-xs font-semibold text-[#0F1F3D] pt-1">
                  {L('Latitude', 'Широта', 'Ендік')}: <span className="text-[#0B3D91]">{KBTU_HALL_301_COORDS.lat.toFixed(6)}°</span>
                  <br />
                  {L('Longitude', 'Долгота', 'Бойлық')}: <span className="text-[#0B3D91]">{KBTU_HALL_301_COORDS.lng.toFixed(6)}°</span>
                </div>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex justify-between">
                  <span>{L('Allowed radius:', 'Допустимый радиус:', 'Рұқсат етілген радиус:')}</span>
                  <strong className="text-[#0B3D91]">150 {L('meters', 'метров', 'метр')}</strong>
                </div>
              </div>

              {/* Current: Student Geolocation */}
              <div className="bg-white p-3.5 rounded-lg border border-[#D6E2F5] space-y-1.5 shadow-2xs">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F1F3D]">
                  <span className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-[#0B3D91]" />
                    <span>{L('Your current location', 'Ваша текущая локация', 'Сіздің ағымдағы орныңыз')}</span>
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                    studentCoords.source === 'REAL_BROWSER'
                      ? 'bg-emerald-100 text-emerald-800'
                      : studentCoords.source === 'OUTSIDE'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {studentCoords.sourceLabel}
                  </span>
                </div>
                <div className="text-xs text-slate-600">
                  {studentCoords.source === 'REAL_BROWSER'
                    ? L('Read from device GPS sensor', 'Считано с датчика GPS устройства', 'Құрылғының GPS сенсорынан оқылды')
                    : L('Detected by browser', 'Определено браузером', 'Браузер арқылы анықталды')}
                </div>
                <div className="font-mono text-xs font-semibold text-[#0F1F3D] pt-1">
                  {L('Latitude', 'Широта', 'Ендік')}: <span className="text-slate-800">{studentCoords.lat.toFixed(6)}°</span>
                  <br />
                  {L('Longitude', 'Долгота', 'Бойлық')}: <span className="text-slate-800">{studentCoords.lng.toFixed(6)}°</span>
                </div>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex justify-between">
                  <span>{L('Signal accuracy:', 'Погрешность сигнала:', 'Сигнал дәлдігі:')}</span>
                  <strong>±{Math.round((studentCoords.accuracy ?? 5) * 10) / 10} m</strong>
                </div>
              </div>
            </div>

            {/* Calculated Distance & Verification Outcome Card */}
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isWithinRadius
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50/80 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isWithinRadius
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-rose-600 text-white shadow-xs'
                  }`}
                >
                  {isWithinRadius ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <ShieldAlert className="w-5 h-5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase tracking-wider font-extrabold">
                      {isWithinRadius
                        ? L('INSIDE KBTU ZONE • CHECK-IN ALLOWED', 'ВНУТРИ ЗОНЫ КБТУ • ДОПУСК РАЗРЕШЕН', 'ҚБТУ АЙМАҒЫНДА • РҰҚСАТ ЕТІЛГЕН')
                        : L('OUTSIDE KBTU ZONE • CHECK-IN BLOCKED', 'ВНЕ ЗОНЫ КБТУ • ЧЕК-ИН ЗАБЛОКИРОВАН', 'ҚБТУ АЙМАҒЫНАН ТЫС • БҰҒАТТАЛҒАН')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isWithinRadius
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-rose-200 text-rose-900'
                      }`}
                    >
                      {L('Limit: 150 m', 'Лимит: 150 м', 'Шек: 150 м')}
                    </span>
                  </div>

                  <p className="text-xs mt-1 leading-relaxed">
                    {isWithinRadius ? (
                      <>
                        {L('Your distance to Hall 301 is', 'Ваше расстояние до Hall 301 составляет', 'Hall 301 аудиториясына дейінгі қашықтық')}{' '}
                        <strong className="text-emerald-800">{formatDistance(currentDistanceM)}</strong>
                        {L(', which is within the allowed 150 m radius. You can confirm your attendance.', ', что не превышает допустимый радиус 150 м. Вы можете подтвердить свое присутствие на занятии.', ', бұл 150 м рұқсат радиусынан аспайды. Қатысуды растай аласыз.')}
                      </>
                    ) : (
                      <>
                        {L('You are located', 'Вы находитесь на расстоянии', 'Сіз')}{' '}
                        <strong className="text-rose-800">{formatDistance(currentDistanceM)}</strong>{' '}
                        {L('from the classroom (exceeds 150 m). The system blocks remote off-campus check-ins.', 'от аудитории (превышает 150 м). Система предотвращает фиктивную отметку посещаемости вне территории университета.', 'қашықтықта орналасқансыз (150 м-ден артық). Жүйе кампустан тыс белгіленуді бұғаттайды.')}
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Big Distance Metric Tag */}
              <div className="sm:text-right shrink-0">
                <div className="text-[10px] uppercase font-bold text-slate-500">{L('Distance to KBTU', 'Дистанция до КБТУ', 'ҚБТУ-ға дейін')}</div>
                <div
                  className={`text-2xl font-black ${
                    isWithinRadius ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {formatDistance(currentDistanceM)}
                </div>
              </div>
            </div>
          </div>

          {/* MAIN CHECK-IN ACTION BUTTON & STATUS */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 pt-2">
            {!sessionTimeStatus.active ? (
              // Case A: OUTSIDE SCHEDULED LESSON TIME -> STRICTLY BLOCKED BY TIME!
              <div className="w-full max-w-lg space-y-2">
                <button
                  type="button"
                  disabled={true}
                  className="w-full h-14 rounded-2xl bg-slate-200 border-2 border-amber-400 text-amber-900 font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-not-allowed shadow-inner"
                  title={L('Check-in unavailable: class runs Mondays 16:00–19:00', 'Отметка невозможна: урок проводится только по понедельникам с 16:00 до 19:00', 'Белгілеу мүмкін емес: сабақ тек дүйсенбі 16:00–19:00 аралығында өтеді')}
                >
                  <Clock className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>{L('Check-in locked by schedule (Class: Mon 16:00–19:00)', 'Чек-ин заблокирован по времени (Урок: Пн 16:00–19:00)', 'Уақыт бойынша бұғатталған (Сабақ: Дс 16:00–19:00)')}</span>
                </button>
                <p className="text-[11px] text-amber-800 font-semibold text-center">
                  {sessionTimeStatus.reason}
                </p>
              </div>
            ) : !isWithinRadius ? (
              // Case B: INSIDE LESSON TIME, BUT OUTSIDE CAMPUS RADIUS (>150m) -> STRICTLY BLOCKED BY GPS!
              <div className="w-full max-w-lg space-y-2">
                <button
                  type="button"
                  disabled={true}
                  className="w-full h-14 rounded-2xl bg-slate-200 border-2 border-rose-400 text-rose-800 font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 cursor-not-allowed shadow-inner"
                  title={L('Check-in unavailable: outside KBTU 150 m radius', 'Отметка невозможна: вы находитесь за пределами радиуса 150 м от КБТУ', 'Белгілеу мүмкін емес: ҚБТУ 150 м радиусынан тыс')}
                >
                  <Lock className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{L(`Check-in blocked (Outside 150m: ${formatDistance(currentDistanceM)})`, `Чек-ин заблокирован (Вне зоны 150м: ${formatDistance(currentDistanceM)})`, `Бұғатталған (150м-ден тыс: ${formatDistance(currentDistanceM)})`)}</span>
                </button>
                <p className="text-[11px] text-rose-700 font-semibold text-center">
                  {L('Attendance is not accepted outside KBTU campus perimeter (150 m radius)', 'Посещаемость не принимается вне территории кампуса КБТУ (радиус 150 м)', 'ҚБТУ кампусынан тыс жерде қатысу қабылданбайды (150 м радиус)')}
                </p>
              </div>
            ) : existingRecord?.verificationStatus === 'PRESENT' ? (
              // Case C: ALREADY CHECKED IN SUCCESSFULLY FOR THIS HOUR
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-full sm:w-[420px] h-14 rounded-2xl bg-emerald-600 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md shadow-emerald-700/20 px-4">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span>{L(`Hour ${activeHourSlot} confirmed (${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length}/3)`, `Час ${activeHourSlot} подтвержден (${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length}/3 отметок)`, `${activeHourSlot}-сағат расталды (${[hour1Record, hour2Record, hour3Record].filter(r => r?.verificationStatus === 'PRESENT').length}/3)`)}</span>
                </div>
                <p className="text-[11px] text-emerald-800 font-medium">
                  {activeHourSlot < 3
                    ? L(`Next check-in opens in Hour ${activeHourSlot + 1} (${activeHourSlot === 1 ? 'from 17:00' : 'from 18:00'})`, `Следующая отметка откроется в Час ${activeHourSlot + 1} (${activeHourSlot === 1 ? 'с 17:00' : 'с 18:00'})`, `Келесі белгілеу ${activeHourSlot + 1}-сағатта ашылады (${activeHourSlot === 1 ? '17:00-ден' : '18:00-ден'})`)
                    : L('All 3 hours of this class session have been confirmed!', 'Все 3 часа 3-часового занятия успешно подтверждены!', '3 сағаттық сабақтың барлық сағаты расталды!')}
                </p>
              </div>
            ) : (
              // Case D: DURING LESSON TIME AND WITHIN CAMPUS RADIUS -> ALLOWED TO CHECK-IN FOR THIS HOUR!
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePerformCheckIn(false)}
                  disabled={isLocating}
                  className="w-full sm:w-[420px] h-14 rounded-2xl bg-[#0B3D91] hover:bg-[#0A3278] active:bg-[#072458] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-3 transition-all shadow-md shadow-blue-900/20 active:scale-[0.98] disabled:opacity-60 cursor-pointer px-4"
                >
                  {isLocating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{L('Verifying coordinates & recording...', 'Проверка координат и регистрация...', 'Координаттарды тексеру және тіркеу...')}</span>
                    </>
                  ) : (
                    <>
                      <Navigation className="w-5 h-5 animate-bounce" />
                      <span>
                        {L(
                          `Check in for Hour ${activeHourSlot} (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'})`,
                          `Отметиться за Час ${activeHourSlot} (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'})`,
                          `${activeHourSlot}-сағатқа белгілену (${activeHourSlot === 1 ? '16:00–17:00' : activeHourSlot === 2 ? '17:00–18:00' : '18:00–19:00'})`
                        )}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            <p className="text-xs text-slate-500 max-w-md">
              {L(
                `The algorithm calculates great-circle distance via the Haversine formula to Hall 301 centroid (${KBTU_HALL_301_COORDS.lat}, ${KBTU_HALL_301_COORDS.lng}).`,
                `Алгоритм вычисляет ортодромическое расстояние по формуле Хаверсина относительно центроида Hall 301 (${KBTU_HALL_301_COORDS.lat}, ${KBTU_HALL_301_COORDS.lng}).`,
                `Алгоритм Hall 301 центроидіне дейінгі қашықтықты Хаверсин формуласымен есептейді (${KBTU_HALL_301_COORDS.lat}, ${KBTU_HALL_301_COORDS.lng}).`
              )}
            </p>
          </div>

          {/* Result Banner (PRESENT / REJECTED / DRIFT) */}
          {checkInResult && (
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn ${
                checkInResult.type === 'SUCCESS'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : checkInResult.type === 'DRIFT'
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : checkInResult.type === 'ALREADY'
                  ? 'bg-blue-50 border-blue-200 text-[#0B3D91]'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-start gap-3">
                {checkInResult.type === 'SUCCESS' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : checkInResult.type === 'DRIFT' ? (
                  <Wifi className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                ) : checkInResult.type === 'ALREADY' ? (
                  <CheckCircle2 className="w-6 h-6 text-[#0B3D91] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                )}

                <div>
                  <div className="font-bold text-sm">
                    {checkInResult.type === 'SUCCESS' && L('STATUS: PRESENT', 'СТАТУС: ПРИСУТСТВУЕТ (PRESENT)', 'МӘРТЕБЕСІ: ҚАТЫСТЫ (PRESENT)')}
                    {checkInResult.type === 'REJECTED' && L('STATUS: REJECTED', 'СТАТУС: ОТКЛОНЕНО (REJECTED)', 'МӘРТЕБЕСІ: ҚАБЫЛДАНБАДЫ (REJECTED)')}
                    {checkInResult.type === 'DRIFT' && L('STATUS: WEAK GPS SIGNAL (DRIFT)', 'СТАТУС: СЛАБЫЙ GPS-СИГНАЛ (DRIFT)', 'МӘРТЕБЕСІ: ӘЛСІЗ GPS СИГНАЛЫ (DRIFT)')}
                    {checkInResult.type === 'ALREADY' && L('STATUS: ALREADY CHECKED IN', 'СТАТУС: УЖЕ ОТМЕЧЕН', 'МӘРТЕБЕСІ: БЕЛГІЛЕНІП ҚОЙҒАН')}
                  </div>
                  <p className="text-xs mt-0.5 leading-relaxed">{checkInResult.message}</p>
                  {checkInResult.distance !== undefined && (
                    <div className="text-[11px] font-medium mt-1 text-slate-600">
                      {L('Recorded distance:', 'Зафиксированное расстояние:', 'Тіркелген қашықтық:')} <strong>{formatDistance(checkInResult.distance)}</strong> • {L('Campus radius: 150 m', 'Радиус кампуса: 150 м', 'Кампус радиусы: 150 м')}
                    </div>
                  )}
                  {checkInResult.timestamp && (
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {L('Recorded at:', 'Время регистрации:', 'Тіркелген уақыты:')} {checkInResult.timestamp}
                    </div>
                  )}
                </div>
              </div>

              {/* Drift manual review request action */}
              {checkInResult.type === 'DRIFT' && (
                <button
                  type="button"
                  onClick={() => setShowManualReviewForm(true)}
                  className="shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs cursor-pointer"
                >
                  {t('manualReviewBtn')}
                </button>
              )}
            </div>
          )}

          {/* Drift Manual Review Modal / Form */}
          {showManualReviewForm && (
            <div className="p-4 bg-[#F5F8FD] border border-[#D6E2F5] rounded-xl space-y-3 animate-fadeIn">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B3D91]">
                <ShieldAlert className="w-4 h-4 text-[#0B3D91]" />
                <span>{L('Manual Attendance Confirmation Request', 'Запрос на ручное подтверждение посещаемости', 'Қатысуды қолмен растау сұранысы')}</span>
              </div>
              <p className="text-xs text-slate-600">
                {L(
                  'Weak GPS signal due to thick building walls. If you are present in Hall 301, send a note to instructor Ainur Issabek:',
                  'Слабый GPS-сигнал из-за толстых стен главного корпуса. Если вы действительно находитесь в аудитории Hall 301, отправьте пояснение преподавателю Аинур Исабек:',
                  'Ғимарат қабырғаларына байланысты GPS сигналы әлсіз. Егер Hall 301 аудиториясында болсаңыз, оқытушыға түсініктеме жіберіңіз:'
                )}
              </p>
              <form onSubmit={handleSendManualReview} className="space-y-3">
                <textarea
                  rows={2}
                  value={manualReviewReason}
                  onChange={(e) => setManualReviewReason(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#D6E2F5] rounded-lg text-xs text-[#0F1F3D] focus:outline-none focus:ring-2 focus:ring-[#0B3D91]"
                  placeholder={L('Describe your seat in Hall 301...', 'Опишите ваше место в аудитории Hall 301...', 'Hall 301 аудиториясындағы орныңызды жазыңыз...')}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowManualReviewForm(false)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold bg-[#0B3D91] hover:bg-[#0A3278] text-white rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{L('Send to instructor', 'Отправить преподавателю', 'Оқытушыға жіберу')}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Interactive Geofence Map / Radar Visualizer */}
          <div className="p-4 bg-[#F5F8FD] border border-[#D6E2F5] rounded-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#0B3D91]" />
                <span className="text-xs font-bold text-[#0F1F3D]">
                  {L('Interactive KBTU Geofence Map (59 Tole Bi)', 'Интерактивная карта геозоны КБТУ (Толе би 59)', 'ҚБТУ интерактивті геоаймақ картасы (Төле би 59)')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="bg-white border border-[#D6E2F5] p-0.5 rounded-lg flex items-center text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setMapView('LEAFLET')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapView === 'LEAFLET' ? 'bg-[#0B3D91] text-white' : 'text-slate-600 hover:text-[#0B3D91]'
                    }`}
                  >
                    {L('Almaty Map (OSM)', 'Карта Алматы (OSM)', 'Алматы картасы (OSM)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapView('ALMATY_SCHEMATIC')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapView === 'ALMATY_SCHEMATIC' ? 'bg-[#0B3D91] text-white' : 'text-slate-600 hover:text-[#0B3D91]'
                    }`}
                  >
                    {L('Campus Layout', 'Схема кампуса', 'Кампус сызбасы')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapView('RADAR')}
                    className={`px-2 py-0.5 rounded cursor-pointer ${
                      mapView === 'RADAR' ? 'bg-[#0B3D91] text-white' : 'text-slate-600 hover:text-[#0B3D91]'
                    }`}
                  >
                    {L('Radar', 'Радар', 'Радар')}
                  </button>
                </div>
                <span className="text-[10px] font-bold text-[#0B3D91] bg-[#E8F0FE] px-2 py-0.5 rounded-full border border-[#D6E2F5]">
                  {L('Radius: 150m', 'Радиус: 150м', 'Радиус: 150м')}
                </span>
              </div>
            </div>

            {/* Map, Campus Layout, or Radar View */}
            {mapView === 'LEAFLET' ? (
              <CampusMap
                studentLat={studentCoords.lat}
                studentLng={studentCoords.lng}
                status={isDriftMode ? 'DRIFT' : isWithinRadius ? 'INSIDE' : 'OUTSIDE'}
                accuracyM={studentCoords.accuracy}
                sourceLabel={studentCoords.sourceLabel}
              />
            ) : mapView === 'ALMATY_SCHEMATIC' ? (
              <div className="relative w-full h-72 bg-[#F0F5FD] rounded-xl border border-[#D6E2F5] overflow-hidden p-4 select-none flex flex-col justify-between">
                {/* Streets Header */}
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 border-b border-[#D6E2F5] pb-1">
                  <span>← {L('Panfilov St (pedestrian)', 'ул. Панфилова (пешеходная)', 'Панфилов к-сі (жаяу)')}</span>
                  <span className="font-bold text-[#0B3D91]">{L('TOLE BI ST (Astana Square)', 'УЛИЦА ТОЛЕ БИ (пл. Астана)', 'ТӨЛЕ БИ КӨШЕСІ (Астана алаңы)')}</span>
                  <span>{L('Abylai Khan Ave →', 'просп. Абылай хана →', 'Абылай хан даңғ. →')}</span>
                </div>

                {/* Central Campus Building Schema */}
                <div className="relative flex-1 flex items-center justify-center my-2">
                  {/* 150m Campus Geofence Boundary */}
                  <div className="absolute w-56 h-56 rounded-full border-2 border-dashed border-[#0B3D91]/60 bg-[#E8F0FE]/40 flex items-center justify-center">
                    <span className="text-[9px] font-extrabold text-[#0B3D91] absolute top-1 uppercase tracking-wider">
                      {L('150 m Geofence Perimeter', 'Периметр геозоны 150 м', '150 м геоаймақ периметрі')}
                    </span>
                  </div>

                  {/* KBTU Main Historic Building Block */}
                  <div className="relative z-10 w-48 h-28 bg-white border-2 border-[#0B3D91] rounded-xl shadow-md p-2 flex flex-col justify-between">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                      <span className="text-[9px] font-extrabold text-[#0B3D91] uppercase">{L('KBTU Main Building', 'Главное здание КБТУ', 'ҚБТУ Бас ғимараты')}</span>
                      <span className="text-[8px] bg-blue-100 text-[#0B3D91] px-1 rounded font-bold">{L('59 TOLE BI', 'ТОЛЕ БИ 59', 'ТӨЛЕ БИ 59')}</span>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 my-auto">
                      <div className="p-1.5 bg-[#0B3D91] text-white rounded-lg flex items-center gap-1 text-[10px] font-bold shadow-xs">
                        <Building className="w-3.5 h-3.5" />
                        <span>{L('Hall 301 (Centroid)', 'Hall 301 (Центроид)', 'Hall 301 (Центроид)')}</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-[8px] text-slate-400">
                      <span>{L('West Wing', 'Западное крыло', 'Батыс қанаты')}</span>
                      <span>{L('East Wing', 'Восточное крыло', 'Шығыс қанаты')}</span>
                    </div>
                  </div>

                  {/* Student Position Indicator in Schema */}
                  <div
                    className={`absolute z-20 transition-all duration-700 flex flex-col items-center ${
                      isWithinRadius
                        ? 'translate-x-3 -translate-y-2'
                        : studentCoords.source === 'OUTSIDE'
                        ? 'translate-x-36 -translate-y-24'
                        : 'translate-x-20 translate-y-16'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shadow-lg ring-2 ${
                        isWithinRadius
                          ? 'bg-emerald-500 ring-emerald-200 text-white'
                          : isDriftMode
                          ? 'bg-amber-500 ring-amber-200 text-white animate-pulse'
                          : 'bg-red-500 ring-red-200 text-white'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                    </div>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs mt-0.5 whitespace-nowrap ${
                        isWithinRadius
                          ? 'bg-emerald-600 text-white'
                          : isDriftMode
                          ? 'bg-amber-600 text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {isWithinRadius
                        ? L(`Inside zone (~${formatDistance(currentDistanceM)})`, `Внутри зоны (~${formatDistance(currentDistanceM)})`, `Аймақ ішінде (~${formatDistance(currentDistanceM)})`)
                        : L(`Outside campus (~${formatDistance(currentDistanceM)})`, `Вне кампуса (~${formatDistance(currentDistanceM)})`, `Кампустан тыс (~${formatDistance(currentDistanceM)})`)}
                    </span>
                  </div>
                </div>

                {/* Footer streets */}
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 border-t border-[#D6E2F5] pt-1">
                  <span>{L('Kazakh-British Technical University', 'Казахстанско-Британский технический университет', 'Қазақстан-Британ техникалық университеті')}</span>
                  <span>{L('Centroid', 'Центроид', 'Центроид')}: 43.255320, 76.943094</span>
                  <span>{L('Bogenbay Batyr St ↓', 'ул. Богенбай батыра ↓', 'Бөгенбай батыр к-сі ↓')}</span>
                </div>
              </div>
            ) : (
              <div className="relative w-full h-48 bg-gradient-to-b from-blue-900/5 to-blue-900/10 rounded-xl border border-[#D6E2F5] overflow-hidden flex items-center justify-center select-none">
                {/* Outer 150m boundary circle */}
                <div className="absolute w-40 h-40 rounded-full border-2 border-dashed border-[#0B3D91]/60 flex items-center justify-center bg-[#E8F0FE]/30 animate-pulse">
                  <span className="text-[9px] font-extrabold text-[#0B3D91] uppercase tracking-wider absolute -top-4">
                    {L('150 m Geofence Boundary', 'Граница геозоны 150 м', '150 м геоаймақ шекарасы')}
                  </span>
                </div>

                {/* Inner 75m circle */}
                <div className="absolute w-20 h-20 rounded-full border border-[#0B3D91]/30 flex items-center justify-center" />

                {/* Centroid: Hall 301 */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-[#0B3D91] text-white flex items-center justify-center shadow-md">
                    <Building className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] font-extrabold text-[#0B3D91] mt-1 bg-white/90 px-1.5 py-0.2 rounded border border-[#D6E2F5]">
                    Hall 301
                  </span>
                </div>

                {/* Simulated Student Pin Position */}
                <div
                  className={`absolute transition-all duration-700 flex flex-col items-center z-20 ${
                    isWithinRadius
                      ? 'translate-x-3 -translate-y-2'
                      : 'translate-x-32 -translate-y-16'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shadow-lg ring-2 ${
                      isWithinRadius
                        ? 'bg-emerald-500 ring-emerald-200 text-white'
                        : 'bg-red-500 ring-red-200 text-white'
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                  </div>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs mt-0.5 whitespace-nowrap ${
                      isWithinRadius ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                    }`}
                  >
                    {formatDistance(currentDistanceM)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ATTENDANCE HISTORY TABLE WITH PROGRESS & AT-RISK CHIP */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-sm p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-[#0F1F3D]">
              {L('Attendance History', 'История посещаемости', 'Қатысу тарихы')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {L(
                `Current rate: ${bis201Rate.attended} of ${bis201Rate.total} sessions (${bis201Rate.percentage}%)`,
                `Текущий показатель: ${bis201Rate.attended} из ${bis201Rate.total} занятий (${bis201Rate.percentage}%)`,
                `Ағымдағы көрсеткіш: ${bis201Rate.attended} / ${bis201Rate.total} сабақ (${bis201Rate.percentage}%)`
              )}
            </p>
          </div>

          {/* At-Risk Warning Chip if attendance < 80% */}
          {bis201Rate.isAtRisk ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-bold animate-pulse">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{t('atRiskWarning')} (&lt;80%)</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{L('Exam eligibility confirmed', 'Допуск к экзамену подтвержден', 'Емтиханға жіберу расталды')}</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
            <div
              className={`h-full transition-all duration-500 ${
                bis201Rate.percentage >= 80 ? 'bg-[#0B3D91]' : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(bis201Rate.percentage, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>0%</span>
            <span className="font-semibold text-slate-600">{L('Eligibility threshold: 80%', 'Порог допуска: 80%', 'Жіберу шегі: 80%')}</span>
            <span>100%</span>
          </div>
        </div>

        {/* Attendance Records Table */}
        <div className="border border-[#D6E2F5] rounded-xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F8FD] text-[#0F1F3D] font-bold border-b border-[#D6E2F5]">
              <tr>
                <th className="py-2.5 px-3">{L('Week / Topic', 'Неделя / Тема', 'Апта / Тақырып')}</th>
                <th className="py-2.5 px-3">{L('Date & Time', 'Дата и время', 'Күні мен уақыты')}</th>
                <th className="py-2.5 px-3">{t('distance')}</th>
                <th className="py-2.5 px-3">{t('status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E2F5]">
              {attendanceRecords
                .filter((r) => r.studentId === currentUser?.id)
                .map((record) => (
                  <tr key={record.id} className="hover:bg-[#F5F8FD]/50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-[#0F1F3D]">
                      {record.sessionTitle}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">
                      {record.checkInTime}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {formatDistance(record.distanceToCenterM)}
                    </td>
                    <td className="py-2.5 px-3">
                      {record.verificationStatus === 'PRESENT' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          {t('present')}
                        </span>
                      ) : record.verificationStatus === 'MANUAL_REVIEW' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          <Wifi className="w-3 h-3" />
                          {L('Under Review', 'На проверке', 'Тексеруде')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                          <XCircle className="w-3 h-3" />
                          {t('rejected')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
