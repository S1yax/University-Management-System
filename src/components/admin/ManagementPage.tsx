import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../api/portalApi';
import { useApp } from '../../context/AppContext';
import { ROOMS } from '../../data/mockData';
import { Search } from 'lucide-react';

const definitions = {
  students: ['adminStudents', 'student_id', 'username', 'full_name', 'email', 'major', 'year'],
  teachers: ['adminTeachers', 'teacher_id', 'username', 'full_name', 'email', 'department'],
  staff: ['adminStaff', 'username', 'full_name', 'email', 'role'],
  rooms: ['adminRooms', 'room_id', 'room_number', 'building', 'capacity', 'centroid_lat', 'centroid_lng', 'wifi_bssid'],
  courses: ['adminCourses', 'course_code', 'title', 'credits', 'ects_credits', 'faculty', 'max_places', 'teacher_id', 'day_of_week', 'start_time', 'end_time', 'room_id'],
  sessions: ['adminSessions', 'session_id', 'course_code', 'room_id', 'session_number', 'session_date', 'start_time', 'end_time', 'tracked_hours', 'allowed_campus_radius_m', 'semester'],
  events: ['adminEvents', 'id', 'title', 'description', 'starts_at', 'volunteer'],
  volunteers: ['adminVolunteers', 'student_id', 'title', 'full_name', 'created_at'],
} as const;

type Resource = keyof typeof definitions;
type Row = Record<string, string | number | boolean | null>;
const numbers = new Set(['year', 'capacity', 'centroid_lat', 'centroid_lng', 'credits', 'ects_credits', 'max_places', 'day_of_week', 'session_number', 'tracked_hours', 'allowed_campus_radius_m']);
const panel = 'rounded-2xl border border-[#D6E2F5] bg-white p-5 shadow-sm';
const control = 'rounded-lg border border-[#D6E2F5] px-3 py-2 text-sm';
const submit = 'rounded-lg bg-[#0B3D91] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 hover:bg-[#0A3278] transition-colors';
const label = (field: string) => field.replaceAll('_', ' ');

export function ManagementPage({ initial = 'students' }: { initial?: Resource }) {
  const { refreshFromServer, users, courses, classSessions, isApiConfigured, t } = useApp();
  const [resource, setResource] = useState<Resource>(initial);
  const [rows, setRows] = useState<Row[]>([]);
  const [localStore, setLocalStore] = useState<Partial<Record<Resource, Row[]>>>({});
  const [usingFallback, setUsingFallback] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [byLink, setByLink] = useState(true);
  const [filterText, setFilterText] = useState('');

  const [titleKey, key, ...fields] = definitions[resource];
  const path = '/admin/' + resource;
  const account = resource === 'students' || resource === 'teachers' || resource === 'staff';
  const formFields = editing && editing[key] !== undefined
    ? fields.filter((field) => field !== 'username')
    : resource === 'events' ? fields : [key, ...fields];

  const buildFallbackRows = useCallback((res: Resource): Row[] => {
    switch (res) {
      case 'students':
        return users.filter((u) => u.role === 'STUDENT').map((u) => ({
          student_id: u.studentId ?? u.id,
          username: u.username,
          full_name: u.fullName,
          email: u.email,
          major: u.major ?? 'Information Systems',
          year: u.year ?? 3,
        }));
      case 'teachers':
        return users.filter((u) => u.role === 'TEACHER').map((u) => ({
          teacher_id: u.id,
          username: u.username,
          full_name: u.fullName,
          email: u.email,
          department: u.department ?? 'SITE',
        }));
      case 'staff':
        return users.filter((u) => u.role === 'ADMIN' || u.role === 'MANAGER').map((u) => ({
          username: u.username,
          full_name: u.fullName,
          email: u.email,
          role: u.role,
        }));
      case 'rooms':
        return ROOMS.map((r) => ({
          room_id: r.id,
          room_number: r.roomNumber,
          building: r.building,
          capacity: r.capacity,
          centroid_lat: r.latitude,
          centroid_lng: r.longitude,
          wifi_bssid: r.wifiBSSID ?? 'KBTU-STUDENT-AP',
        }));
      case 'courses':
        return courses.map((c) => ({
          course_code: c.code,
          title: c.title,
          credits: c.credits,
          ects_credits: c.ectsCredits ?? c.credits + 2,
          faculty: c.department,
          max_places: c.maxCapacity,
          teacher_id: c.instructorId,
          day_of_week: c.dayOfWeek ?? 1,
          start_time: c.startTime ?? '16:00',
          end_time: c.endTime ?? '19:00',
          room_id: 'room-301',
        }));
      case 'sessions':
        return classSessions.map((s) => ({
          session_id: s.id,
          course_code: s.courseCode,
          room_id: s.roomId,
          session_number: s.sessionNumber,
          session_date: s.date,
          start_time: s.startTime,
          end_time: s.endTime,
          tracked_hours: s.trackedHours ?? 3,
          allowed_campus_radius_m: s.allowedCampusRadiusM,
          semester: 'Fall 2026',
        }));
      case 'events':
        return [
          { id: '1', title: 'HackDay KBTU 2026', description: '24-hour university hackathon in Independence Hall', starts_at: '2026-12-05T10:00:00.000Z', volunteer: true },
          { id: '2', title: 'IT Career Fair', description: 'Kaspi, Kolesa Group & Big4 internship booths', starts_at: '2026-12-10T11:00:00.000Z', volunteer: false },
          { id: '3', title: 'GameDev Workshop', description: 'Unity 3D & Shaders practical lab', starts_at: '2026-12-12T17:00:00.000Z', volunteer: false },
        ];
      case 'volunteers':
        return [
          { student_id: '24B031926', title: 'HackDay KBTU 2026', full_name: 'Saniya Niyazkhan', created_at: '2026-11-28' },
          { student_id: '24B031901', title: 'HackDay KBTU 2026', full_name: 'Mubarak Nurlybay', created_at: '2026-11-29' },
        ];
    }
  }, [users, courses, classSessions]);

  const load = useCallback(() => api<{ rows: Row[] }>(path).then((result) => result.rows), [path]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotice('');
    setEditing(null);
    setFilterText('');

    if (!isApiConfigured) {
      const seed = localStore[resource] ?? buildFallbackRows(resource);
      setRows(seed);
      setUsingFallback(true);
      setLoading(false);
      return;
    }

    load()
      .then((records) => {
        if (active) {
          setRows(records);
          setUsingFallback(false);
        }
      })
      .catch(() => {
        if (active) {
          const seed = localStore[resource] ?? buildFallbackRows(resource);
          setRows(seed);
          setUsingFallback(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [load, isApiConfigured, resource, buildFallbackRows, localStore]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const id = editing?.[key];
    const body: Record<string, string | number | boolean | null> = {};
    for (const field of formFields) {
      const value = String(data.get(field) ?? '');
      body[field] = numbers.has(field)
        ? (value === '' ? null : Number(value))
        : field === 'volunteer'
          ? data.has(field)
          : field === 'starts_at' && value
            ? new Date(value).toISOString()
            : value;
    }
    if (account && id === undefined && byLink && !usingFallback) body.sendSetupLink = true;
    else if (data.get('password')) body.password = String(data.get('password'));

    if (usingFallback) {
      let updated: Row[];
      if (id === undefined) {
        const newId = resource === 'events' ? String(Date.now()) : String(body[key] ?? Date.now());
        const newRow: Row = { [key]: newId, ...body };
        updated = [newRow, ...rows];
      } else {
        updated = rows.map((r) => (String(r[key]) === String(id) ? { ...r, ...body } : r));
      }
      setRows(updated);
      setLocalStore((prev) => ({ ...prev, [resource]: updated }));
      setEditing(null);
      setNotice(t('adminRecordSaved'));
      return;
    }

    setBusy(true);
    try {
      const result = await api<{ message: string }>(
        path + (id === undefined ? '' : '/' + encodeURIComponent(String(id))),
        id === undefined ? 'POST' : 'PATCH',
        body
      );
      setNotice(result.message);
      setEditing(null);
      setRows(await load());
      void refreshFromServer();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not save record.');
    } finally {
      setBusy(false);
    }
  };

  // Email a one-time link: the person chooses the password themselves (works once, 30 minutes)
  const sendLink = async (row: Row) => {
    if (!window.confirm(`${t('adminConfirmSendLink')} ${row.username}?`)) return;
    setBusy(true);
    try {
      const result = await api<{ message: string }>('/admin/password-links', 'POST', { username: row.username });
      setNotice(result.message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not send the link.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row: Row) => {
    if (!window.confirm(`${t('adminConfirmDelete')} ${row[key]}?`)) return;

    if (usingFallback) {
      const updated = rows.filter((r) => String(r[key]) !== String(row[key]));
      setRows(updated);
      setLocalStore((prev) => ({ ...prev, [resource]: updated }));
      setEditing(null);
      setNotice(t('adminRecordDeleted'));
      return;
    }

    setBusy(true);
    try {
      await api(path + '/' + encodeURIComponent(String(row[key])), 'DELETE');
      setRows(await load());
      setEditing(null);
      setNotice(t('adminRecordDeleted'));
      void refreshFromServer();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not delete record.');
    } finally {
      setBusy(false);
    }
  };

  const visibleRows = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q))
    );
  }, [rows, filterText]);

  return (
    <section className="mx-auto max-w-6xl space-y-4 pb-12">
      <div className={panel}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-[#0F1F3D]">{t(titleKey)}</h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t('search')}
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#D6E2F5] focus:outline-none focus:border-[#0B3D91]"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Management areas">
          {(Object.keys(definitions) as Resource[]).map((item) => (
            <button
              key={item}
              type="button"
              disabled={busy}
              className={item === resource ? submit : control + ' hover:bg-[#F5F8FD]'}
              onClick={() => setResource(item)}
            >
              {t(definitions[item][0])}
            </button>
          ))}
        </div>
        {usingFallback && (
          <p className="mt-3 text-xs font-medium text-[#0B3D91] bg-[#E8F0FE] border border-[#D6E2F5] rounded-lg px-3 py-2">
            {t('adminDemoNotice')}
          </p>
        )}
      </div>

      {notice && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </p>
      )}

      {editing && (
        <form className={panel + ' space-y-3'} onSubmit={save} key={String(editing[key] ?? 'new')}>
          <h3 className="font-bold text-[#0F1F3D]">
            {editing[key] === undefined ? t('adminCreateRecord') : `${t('adminEditRecord')}: ${editing[key]}`}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {formFields.map((field) => {
              const value = String(editing[field] ?? '');
              const choices =
                field === 'role'
                  ? [{ id: 'MANAGER', text: t('roleManager') }, { id: 'ADMIN', text: t('roleAdmin') }]
                  : field === 'teacher_id' && resource === 'courses'
                    ? users.filter((user) => user.role === 'TEACHER').map((user) => ({ id: user.id, text: user.fullName }))
                    : field === 'course_code' && resource === 'sessions'
                      ? courses.map((course) => ({ id: course.code, text: course.code }))
                      : null;
              let type = numbers.has(field) ? 'number' : 'text';
              if (field === 'session_date') type = 'date';
              if (field === 'start_time' || field === 'end_time') type = 'time';
              if (field === 'starts_at') type = 'datetime-local';
              const localDate =
                value && field === 'starts_at'
                  ? new Date(Date.parse(value) - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
                  : value;
              return (
                <label className="flex flex-col gap-1 text-xs font-semibold capitalize text-slate-700" key={field}>
                  {label(field)}
                  {field === 'volunteer' ? (
                    <input type="checkbox" name={field} defaultChecked={editing[field] === true} className="w-4 h-4 mt-1" />
                  ) : choices ? (
                    <select className={control} name={field} defaultValue={value} required>
                      <option value="">{t('adminSelect')}</option>
                      {choices.map((choice) => (
                        <option value={choice.id} key={choice.id}>
                          {choice.text}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className={control}
                      type={type}
                      name={field}
                      defaultValue={localDate}
                      required={!['wifi_bssid', 'ects_credits', 'semester'].includes(field)}
                      step={field.startsWith('centroid') ? 'any' : undefined}
                    />
                  )}
                </label>
              );
            })}
            {account && !usingFallback && editing[key] === undefined && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={byLink} onChange={(event) => setByLink(event.target.checked)} />
                {t('adminSendLinkOnCreate')}
              </label>
            )}
            {account && !usingFallback && !(editing[key] === undefined && byLink) && (
              <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
                {editing[key] === undefined ? t('adminInitialPassword') : t('adminResetPassword')}
                <input
                  className={control}
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  required={editing[key] === undefined}
                />
              </label>
            )}
          </div>
          <div className="pt-2">
            <button className={submit} disabled={busy}>
              {t('save')}
            </button>
            <button className={control + ' ml-2'} type="button" onClick={() => setEditing(null)} disabled={busy}>
              {t('cancel')}
            </button>
          </div>
        </form>
      )}

      <div className={panel + ' overflow-x-auto'}>
        {resource !== 'volunteers' && (
          <button className={submit + ' mb-3'} onClick={() => setEditing({})} disabled={busy}>
            + {t('adminCreateRecord')}
          </button>
        )}
        {loading ? (
          <p role="status" className="text-sm text-slate-500">{t('adminLoading')}</p>
        ) : !visibleRows.length ? (
          <p className="text-sm text-slate-500">{t('adminNoRecords')}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#E8F0FE] text-[#0F1F3D]">
              <tr>
                {[key, ...fields].map((field) => (
                  <th className="p-2.5 capitalize font-bold text-xs" key={field}>
                    {label(field)}
                  </th>
                ))}
                {resource !== 'volunteers' && <th className="p-2.5 font-bold text-xs">{t('actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, index) => (
                <tr className="border-b border-[#D6E2F5]/60 hover:bg-[#F5F8FD]/60" key={String(row[key]) + ':' + index}>
                  {[key, ...fields].map((field) => (
                    <td className="p-2.5 text-xs text-slate-700" key={field}>
                      {String(row[field] ?? '—')}
                    </td>
                  ))}
                  {resource !== 'volunteers' && (
                    <td className="whitespace-nowrap p-2.5 text-xs">
                      <button className="mr-3 font-semibold text-[#0B3D91] hover:underline" disabled={busy} onClick={() => setEditing(row)}>
                        {t('adminEditRecord')}
                      </button>
                      {account && !usingFallback && (
                        <button className="mr-3 font-semibold text-[#0B3D91] hover:underline" disabled={busy} onClick={() => void sendLink(row)}>
                          {t('adminSendPasswordLink')}
                        </button>
                      )}
                      <button className="font-semibold text-red-700 hover:underline" disabled={busy} onClick={() => void remove(row)}>
                        {t('adminDeleteRecord')}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
