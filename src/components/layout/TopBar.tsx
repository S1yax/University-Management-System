import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { canAccess } from '../../utils/rbac';
import { api } from '../../api/portalApi';
import { NEWS_ITEMS, ROOMS } from '../../data/mockData';
import {
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  Shield,
  GraduationCap,
  Briefcase,
  UserCheck,
  Globe,
  KeyRound,
  Search,
  X,
  BookOpen,
  Users,
  Sparkles,
  Building2,
} from 'lucide-react';
import { Language, UserRole } from '../../types';

interface TopBarProps {
  onToggleMobileSidebar: () => void;
  pageTitle: string;
}

interface SearchResultItem {
  id: string;
  category: 'courses' | 'users' | 'events' | 'rooms';
  title: string;
  subtitle: string;
  targetPath: string;
}

const DEMO_AFISHA_EVENTS = [
  { id: 'ev-1', title: 'HackDay KBTU 2026: AI & Smart University Systems', subtitle: 'Independence Hall • 2026-12-05 • SITE' },
  { id: 'ev-2', title: 'IT Career Fair: Big4, Kaspi & Kolesa Group', subtitle: 'Atrium KBTU, Tole Bi 59 • 2026-12-10' },
  { id: 'ev-3', title: 'GameDev Workshop: Unity 3D & Shaders in Practice', subtitle: 'Computer Lab 280 • 2026-12-12' },
  { id: 'ev-4', title: 'Academic Mobility 2027: Europe & Asia Universities', subtitle: 'Room 442 • 2026-12-15' },
];

export const TopBar: React.FC<TopBarProps> = ({ onToggleMobileSidebar, pageTitle }) => {
  const {
    currentUser,
    logout,
    language,
    setLanguage,
    setActivePath,
    t,
    notifications: notificationsList,
    mutate,
    courses,
    users,
    isApiConfigured,
  } = useApp();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState<'all' | 'courses' | 'users' | 'events' | 'rooms'>('all');
  const [remoteResults, setRemoteResults] = useState<SearchResultItem[] | null>(null);

  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Backend SQL ILIKE search when API is connected
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || !isApiConfigured) {
      setRemoteResults(null);
      return;
    }
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const res = await api<{
          courses: Array<{ id: string; code: string; title: string; department?: string; instructor_name?: string; room?: string }>;
          users: Array<{ id: string; fullName: string; role: string; username?: string; studentId?: string }>;
          events: Array<{ id: string; title: string; description?: string; starts_at?: string }>;
          rooms: Array<{ id: string; room_number: string; building: string; capacity?: number }>;
        }>(`/search?q=${encodeURIComponent(q)}`);
        if (!active) return;
        const merged: SearchResultItem[] = [
          ...(res.courses || []).map((c) => ({
            id: `c-${c.id}`,
            category: 'courses' as const,
            title: `${c.code} — ${c.title}`,
            subtitle: [c.instructor_name, c.room, c.department].filter(Boolean).join(' • '),
            targetPath: currentUser?.role === 'ADMIN' ? 'courses' : 'my-courses',
          })),
          ...(res.users || []).map((u) => ({
            id: `u-${u.id}`,
            category: 'users' as const,
            title: u.fullName,
            subtitle: [u.role, u.studentId || u.username].filter(Boolean).join(' • '),
            targetPath: currentUser?.role === 'ADMIN' ? 'users' : currentUser?.role === 'TEACHER' ? 'students' : 'user-profile',
          })),
          ...(res.events || []).map((ev) => ({
            id: `e-${ev.id}`,
            category: 'events' as const,
            title: ev.title,
            subtitle: ev.description || (ev.starts_at ? new Date(ev.starts_at).toLocaleDateString() : 'Campus Event'),
            targetPath: 'afisha',
          })),
          ...(res.rooms || []).map((r) => ({
            id: `r-${r.id}`,
            category: 'rooms' as const,
            title: r.room_number,
            subtitle: `${r.building}${r.capacity ? ` • Cap. ${r.capacity}` : ''}`,
            targetPath: currentUser?.role === 'ADMIN' ? 'system-settings' : 'schedule',
          })),
        ];
        setRemoteResults(merged);
      } catch {
        if (active) setRemoteResults(null);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchQuery, isApiConfigured, currentUser?.role]);

  // Client-side multi-entity search (instant fallback & demo mode)
  const localResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: SearchResultItem[] = [];

    courses.forEach((c) => {
      if (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.room.toLowerCase().includes(q)
      ) {
        results.push({
          id: `c-${c.id}`,
          category: 'courses',
          title: `${c.code} — ${c.title}`,
          subtitle: `${c.instructorName} • ${c.room} • ${c.credits} cr`,
          targetPath: currentUser?.role === 'ADMIN' ? 'courses' : 'my-courses',
        });
      }
    });

    users.forEach((u) => {
      if (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.studentId && u.studentId.toLowerCase().includes(q)) ||
        u.role.toLowerCase().includes(q)
      ) {
        results.push({
          id: `u-${u.id}`,
          category: 'users',
          title: u.fullName,
          subtitle: `${u.role}${u.studentId ? ` • ${u.studentId}` : ` • ${u.username}`}`,
          targetPath: currentUser?.role === 'ADMIN' ? 'users' : currentUser?.role === 'TEACHER' ? 'students' : 'user-profile',
        });
      }
    });

    DEMO_AFISHA_EVENTS.forEach((ev) => {
      if (ev.title.toLowerCase().includes(q) || ev.subtitle.toLowerCase().includes(q)) {
        results.push({
          id: `e-${ev.id}`,
          category: 'events',
          title: ev.title,
          subtitle: ev.subtitle,
          targetPath: 'afisha',
        });
      }
    });

    NEWS_ITEMS.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)) {
        results.push({
          id: `n-${n.id}`,
          category: 'events',
          title: n.title,
          subtitle: `${n.category} • ${n.date}`,
          targetPath: 'news',
        });
      }
    });

    ROOMS.forEach((r) => {
      if (r.roomNumber.toLowerCase().includes(q) || r.building.toLowerCase().includes(q)) {
        results.push({
          id: `r-${r.id}`,
          category: 'rooms',
          title: r.roomNumber,
          subtitle: `${r.building} • Cap. ${r.capacity}`,
          targetPath: currentUser?.role === 'ADMIN' ? 'system-settings' : 'schedule',
        });
      }
    });

    return results.slice(0, 18);
  }, [searchQuery, courses, users, currentUser?.role]);

  const rawCombined = remoteResults && remoteResults.length > 0 ? remoteResults : localResults;
  const combinedResults = rawCombined.filter((item) => canAccess(currentUser?.role, item.targetPath));
  const filteredResults =
    searchFilter === 'all' ? combinedResults : combinedResults.filter((item) => item.category === searchFilter);

  const counts = useMemo(
    () => ({
      all: combinedResults.length,
      courses: combinedResults.filter((i) => i.category === 'courses').length,
      users: combinedResults.filter((i) => i.category === 'users').length,
      events: combinedResults.filter((i) => i.category === 'events').length,
      rooms: combinedResults.filter((i) => i.category === 'rooms').length,
    }),
    [combinedResults]
  );

  const getCategoryIcon = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'courses':
        return <BookOpen className="w-4 h-4 text-[#0B3D91]" />;
      case 'users':
        return <Users className="w-4 h-4 text-emerald-600" />;
      case 'events':
        return <Sparkles className="w-4 h-4 text-amber-600" />;
      case 'rooms':
        return <Building2 className="w-4 h-4 text-purple-600" />;
    }
  };

  const getCategoryLabel = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'courses':
        return t('searchCourses');
      case 'users':
        return t('searchUsers');
      case 'events':
        return t('searchEvents');
      case 'rooms':
        return t('searchRooms');
    }
  };

  const getRoleBadge = (role?: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            <Shield className="w-3 h-3" />
            {t('roleAdmin')}
          </span>
        );
      case 'TEACHER':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <Briefcase className="w-3 h-3" />
            {t('roleTeacher')}
          </span>
        );
      case 'MANAGER':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <UserCheck className="w-3 h-3" />
            {t('roleManager')}
          </span>
        );
      case 'STUDENT':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#0B3D91] border border-[#D6E2F5]">
            <GraduationCap className="w-3 h-3" />
            {t('roleStudent')}
          </span>
        );
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const unreadCount = notificationsList.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-white border-b border-[#D6E2F5] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-[0_1px_3px_rgba(11,61,145,0.03)]">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 text-slate-600 hover:text-[#0B3D91] hover:bg-[#F5F8FD] rounded-lg transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-[#0F1F3D] tracking-tight truncate">
            {pageTitle}
          </h1>
          <p className="hidden xl:block text-[11px] text-slate-500 font-medium truncate">
            {t('academicYearSubtitle')}
          </p>
        </div>
      </div>

      {/* Center: Global Search across Courses, Users, Events & Rooms */}
      <div className="relative flex-1 max-w-md mx-2 sm:mx-4 hidden sm:block" ref={searchRef}>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false);
            }}
            placeholder={t('globalSearchPlaceholder')}
            aria-label={t('globalSearchPlaceholder')}
            className="w-full pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-[#F5F8FD] border border-[#D6E2F5] rounded-xl text-[#0F1F3D] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#0B3D91] focus:ring-2 focus:ring-[#0B3D91]/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchFilter('all');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={t('close')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchOpen && (
          <div className="absolute left-0 right-0 mt-2 bg-white border border-[#D6E2F5] rounded-2xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
            {/* Filter tabs */}
            <div className="p-2 bg-[#F5F8FD] border-b border-[#D6E2F5] flex flex-wrap gap-1">
              {(
                [
                  ['all', t('all'), counts.all],
                  ['courses', t('searchCourses'), counts.courses],
                  ['users', t('searchUsers'), counts.users],
                  ['events', t('searchEvents'), counts.events],
                  ['rooms', t('searchRooms'), counts.rooms],
                ] as const
              ).map(([key, labelText, count]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSearchFilter(key)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    searchFilter === key
                      ? 'bg-[#0B3D91] text-white'
                      : 'bg-white text-slate-600 hover:text-[#0B3D91] border border-[#D6E2F5]'
                  }`}
                >
                  {labelText} {searchQuery.trim() ? `(${count})` : ''}
                </button>
              ))}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[#D6E2F5]/60">
              {!searchQuery.trim() ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  {t('searchTypeMore')}
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  {t('searchNoResults')}
                </div>
              ) : (
                filteredResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActivePath(item.targetPath);
                      setSearchOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F8FD] flex items-start gap-3 transition-colors"
                  >
                    <div className="mt-0.5 p-1.5 rounded-lg bg-[#F5F8FD] border border-[#D6E2F5] shrink-0">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F1F3D] truncate">{item.title}</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#E8F0FE] text-[#0B3D91] shrink-0">
                          {getCategoryLabel(item.category)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right: Actions, Notifications, User Menu */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Language switcher */}
        <div className="hidden lg:flex items-center bg-[#F5F8FD] border border-[#D6E2F5] rounded-full p-0.5 text-xs font-semibold text-[#0F1F3D]">
          <Globe className="w-3.5 h-3.5 ml-2 mr-1 text-[#0B3D91]" />
          {(['EN', 'RU', 'KZ'] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`px-2 py-0.5 rounded-full transition-all ${
                language === lang
                  ? 'bg-[#0B3D91] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B3D91]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notifDropdownRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-600 hover:text-[#0B3D91] hover:bg-[#E8F0FE]/60 rounded-xl transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#D6E2F5] rounded-xl shadow-xl z-50 overflow-hidden animate-fadeIn">
              <div className="p-3.5 bg-[#F5F8FD] border-b border-[#D6E2F5] flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F1F3D] uppercase tracking-wider">
                  {t('notifications')} ({unreadCount})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void Promise.all(notificationsList.filter((item) => !item.read).map((item) => mutate('/notifications/' + item.id, 'PATCH', {})))
                  }
                  className="text-[11px] font-semibold text-[#0B3D91] hover:underline"
                >
                  {t('markAllRead')}
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#D6E2F5]/60">
                {notificationsList.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3.5 text-xs transition-colors hover:bg-[#F5F8FD] ${
                      !notif.read ? 'bg-[#E8F0FE]/30' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-[#0F1F3D]">{notif.subject}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">{notif.date}</span>
                    </div>
                    <p className="text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {notif.content}
                    </p>
                    <span className="inline-block mt-1.5 text-[10px] font-medium text-[#0B3D91]">
                      {notif.sender} ({notif.sender})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative" ref={userDropdownRef}>
          <button
            type="button"
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#E8F0FE]/50 border border-transparent hover:border-[#D6E2F5] transition-all"
          >
            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl bg-[#0B3D91] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {getInitials(currentUser?.fullName)}
            </div>

            {/* Name and role (hidden on mobile) */}
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-[#0F1F3D] leading-tight">
                {currentUser?.fullName}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {currentUser?.username}
              </span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>

          {/* User Dropdown */}
          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-[#D6E2F5] rounded-xl shadow-xl z-50 py-2 animate-fadeIn">
              <div className="px-4 py-2 border-b border-[#D6E2F5]/70">
                <p className="text-xs font-bold text-[#0F1F3D] truncate">
                  {currentUser?.fullName}
                </p>
                <p className="text-[11px] text-slate-500 truncate mb-1.5">
                  {currentUser?.email}
                </p>
                <div>{getRoleBadge(currentUser?.role)}</div>
                {currentUser?.studentId && (
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    ID: <span className="font-semibold text-[#0F1F3D]">{currentUser.studentId}</span>
                  </p>
                )}
              </div>

              {/* Mobile language switch inside user menu */}
              <div className="px-4 py-2 lg:hidden border-b border-[#D6E2F5]/70">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  {t('languageLabel')}
                </span>
                <div className="flex gap-1">
                  {(['EN', 'RU', 'KZ'] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        language === lang
                          ? 'bg-[#0B3D91] text-white'
                          : 'bg-[#F5F8FD] text-slate-600'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account actions */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    setActivePath('profile');
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold text-[#0F1F3D] hover:bg-[#E8F0FE] flex items-center gap-2 transition-colors"
                >
                  <UserCheck className="w-4 h-4 text-[#0B3D91]" />
                  {t('myProfile')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    setActivePath('change-password');
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold text-[#0F1F3D] hover:bg-[#E8F0FE] flex items-center gap-2 transition-colors"
                >
                  <KeyRound className="w-4 h-4 text-[#0B3D91]" />
                  {t('changePassword')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    logout();
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red-600" />
                  {t('logout')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
