BEGIN;

-- Repeated courses: a student may take the same course again in another semester.
-- Found in the review (06.12.2026):
--   1. Lesson numbers were unique per course for all time, so "BIS201 lesson 1" could not be
--      created for Spring 2027 once it existed in Fall 2026. Now the number is unique per semester.
--   2. attendance_summary() matched lessons to enrollments by course only. A second (Spring)
--      enrollment changed the Fall percentage (50% -> 60% for 24B031901 in BIS201 on 08.11.2026).
--      Now lessons count only for the enrollment of the same semester, and the result has a
--      semester column (added at the end, so SELECT * users keep working).

ALTER TABLE class_sessions DROP CONSTRAINT IF EXISTS uq_course_session_number;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint
                   WHERE conname = 'uq_course_semester_session_number'
                     AND conrelid = 'class_sessions'::regclass) THEN
        ALTER TABLE class_sessions
            ADD CONSTRAINT uq_course_semester_session_number UNIQUE (course_code, semester, session_number);
    END IF;
END;
$$;

-- The views below are built on the function, so they are created again.
DROP VIEW IF EXISTS v_at_risk_students, v_attendance_summary;
DROP FUNCTION IF EXISTS attendance_summary(DATE);

CREATE FUNCTION attendance_summary(p_as_of DATE)
RETURNS TABLE (student_id VARCHAR, full_name VARCHAR, course_code VARCHAR,
               finished_sessions BIGINT, points_total BIGINT, points_present BIGINT,
               attendance_pct NUMERIC, semester VARCHAR) AS $$
    WITH finished AS (
        SELECT session_id, course_code, semester, tracked_hours
        FROM class_sessions
        WHERE session_date < p_as_of
    ),
    per_lesson AS (
        SELECT e.student_id, e.course_code, e.semester, f.session_id, f.tracked_hours,
               COUNT(a.attendance_id) FILTER (WHERE a.verification_status = 'PRESENT') AS present_hours
        FROM enrollments e
        JOIN finished f ON f.course_code = e.course_code AND f.semester = e.semester
        LEFT JOIN attendance_records a
               ON a.session_id = f.session_id AND a.student_id = e.student_id
        WHERE e.status = 'Approved'
        GROUP BY e.student_id, e.course_code, e.semester, f.session_id, f.tracked_hours
    )
    SELECT s.student_id, s.full_name, p.course_code,
           COUNT(*)                                        AS finished_sessions,
           SUM(p.tracked_hours)                            AS points_total,
           SUM(LEAST(p.present_hours, p.tracked_hours))    AS points_present,
           ROUND(100.0 * SUM(LEAST(p.present_hours, p.tracked_hours)) / SUM(p.tracked_hours), 1)
                                                           AS attendance_pct,
           p.semester
    FROM per_lesson p
    JOIN students s ON s.student_id = p.student_id
    GROUP BY s.student_id, s.full_name, p.course_code, p.semester;
$$ LANGUAGE sql STABLE;

CREATE VIEW v_attendance_summary AS
SELECT * FROM attendance_summary(CURRENT_DATE);

CREATE VIEW v_at_risk_students AS
SELECT student_id, full_name, course_code, points_present, points_total, attendance_pct, semester
FROM v_attendance_summary
WHERE attendance_pct < 80
ORDER BY attendance_pct;

-- Same access rules as 06_portal.sql: only the API account uses these.
REVOKE EXECUTE ON FUNCTION attendance_summary(date) FROM PUBLIC;
REVOKE ALL ON v_attendance_summary, v_at_risk_students FROM PUBLIC;
DO $$
DECLARE client_role text;
BEGIN
    FOR client_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
        EXECUTE format('REVOKE EXECUTE ON FUNCTION attendance_summary(date) FROM %I', client_role);
        EXECUTE format('REVOKE ALL ON v_attendance_summary, v_at_risk_students FROM %I', client_role);
    END LOOP;
END;
$$;

COMMIT;
