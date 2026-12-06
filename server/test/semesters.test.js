import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './fixture.js';

// A student repeats a course in the next semester (BIS201: Fall 2026, then Spring 2027).
let qa;
const MUBARAK = '24B031901';

before(async () => {
  qa = await fixture();
});

after(async () => {
  await qa?.close();
});

const fallBis = async () => {
  const r = await qa.request('GET', `/attendance?studentId=${MUBARAK}&asOf=2026-11-08`, undefined, 'm_nurlybay');
  assert.equal(r.code, 200);
  return r.body.courses.find((c) => c.course_code === 'BIS201');
};

test('S1 lesson numbers start again in a new semester, but stay unique inside one', async () => {
  const lesson = {
    session_id: 'spr27-bis-1', course_code: 'BIS201', room_id: 'room-301', session_number: 1,
    session_date: '2027-01-18', start_time: '16:00', end_time: '19:00',
    tracked_hours: 1, allowed_campus_radius_m: 150, semester: 'Spring 2027',
  };
  const created = await qa.request('POST', '/admin/sessions', lesson, 'admin');
  assert.equal(created.code, 201, JSON.stringify(created.body));

  const twice = await qa.request('POST', '/admin/sessions', { ...lesson, session_id: 'spr27-bis-1b' }, 'admin');
  assert.equal(twice.code, 409, 'the same number twice in one semester is still refused');
});

test('S2 registering again next semester does not change the old percentage', async () => {
  const before = await fallBis();
  assert.equal(Number(before.attendance_pct), 50);

  await qa.pool.query(
    "INSERT INTO enrollments (student_id, course_code, semester, status) VALUES ($1, 'BIS201', 'Spring 2027', 'Approved')",
    [MUBARAK]);
  const after = await fallBis();
  assert.equal(Number(after.attendance_pct), 50, 'was 60% before the fix');
  assert.equal(Number(after.points_total), Number(before.points_total));
  assert.equal(Number(after.points_present), Number(before.points_present));
});

test('S3 every semester has its own attendance', async () => {
  await qa.pool.query(
    `INSERT INTO attendance_records (session_id, student_id, hour_slot, check_in_time, gps_latitude, gps_longitude,
       distance_to_center_m, verification_status)
     SELECT 'spr27-bis-1', $1, 1, '2027-01-18 16:10', centroid_lat, centroid_lng, 0, 'PRESENT'
     FROM rooms WHERE room_id = 'room-301'`, [MUBARAK]);

  const { rows } = await qa.pool.query(
    "SELECT semester, finished_sessions, attendance_pct FROM attendance_summary('2027-02-01') WHERE student_id = $1 AND course_code = 'BIS201' ORDER BY semester",
    [MUBARAK]);
  assert.equal(rows.length, 2, 'one row per semester');
  const spring = rows.find((r) => r.semester === 'Spring 2027');
  assert.equal(Number(spring.finished_sessions), 1);
  assert.equal(Number(spring.attendance_pct), 100);

  const api = await qa.request('GET', `/attendance?studentId=${MUBARAK}&asOf=2027-02-01&semester=Spring%202027`, undefined, 'm_nurlybay');
  assert.equal(api.code, 200);
  assert.equal(api.body.semester, 'Spring 2027');
  assert.deepEqual(api.body.courses.map((c) => [c.course_code, Number(c.attendance_pct)]), [['BIS201', 100]]);
});

test('S4 without ?semester the API answers for the current semester only', async () => {
  const r = await qa.request('GET', `/attendance?studentId=${MUBARAK}&asOf=2027-02-01`, undefined, 'm_nurlybay');
  assert.equal(r.code, 200);
  assert.equal(r.body.semester, 'Fall 2026');
  assert.equal(r.body.courses.filter((c) => c.course_code === 'BIS201').length, 1);
});

test('S5 attendance warning looks at the current semester only', async () => {
  // Fall 2026 BIS201 is below 80% on the lesson dates, Spring 2027 is 100%.
  const { rows } = await qa.pool.query(
    "SELECT semester FROM attendance_summary('2027-02-01') WHERE student_id = $1 AND course_code = 'BIS201' AND attendance_pct < 80",
    [MUBARAK]);
  assert.deepEqual(rows.map((r) => r.semester), ['Fall 2026']);
});
