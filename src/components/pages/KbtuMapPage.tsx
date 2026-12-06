import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../utils/i18n';
import {
  Map,
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Navigation,
  ArrowUpRight,
  ArrowDownRight,
  Landmark,
  DoorOpen,
  Layers,
} from 'lucide-react';

interface FloorInfo {
  id: number;
  image: string;
  label: { EN: string; RU: string; KZ: string };
  badge: { EN: string; RU: string; KZ: string };
  highlights: { EN: string; RU: string; KZ: string };
  isTransit: boolean;
}

const FLOORS: FloorInfo[] = [
  {
    id: 0,
    image: '/maps/floor-0.jpg',
    label: { EN: '0th Floor (Ground)', RU: '0 этаж (Цоколь)', KZ: '0-қабат (Жертөле)' },
    badge: { EN: 'Full Transit • Canteen', RU: 'Сквозной проход • Столовая', KZ: 'Толық өту • Асхана' },
    highlights: {
      EN: 'Canteen, Co-working area, Technical Block, Rooms 1–99. Connects all wings of KBTU.',
      RU: 'Столовая, коворкинг, техблок, кабинеты 1–99. Сквозной проход во все крылья здания.',
      KZ: 'Асхана, коворкинг, техблок, 1–99 кабинеттер. Ғимараттың барлық бөлігіне өтуге болады.',
    },
    isTransit: true,
  },
  {
    id: 1,
    image: '/maps/floor-1.jpg',
    label: { EN: '1st Floor', RU: '1 этаж', KZ: '1-қабат' },
    badge: { EN: 'Main Entrance • Halyk Coworking', RU: 'Главный вход • Halyk Coworking', KZ: 'Басты кіреберіс • Halyk Coworking' },
    highlights: {
      EN: 'Main Entrance (Tole Bi), Rear Turnstile (Kazybek Bi), Halyk Coworking, Student Amphitheater, Rooms 100–184.',
      RU: 'Главный вход (Толе би), задний турникет (Казыбек би), Halyk Coworking, амфитеатр, кабинеты 100–184.',
      KZ: 'Басты кіреберіс (Төле би), артқы турникет (Қазыбек би), Halyk Coworking, амфитеатр, 100–184 кабинеттер.',
    },
    isTransit: false,
  },
  {
    id: 2,
    image: '/maps/floor-2.jpg',
    label: { EN: '2nd Floor', RU: '2 этаж', KZ: '2-қабат' },
    badge: { EN: 'Independence Hall • Room 726', RU: 'Independence Hall • Каб. 726', KZ: 'Independence Hall • 726-каб.' },
    highlights: {
      EN: 'Independence Hall (Rotunda), Co-working #2, Abay Press Center (Room 726), Rooms 215–284.',
      RU: 'Independence Hall (Ротонда), Co-working #2, Абай пресс-центр (каб. 726), кабинеты 215–284.',
      KZ: 'Independence Hall, Co-working #2, Абай баспасөз орталығы (726-каб.), 215–284 кабинеттер.',
    },
    isTransit: false,
  },
  {
    id: 3,
    image: '/maps/floor-3.jpg',
    label: { EN: '3rd Floor', RU: '3 этаж', KZ: '3-қабат' },
    badge: { EN: 'Full Transit', RU: 'Сквозной проход', KZ: 'Толық өту' },
    highlights: {
      EN: 'Full ring corridor connecting Abylai Khan, Tole Bi, Panfilov, and Kazybek Bi wings. Rooms 300–389.',
      RU: 'Кольцевой коридор, соединяющий все крылья (АБ, ТБ, ПФ, КБ). Кабинеты 300–389.',
      KZ: 'Барлық қанаттарды байланыстыратын толық дәліз (АБ, ТБ, ПФ, КБ). 300–389 кабинеттер.',
    },
    isTransit: true,
  },
  {
    id: 4,
    image: '/maps/floor-4.jpg',
    label: { EN: '4th Floor', RU: '4 этаж', KZ: '4-қабат' },
    badge: { EN: 'Full Transit • Kunaev 400Б', RU: 'Сквозной проход • Кунаев 400Б', KZ: 'Толық өту • Қонаев 400Б' },
    highlights: {
      EN: 'Full ring corridor, Kunaev Cabinet (Room 400Б), Lecture Halls 404, 428, 444, Rooms 400a–476.',
      RU: 'Сквозной кольцевой коридор, Кабинет Кунаева (400Б), аудитории 404, 428, 444, кабинеты 400а–476.',
      KZ: 'Толық дәліз, Қонаев кабинеті (400Б), 404, 428, 444 аудиториялар, 400а–476 кабинеттер.',
    },
    isTransit: true,
  },
];

export const KbtuMapPage: React.FC = () => {
  const { language } = useApp();
  const L = (en: string, ru: string, kz: string) => tr(language, en, ru, kz);

  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);

  const currentFloor = FLOORS.find((f) => f.id === selectedFloor) || FLOORS[1];

  const streets = [
    {
      code: L('PF (ПФ)', 'ПФ', 'ПФ'),
      name: L('Panfilov Street', 'ул. Панфилова', 'Панфилов көшесі'),
      side: L('East Wing (Right on map)', 'Восточное крыло (справа на карте)', 'Шығыс қанат (картада оң жақта)'),
      colorCard: 'bg-red-50 border-red-300 text-red-900',
      badge: 'bg-red-600 text-white',
      dot: 'bg-red-500',
    },
    {
      code: L('AB (АБ)', 'АБ', 'АБ'),
      name: L('Abylai Khan Avenue', 'пр. Абылай хана', 'Абылай хан даңғылы'),
      side: L('West Wing (Left on map)', 'Западное крыло (слева на карте)', 'Батыс қанат (картада сол жақта)'),
      colorCard: 'bg-amber-50 border-amber-300 text-amber-950',
      badge: 'bg-amber-500 text-white',
      dot: 'bg-amber-400',
    },
    {
      code: L('TB (ТБ)', 'ТБ', 'ТБ'),
      name: L('Tole Bi Street', 'ул. Толе би', 'Төле би көшесі'),
      side: L('South Facade (Bottom on map)', 'Южный фасад (снизу на карте)', 'Оңтүстік қасбет (картада төменде)'),
      colorCard: 'bg-blue-50 border-blue-300 text-blue-950',
      badge: 'bg-[#0B3D91] text-white',
      dot: 'bg-[#0B3D91]',
    },
    {
      code: L('KB (КБ)', 'КБ', 'ҚБ'),
      name: L('Kazybek Bi Street', 'ул. Казыбек би', 'Қазыбек би көшесі'),
      side: L('North Rear Entrance (Top on map)', 'Северный вход (сверху на карте)', 'Солтүстік кіреберіс (картада жоғарыда)'),
      colorCard: 'bg-emerald-50 border-emerald-300 text-emerald-950',
      badge: 'bg-emerald-600 text-white',
      dot: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0B3D91] to-[#124cb1] rounded-2xl p-5 sm:p-7 text-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-200 mb-1">
              <Map className="w-4 h-4" />
              <span>{L('KBTU Main Building • 59 Tole Bi St', 'Главное здание КБТУ • ул. Толе би, 59', 'ҚБТУ Бас ғимараты • Төле би к-сі, 59')}</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              {L('Interactive KBTU Campus Map & Navigation Guide', 'Интерактивная карта КБТУ и гид по навигации', 'ҚБТУ интерактивті картасы және навигация нұсқаулығы')}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              {L(
                'Select any floor (0 to 4) to view the architectural floor plan, street wing colors, and quick routes.',
                'Выберите нужный этаж (с 0 по 4), чтобы открыть схему аудиторий, цветовую разметку крыльев и быстрые маршруты.',
                'Аудиториялар сызбасын, көшелердің түстік белгіленуін және жылдам бағыттарды көру үшін қабатты (0–4) таңдаңыз.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Color-Coded Street Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {streets.map((s) => (
          <div key={s.code} className={`rounded-xl border p-3.5 shadow-2xs ${s.colorCard}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${s.badge}`}>
                {s.code}
              </span>
              <span className={`w-3 h-3 rounded-full ${s.dot}`} />
            </div>
            <div className="font-extrabold text-sm mt-2">{s.name}</div>
            <div className="text-[11px] opacity-80 mt-0.5">{s.side}</div>
          </div>
        ))}
      </div>

      {/* Floor Selector + Interactive Map Viewer */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] shadow-sm overflow-hidden">
        {/* Floor Tabs & Zoom Controls */}
        <div className="p-4 sm:p-5 bg-[#F5F8FD] border-b border-[#D6E2F5] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Floor selector">
            {FLOORS.map((floor) => (
              <button
                key={floor.id}
                type="button"
                role="tab"
                aria-selected={selectedFloor === floor.id}
                onClick={() => {
                  setSelectedFloor(floor.id);
                  setZoom(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  selectedFloor === floor.id
                    ? 'bg-[#0B3D91] text-white shadow-sm'
                    : 'bg-white text-[#0F1F3D] border border-[#D6E2F5] hover:border-[#0B3D91]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{floor.label[language]}</span>
                {floor.isTransit && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      selectedFloor === floor.id ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
              className="p-2 rounded-lg bg-white border border-[#D6E2F5] text-[#0F1F3D] hover:bg-[#E8F0FE] cursor-pointer"
              title={L('Zoom out', 'Уменьшить', 'Кішірейту')}
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#0F1F3D] min-w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
              className="p-2 rounded-lg bg-white border border-[#D6E2F5] text-[#0F1F3D] hover:bg-[#E8F0FE] cursor-pointer"
              title={L('Zoom in', 'Увеличить', 'Үлкейту')}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-2 rounded-lg bg-white border border-[#D6E2F5] text-[#0F1F3D] hover:bg-[#E8F0FE] cursor-pointer"
              title={L('Reset zoom', 'Сбросить масштаб', 'Масштабты қалпына келтіру')}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected Floor Info Strip */}
        <div className="px-5 py-3 bg-white border-b border-[#D6E2F5]/70 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600">
            <strong className="text-[#0F1F3D]">{currentFloor.label[language]}:</strong>{' '}
            {currentFloor.highlights[language]}
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F0FE] text-[#0B3D91]">
            {currentFloor.badge[language]}
          </span>
        </div>

        {/* Map Canvas */}
        <div className="p-4 sm:p-6 bg-slate-50 overflow-auto max-h-[680px] flex justify-center">
          <img
            src={currentFloor.image}
            alt={`KBTU ${currentFloor.label.EN} Map`}
            style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: zoom > 1 ? 'none' : '820px' }}
            className="rounded-xl border border-[#D6E2F5] bg-white shadow-sm transition-all duration-200 object-contain"
          />
        </div>
      </div>

      {/* Structured Campus Navigation Guide (EN / RU / KZ) */}
      <div className="bg-white rounded-2xl border border-[#D6E2F5] p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2 border-b border-[#D6E2F5] pb-3">
          <Compass className="w-5 h-5 text-[#0B3D91]" />
          <h3 className="text-lg font-extrabold text-[#0F1F3D]">
            {L('How to Navigate Inside KBTU', 'Как ориентироваться в здании КБТУ', 'ҚБТУ ғимаратында бағдарлану ережелері')}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Transit Floors */}
          <div className="p-4 rounded-xl bg-[#F5F8FD] border border-[#D6E2F5] space-y-2">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#0B3D91]">
              <Navigation className="w-4 h-4" />
              <span>{L('1. Connecting Transit Floors (0, 3, 4)', '1. Сквозные этажи (0, 3 и 4)', '1. Барлық бөлікті қосатын қабаттар (0, 3, 4)')}</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {L(
                'You can reach any wing of the university without going outside by using the 0th, 3rd, or 4th floor. The 1st and 2nd floors are separated in the middle by courtyards and the Independence Hall.',
                'Попасть в любую часть здания, не выходя на улицу, можно через 0-й, 3-й или 4-й этаж — там идут полные сквозные коридоры. На 1-м и 2-м этажах крылья разделены внутренними дворами и залом Независимости.',
                'Ғимараттың кез келген бөлігіне сыртқа шықпай-ақ 0, 3 немесе 4-қабат арқылы өтуге болады. 1-ші және 2-қабаттарда қанаттар ішкі аулалар мен Тәуелсіздік залымен бөлінген.'
              )}
            </p>
            <div className="flex gap-2 pt-1">
              {[0, 3, 4].map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setSelectedFloor(fl)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#D6E2F5] text-[#0B3D91] hover:bg-[#E8F0FE] cursor-pointer"
                >
                  {L(`Open Floor ${fl}`, `Открыть ${fl} этаж`, `${fl}-қабатты ашу`)}
                </button>
              ))}
            </div>
          </div>

          {/* Room Numbering Direction */}
          <div className="p-4 rounded-xl bg-[#F5F8FD] border border-[#D6E2F5] space-y-2">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#0B3D91]">
              <ArrowUpRight className="w-4 h-4" />
              <span>{L('2. Room Numbering Direction', '2. Направление нумерации кабинетов', '2. Кабинеттердің нөмірлену бағыты')}</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <ArrowUpRight className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-amber-800">{L('Abylai Khan (AB — Yellow):', 'Абылай хана (АБ — жёлтый):', 'Абылай хан (АБ — сары):')}</strong>{' '}
                  {L('room numbers increase as you walk along the corridor.', 'номера кабинетов увеличиваются по ходу движения.', 'дәліз бойымен жүргенде кабинет нөмірлері артады.')}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowDownRight className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-red-700">{L('Panfilov (PF — Red):', 'Панфилова (ПФ — красный):', 'Панфилов (ПФ — қызыл):')}</strong>{' '}
                  {L('room numbers decrease in the opposite direction.', 'номера кабинетов, наоборот, уменьшаются.', 'кабинет нөмірлері керісінше кемиді.')}
                </span>
              </li>
            </ul>
          </div>

          {/* Famous Landmarks */}
          <div className="p-4 rounded-xl bg-[#F5F8FD] border border-[#D6E2F5] space-y-2">
            <div className="flex items-center gap-2 font-extrabold text-sm text-[#0B3D91]">
              <Landmark className="w-4 h-4" />
              <span>{L('3. Key University Landmarks', '3. Знаковые аудитории и залы', '3. Негізгі аудиториялар мен залдар')}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-[#D6E2F5]">
                <div>
                  <div className="font-bold text-[#0F1F3D]">{L('Kunaev Cabinet', 'Кабинет Кунаева', 'Қонаев кабинеті')}</div>
                  <div className="text-[11px] text-slate-500">{L('Room 400Б • 4th Floor', 'Кабинет 400Б • 4 этаж', '400Б кабинеті • 4-қабат')}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFloor(4)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#E8F0FE] text-[#0B3D91] hover:bg-[#0B3D91] hover:text-white transition-colors cursor-pointer"
                >
                  400Б →
                </button>
              </div>
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-[#D6E2F5]">
                <div>
                  <div className="font-bold text-[#0F1F3D]">{L('Abay Press Center', 'Абай пресс-центр', 'Абай баспасөз орталығы')}</div>
                  <div className="text-[11px] text-slate-500">{L('Room 726 • 2nd Floor (700s Block)', 'Кабинет 726 • 2 этаж (блок 700-х)', '726-кабинет • 2-қабат (700-блок)')}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFloor(2)}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#E8F0FE] text-[#0B3D91] hover:bg-[#0B3D91] hover:text-white transition-colors cursor-pointer"
                >
                  726 →
                </button>
              </div>
            </div>
          </div>

          {/* How to find the 700s block from Kazybek Bi */}
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 font-extrabold text-sm text-emerald-900">
              <DoorOpen className="w-4 h-4 text-emerald-700" />
              <span>{L('4. How to Find the 700-Series Rooms (via KB)', '4. Как найти 700-е кабинеты (вход с КБ)', '4. 700-ші кабинеттерді қалай табуға болады (ҚБ)')}</span>
            </div>
            <p className="text-xs text-emerald-950 leading-relaxed">
              {L(
                'Enter the university from the rear entrance on Kazybek Bi Street (KB — Green) through the turnstile. Immediately on your right, you will see a passage leading under the building. Next to it is a door and a large window overlooking the coworking area — go through that entrance to access the 700-series rooms (including Abay Press Center 726).',
                'Зайдите в университет с заднего входа со стороны улицы Казыбек би (КБ — зелёный) через турникет. Справа сразу увидите проход под зданием. Рядом с ним расположена дверь и большое окно, выходящее на коворкинг — именно там находится вход в блок 700-х кабинетов (включая Абай пресс-центр 726).',
                'Университетке Қазыбек би көшесі (ҚБ — жасыл) жағындағы артқы турникет арқылы кіріңіз. Оң жағыңызда ғимарат астынан өтетін өткел көрінеді. Оның жанында коворкингке қарайтын үлкен терезе мен есік бар — дәл сол жерде 700-ші кабинеттер (соның ішінде 726 Абай баспасөз орталығы) орналасқан.'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
