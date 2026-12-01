# Project Brief: Barangay Helpdesk

## 1. The problem
Residents of a barangay have to go to the barangay hall to file complaints or ask for documents like clearances and certificates. They cannot see if their case is moving, and staff track cases on paper or by memory. Barangay Helpdesk puts complaints, document requests, and their status history in one web app.

## 2. Users and what they need to do
| User role | What they need to do in the app |
|-----------|---------------------------------|
| Guest (not logged in) | Read what the helpdesk offers, register an account, log in |
| Resident | File a complaint, request a document, see the fee, track the status and history of their own records |
| Barangay Staff (Staff, Secretary, Kagawad) | Review the queue, assign a staff member, update status with remarks, search records |
| Admin | Everything staff can do, plus manage staff accounts, complaint categories, and request types |

## 3. The database behind it
Database: `barangay_helpdesk` · 10 tables

- `resident`: people living in the barangay who file complaints and requests.
- `barangay_staff`: officials and staff who log in, handle cases, and update status.
- `complaint_category`: lookup list of complaint types (Noise, Property Dispute, Peace and Order).
- `complaint`: one complaint filed by a resident, with title, description, location, and incident date.
- `respondent`: people a complaint is filed against (or who are involved).
- `complaint_respondent`: links complaints to respondents, with a note on each person's involvement.
- `complaint_status_history`: every status change of a complaint, with remarks, who changed it, and when.
- `request_type`: lookup list of documents a resident can request, each with a processing fee.
- `service_request`: one document request, with purpose, submission date, and completion date.
- `request_status_history`: every status change of a service request, with remarks, who changed it, and when.

## 4. Must-have features (for the final project)
1. Register and log in as a resident or staff member (`resident`, `barangay_staff`).
2. File a complaint with a category, details, and optional respondents (`complaint`, `complaint_category`, `respondent`, `complaint_respondent`).
3. Request a barangay document and show its fee (`service_request`, `request_type`).
4. Track my complaints and requests with the full status history (`complaint_status_history`, `request_status_history`).
5. Assign a staff member and update the status with remarks (`complaint`, `service_request`, both history tables, `barangay_staff`).
6. Search records by ID, resident name, status, category, or date (`complaint`, `service_request`, `resident`).

## 5. Nice-to-have features (only if there's time)
1. Show dashboard counts of pending, ongoing, and completed items.
2. Flag items that stay pending for more than 7 days.
3. Let a resident withdraw a complaint or cancel a request while it is still "Submitted".

## 6. Similar apps I looked at
- SeeClickFix (citizen issue reporting): borrow the status tracker where a reporter can see each update on their report.
- Help desk ticket tools like Zendesk: borrow the staff queue with an "assigned to" column and a filter by status.
