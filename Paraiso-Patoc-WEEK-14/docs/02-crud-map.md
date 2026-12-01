# CRUD Map: Barangay Helpdesk

Roles: **Guest** (not logged in), **Resident**, **Staff** (Staff, Secretary, Kagawad), **Admin**.

## 1. CRUD map

| Table | C | R | U | D | Pages | Who |
|-------|---|---|---|---|-------|-----|
| resident | ✓ | ✓ | ✓ | – | register, profile, residents-list | Guest: C (register) · Resident: R, U own · Staff/Admin: R. Never deleted: complaints and requests reference it (`ON DELETE RESTRICT`), and it is kept as a record. |
| barangay_staff | ✓ | ✓ | ✓ | – | login, staff-list, staff-form | Admin: C, R, U (including `is_active`) · Staff: R own name in assign list. Deactivated with `is_active = 0`, not deleted, because history rows reference it. |
| complaint_category | ✓ | ✓ | ✓ | ✓ | categories (list + form in one page) | Admin: all · Resident: R (dropdown). Delete is refused by MySQL if a complaint uses the category. |
| request_type | ✓ | ✓ | ✓ | ✓ | request-types (list + form in one page) | Admin: all · Resident: R (dropdown with fee). Delete is refused if a request uses the type. |
| complaint | ✓ | ✓ | ✓ | – | complaint-form, my-complaints, complaints-list, complaint-view, search | Resident: C, R own, U own while status is Submitted · Staff: R all, U assign + status · Admin: all except D. Never deleted: use status Withdrawn/Rejected, kept as a record. |
| service_request | ✓ | ✓ | ✓ | – | request-form, my-requests, requests-list, request-view, search | Resident: C, R own, U own while Submitted · Staff: R all, U assign + status · Never deleted: use status Cancelled/Rejected, kept as a record. |
| respondent | ✓ | ✓ | ✓ | – | complaint-form (add respondent), respondents-list, respondent-form | Resident: C (while filing) · Staff: R, U · Never deleted: a link row may still point to it (`ON DELETE RESTRICT`). |
| complaint_respondent | ✓ | ✓ | ✓ | ✓ | complaint-form, complaint-view | Resident: C while filing · Staff: C, R, U involvement note, D (remove a wrongly added link). Only link table where D is safe: no other table depends on it. |
| complaint_status_history | ✓ | ✓ | – | – | complaint-view (history list + update-status form) | Staff: C (each status change, history_no +1) · Resident: R own · System: C row 1 on submit (`updated_by` = NULL, because no staff member is involved yet). Never updated or deleted: it is the audit trail, and editing it would rewrite history. |
| request_status_history | ✓ | ✓ | – | – | request-view (history list + update-status form) | Staff: C (each status change, history_no +1) · Resident: R own · System: C row 1 on submit (`updated_by` = NULL). Never updated or deleted: it is the audit trail, and editing it would rewrite history. |

## 2. Form fields for the two most important tables

### complaint (Add form, resident)

| Column | Form control | Required? |
|--------|--------------|-----------|
| complaint_id INT AUTO_INCREMENT | none (MySQL makes it; hidden field on Edit) | n/a |
| resident_id INT (FK) | none: taken from the logged-in session, not typed | n/a |
| category_id INT (FK → complaint_category) | `<select name="category_id">` filled from `complaint_category`: shows `category_name`, stores `category_id` | Yes * |
| assigned_staff_id INT NULL (FK → barangay_staff) | none on resident form. On staff `complaint-view`: `<select>` of active staff, first option "Unassigned" | No |
| complaint_title VARCHAR(150) | `<input type="text" maxlength="150">` | Yes * |
| complaint_description TEXT | `<textarea>` | Yes * |
| incident_location VARCHAR(255) | `<input type="text" maxlength="255">` | Yes * |
| incident_date DATE | `<input type="date">` (max = today) | Yes * |
| submission_date DATETIME DEFAULT CURRENT_TIMESTAMP | none (MySQL fills it) | n/a |
| current_status VARCHAR(30) DEFAULT 'Submitted' | none on Add; changed only through the staff update-status form | n/a |

Optional respondent block on the same form (saved to `respondent` + `complaint_respondent`): `respondent.first_name` (text, 50), `respondent.last_name` (text, 50), `respondent.contact_number` (`type="tel"`, 20), `respondent.address` (text, 255), `complaint_respondent.involvement_description` (text, 255). The whole block is optional, because a resident may not know the respondent (scenario 9). But if any respondent field is filled, `first_name` and `last_name` become required, because both columns are NOT NULL. `contact_number`, `address` and `involvement_description` stay optional.

### service_request (Add form, resident)

| Column | Form control | Required? |
|--------|--------------|-----------|
| request_id INT AUTO_INCREMENT | none (hidden field on Edit) | n/a |
| resident_id INT (FK) | none: taken from the logged-in session | n/a |
| request_type_id INT (FK → request_type) | `<select name="request_type_id">` filled from `request_type`: shows `request_type_name` (and the fee), stores `request_type_id` | Yes * |
| assigned_staff_id INT NULL (FK → barangay_staff) | none on resident form; `<select>` on staff `request-view` | No |
| purpose VARCHAR(255) | `<input type="text" maxlength="255">` | Yes * |
| submission_date DATETIME DEFAULT CURRENT_TIMESTAMP | none | n/a |
| completion_date DATETIME NULL | none: system sets it when status becomes Completed | n/a |
| current_status VARCHAR(30) DEFAULT 'Submitted' | none on Add | n/a |

## 3. Schema changes

| # | Change | Why |
|---|--------|-----|
| 1 | Added `resident.username` (VARCHAR(50), NOT NULL, UNIQUE) and `resident.password_hash` (VARCHAR(255), NOT NULL) | The system flow says residents register and log in, but `resident` had no login columns. Only staff could log in. |
| 2 | Added `complaint.current_status` and `service_request.current_status` (VARCHAR(30), NOT NULL, DEFAULT 'Submitted') | The status only existed in the history tables, so every list page and dashboard count would need a subquery for the latest row. The history tables stay as the audit trail; PHP updates `current_status` and inserts a history row in the same transaction. |
| 3 | Added `barangay_staff.is_active` (TINYINT(1), NOT NULL, DEFAULT 1) | Staff cannot be deleted (history rows reference them), so they are deactivated instead. |
| 4 | Added staff row 3 (Elena Ramos, role `Admin`) to `seed.sql`; seed rows now fill the new columns | The seed had no Admin, but the app needs one to manage categories, request types, and staff. No table structure changed for this. |
| 5 | Changed `complaint_status_history.updated_by` and `request_status_history.updated_by` from NOT NULL to NULL (still a foreign key to `barangay_staff`) | History row 1 is written by the system when a resident submits, before any staff member is involved, so there is no staff id to store. NULL means "submitted by the resident". Every later row is written by staff and always has `updated_by`. |
| 6 | Added more sample rows to `seed.sql` (6 complaints, 6 requests, 5 residents, 5 respondents) | The list page prototype needs at least 5 real rows. No table structure changed for this. |

Not changed, but to decide later: `status` values are plain text. The system flow adds Rejected, Withdrawn, and Cancelled as assumptions, so they are not enforced by a CHECK yet.
