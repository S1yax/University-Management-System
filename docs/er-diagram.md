# Реляционная модель данных и ER-диаграмма (Database Schema & ERD)
**Проект:** KBTU University Management System (UMS)  
**Команда:** Team 39  
**СУБД:** PostgreSQL 16+ / Supabase  
**Нормальная форма:** 3-я нормальная форма (3NF)  

---

## 1. ER-диаграмма сущностей (Mermaid ER Diagram)

```mermaid
erDiagram
    PORTAL_USERS ||--o| USER_CREDENTIALS : "has security profile"
    PORTAL_USERS ||--o{ PASSWORD_HISTORY : "retains previous hashes"
    PORTAL_USERS ||--o{ ENROLLMENTS : "registers into"
    PORTAL_USERS ||--o{ ATTENDANCE_RECORDS : "generates check-ins"
    PORTAL_USERS ||--o{ ATTESTATIONS : "receives grades"
    PORTAL_USERS ||--o{ AUDIT_LOGS : "triggers actions"
    PORTAL_USERS ||--o{ AFISHA_EVENTS : "organizes / attends"
    PORTAL_USERS ||--o{ NEWS_POSTS : "publishes"

    ROOMS ||--o{ CLASS_SESSIONS : "hosts"
    ROOMS ||--o{ AFISHA_EVENTS : "locates"

    COURSES ||--o{ CLASS_SESSIONS : "schedules weekly"
    COURSES ||--o{ ENROLLMENTS : "offers sections for"
    COURSES ||--o{ ATTESTATIONS : "evaluates scores"

    CLASS_SESSIONS ||--o{ ATTENDANCE_RECORDS : "records presence in slots 1-3"

    PORTAL_USERS {
        varchar user_id PK "UUID / u-1"
        varchar username UK "s_niyazkhan, t_issabek"
        varchar full_name "Ниязхан Сәния Берікқызы"
        varchar role "STUDENT, TEACHER, MANAGER, ADMIN"
        varchar email "s_niyazkhan@kbtu.kz"
        varchar student_id UK "24B031926"
        varchar faculty "SITE (ШИТиИ)"
        varchar major "6B06101 Информационные системы"
        int year_of_study "1..4"
        numeric gpa "2.81"
        varchar phone "+7 701 555 1926"
        timestamp created_at
    }

    USER_CREDENTIALS {
        varchar username PK, FK
        text password_hash "PBKDF2-SHA256"
        text salt "16-byte random Base64"
        int iterations "210000"
        int failed_attempts "0..5"
        timestamp locked_until "Null or lockout expiry"
        timestamp password_changed_at "Semester rotation date"
    }

    PASSWORD_HISTORY {
        bigserial history_id PK
        varchar username FK
        text password_hash
        text salt
        int iterations
        timestamp created_at
    }

    ROOMS {
        varchar room_id PK "room-301, room-442, room-204"
        varchar room_number "Hall 301, Aud 442"
        varchar building "Main Building, Tole Bi 59"
        int capacity "120"
        numeric latitude "43.255320"
        numeric longitude "76.943094"
        varchar wifi_bssid "KBTU-STUDENT-AP-301"
    }

    COURSES {
        varchar course_id PK "c-1, c-2"
        varchar course_code UK "INFT3107, CSCI2208"
        varchar course_title "Basics of Information Systems"
        int credits "3"
        int ects "5"
        varchar department "SITE"
        varchar instructor_id FK
        varchar semester "Fall 2026"
        int max_capacity "40"
    }

    CLASS_SESSIONS {
        varchar session_id PK "ses-1, ses-2"
        varchar course_code FK
        int session_number "1..15 (Week)"
        date session_date "2026-09-07"
        varchar day_of_week "Monday"
        time start_time "16:00"
        time end_time "19:00"
        varchar room_id FK
        int allowed_radius_m "150"
        numeric center_lat "43.255320"
        numeric center_lng "76.943094"
        varchar status "OPEN, CLOSED"
    }

    ENROLLMENTS {
        bigserial enrollment_id PK
        varchar student_id FK
        varchar course_code FK
        varchar semester "Fall 2026"
        varchar status "Approved, Pending, Dropped"
        timestamp enrolled_at
    }

    ATTENDANCE_RECORDS {
        bigserial attendance_id PK
        varchar session_id FK
        varchar student_id FK
        int hour_slot "1, 2, 3"
        timestamp check_in_time "2026-09-07 16:05:22"
        numeric gps_latitude "43.255318"
        numeric gps_longitude "76.943090"
        numeric distance_to_center_m "14.2"
        numeric accuracy_m "12.5"
        varchar verification_status "PRESENT, REJECTED, MANUAL_REVIEW, EXCUSED"
        varchar rejection_reason "RADIUS_EXCEEDED, CLOSED"
        boolean is_override "true / false"
        varchar override_by "Ainur Issabek"
        text override_reason "Защита проекта у доски"
    }

    ATTESTATIONS {
        bigserial attestation_id PK
        varchar student_id FK
        varchar course_code FK
        numeric attestation_1 "0.0 .. 30.0"
        numeric attestation_2 "0.0 .. 30.0"
        numeric final_exam "0.0 .. 40.0"
        numeric total_score "0.0 .. 100.0"
        varchar letter_grade "A, B+, B, C+, F"
        numeric gpa_points "0.0 .. 4.0"
    }

    AUDIT_LOGS {
        bigserial log_id PK
        timestamp timestamp "ISO 8601"
        varchar username FK
        varchar user_role "STUDENT, TEACHER, ADMIN"
        varchar action_type "CHECK_IN, OVERRIDE, LOCKOUT"
        text details "IP, device, distance, justification"
        varchar severity "INFO, WARNING, ERROR"
        varchar ip_address "10.20.14.88"
    }

    AFISHA_EVENTS {
        varchar event_id PK "ev-1, ev-2"
        varchar title "HackDay KBTU 2026"
        varchar organizer "ШИТиИ"
        date event_date "2026-12-05"
        varchar event_time "10:00 - 19:00"
        varchar location "Independence Hall"
        varchar category "Хакатон, Карьера"
        text description
        varchar price "Бесплатно"
        int capacity "120"
        int registered_count "84"
        boolean needs_volunteers "true / false"
        varchar created_by FK
    }

    NEWS_POSTS {
        varchar post_id PK "post-1, post-2"
        varchar title "Открыт набор в менторы"
        text content
        varchar tag "Новости, Набор, Итоги, Кастинг"
        varchar author "ШИТиИ"
        date post_date
        boolean is_pinned "true / false"
        int likes_count "42"
        int views_count "380"
        varchar created_by FK
    }
```

---

## 2. Словарь данных и спецификация таблиц (Data Dictionary)

### 2.1. Таблица `PORTAL_USERS` (Пользователи портала)
* **Назначение:** Мастер-таблица участников академического процесса КБТУ.
* **Первичный ключ:** `user_id` (VARCHAR(64)).
* **Уникальные индексы:** `username` (например `s_niyazkhan`), `student_id` (например `24B031926`).
* **Ограничение ролей:** `CHECK (role IN ('STUDENT', 'TEACHER', 'MANAGER', 'ADMIN'))`.

### 2.2. Таблица `ATTENDANCE_RECORDS` (Посещаемость по часам)
* **Назначение:** Фиксация каждого факта чекина в разрезе 1, 2 и 3 академического часа.
* **Составной уникальный ключ защиты от дублей:**
  ```sql
  CONSTRAINT uq_session_student_hour UNIQUE (session_id, student_id, hour_slot)
  ```
  *Гарантирует, что студент не сможет повторно отметиться за один и тот же час занятия.*
* **Поля координат и метрик:**
  * `gps_latitude`, `gps_longitude`: координаты точки отметки (NUMERIC(10, 7)).
  * `distance_to_center_m`: вычисленное расстояние до центроида (NUMERIC(6, 2)).
  * `accuracy_m`: радиус неопределенности мобильного GPS (NUMERIC(6, 2)).
* **Статусы верификации:** `CHECK (verification_status IN ('PRESENT', 'REJECTED', 'MANUAL_REVIEW', 'EXCUSED'))`.

### 2.3. Таблица `ROOMS` (Аудиторный фонд кампуса КБТУ)
* **Назначение:** Координатная привязка лекционных залов и лабораторий.
* **Эталонные центроиды кампуса (Толе би, 59):**
  * `Hall 301`: `latitude = 43.255320`, `longitude = 76.943094`.
  * `Auditorium 442`: `latitude = 43.255410`, `longitude = 76.943180`.
  * `Computer Lab 204`: `latitude = 43.255280`, `longitude = 76.942950`.

### 2.4. Таблицы безопасности: `USER_CREDENTIALS` и `PASSWORD_HISTORY`
* **Соответствие стандарту NIST SP 800-63B:**
  * Пароли в открытом виде **никогда не сохраняются**.
  * Алгоритм хеширования: `PBKDF2-SHA256` с индивидуальной 16-байтовой солью и 210 000 итераций.
  * `PASSWORD_HISTORY`: хранит хеши 2 предыдущих паролей пользователя. При смене пароля триггер запрещает повторное использование последних 3 паролей.
  * Брутфорс-защита: счетчик `failed_attempts` увеличивается при ошибке; на 5-й раз взводится тайм-аут `locked_until = now() + interval '30 seconds'`.

### 2.5. Таблица `AUDIT_LOGS` (Неизменяемый журнал аудита)
* **Назначение:** Юридически значимый журнал всех критических действий.
* **Принцип:** Только операция `INSERT` (запрещены `UPDATE` и `DELETE` на уровне прав роли базы данных).
* **Фиксируемые события:**
  * `CHECK_IN_SUCCESS`, `CHECK_IN_REJECTED` (с указанием расстояния в метрах).
  * `MANUAL_OVERRIDE` (ФИО преподавателя, целевой статус, обязательный текст обоснования).
  * `EARLY_WARNING_SENT` (дата отправки предупреждения студенту $< 80\%$).
  * `ACCOUNT_LOCKED`, `PASSWORD_CHANGED`.

---

## 3. Обоснование третьей нормальной формы (3NF)

1. **1NF (Первая нормальная форма):**
   * Все атрибуты атомарны (отсутствуют массивы или повторяющиеся группы столбцов типа `phone_1`, `phone_2`).
   * Каждая строка однозначно идентифицируется первичным ключом.
2. **2NF (Вторая нормальная форма):**
   * Устранены частичные функциональные зависимости от составных ключей. Все неключевые поля зависят от первичного ключа целиком.
3. **3NF (Третья нормальная форма):**
   * Устранены транзитивные зависимости. Например, в `ATTENDANCE_RECORDS` хранится только внешний ключ `session_id`, а не дублируются название курса, преподаватель или аудитория (они извлекаются через `JOIN class_sessions JOIN courses`).

---

## 4. Индексы производительности

Для обеспечения отклика API $< 20$ мс при одновременной отметке 500+ студентов настроены B-Tree индексы:
```sql
CREATE INDEX idx_attendance_session ON attendance_records (session_id);
CREATE INDEX idx_attendance_student ON attendance_records (student_id);
CREATE INDEX idx_attendance_status  ON attendance_records (verification_status);
CREATE INDEX idx_audit_timestamp    ON audit_logs (timestamp DESC);
CREATE INDEX idx_audit_username     ON audit_logs (username);
CREATE INDEX idx_sessions_date_time ON class_sessions (session_date, start_time, end_time);
```
