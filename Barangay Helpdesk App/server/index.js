import express from "express";
import cors from "cors";
import "dotenv/config";
import { pool } from "./db.js";
import { validateComplaint, isValidId } from "./validate.js";

const app = express();

// CORS: only these websites may call the API from a browser.
// localhost:5173 is always allowed; add your Vercel client URL in CLIENT_URL.
const allowedOrigins = ["http://localhost:5173", ...(process.env.CLIENT_URL || "").split(",")]
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// ---------- helpers ----------

// Wraps a route so a crash becomes a short 500 message (details only go to the server log).
const handle = (fn, failMessage) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err);
    if (err.code === "23503") {
      // foreign key points to a row that does not exist
      return res.status(400).json({ error: "Please fix the highlighted fields", errors: ["Selected category, resident or staff does not exist"], fields: {} });
    }
    res.status(500).json({ error: failMessage });
  }
};

function sendInvalid(res, fields) {
  res.status(400).json({ error: "Please fix the highlighted fields", errors: Object.values(fields), fields });
}

function clean(body) {
  return {
    categoryId: Number(body.category_id),
    residentId: Number(body.resident_id),
    staffId: body.assigned_staff_id ? Number(body.assigned_staff_id) : null,
    title: String(body.complaint_title).trim(),
    description: String(body.complaint_description).trim(),
    location: String(body.incident_location).trim(),
    date: body.incident_date,
    status: body.current_status,
    remarks: String(body.remarks ?? "").trim() || null,
  };
}

// ---------- routes ----------

app.get("/", (req, res) => res.json({ name: "Barangay Helpdesk API", try: "/api/complaints" }));
app.get("/api/health", (req, res) => res.json({ ok: true }));

// Lookups (read only)
app.get("/api/categories", handle(async (req, res) => {
  const { rows } = await pool.query("SELECT category_id, category_name FROM complaint_category ORDER BY category_name");
  res.json(rows);
}, "Could not load categories"));

app.get("/api/residents", handle(async (req, res) => {
  const { rows } = await pool.query(
    "SELECT resident_id, first_name || ' ' || last_name AS full_name FROM resident ORDER BY last_name, first_name"
  );
  res.json(rows);
}, "Could not load residents"));

app.get("/api/staff", handle(async (req, res) => {
  const { rows } = await pool.query(
    "SELECT staff_id, first_name || ' ' || last_name AS full_name FROM barangay_staff WHERE is_active = TRUE ORDER BY last_name"
  );
  res.json(rows);
}, "Could not load staff"));

// GET /api/complaints?q=&status=&category_id=   -> list, newest first
app.get("/api/complaints", handle(async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const status = String(req.query.status ?? "");
  const categoryId = String(req.query.category_id ?? "");

  // Only fixed text goes into the SQL; every user value goes through $1, $2... placeholders.
  const where = [];
  const values = [];
  if (q) {
    const like = values.push(`%${q}%`);
    const exact = values.push(q);
    where.push(`(c.complaint_title ILIKE $${like} OR r.first_name ILIKE $${like} OR r.last_name ILIKE $${like} OR c.complaint_id::text = $${exact})`);
  }
  if (status) where.push(`c.current_status = $${values.push(status)}`);
  if (isValidId(categoryId)) where.push(`c.category_id = $${values.push(Number(categoryId))}`);

  const { rows } = await pool.query(
    `SELECT c.complaint_id, c.complaint_title, c.current_status, c.submission_date,
            cat.category_name,
            r.first_name || ' ' || r.last_name AS resident_name,
            s.last_name AS assigned_to
     FROM complaint c
     JOIN complaint_category cat ON cat.category_id = c.category_id
     JOIN resident r ON r.resident_id = c.resident_id
     LEFT JOIN barangay_staff s ON s.staff_id = c.assigned_staff_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY c.submission_date DESC, c.complaint_id DESC`,
    values
  );
  res.json(rows);
}, "Could not load complaints"));

// GET /api/complaints/:id -> one complaint with its status history
app.get("/api/complaints/:id", handle(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ error: "Complaint not found" });

  const found = await pool.query(
    `SELECT c.*, cat.category_name,
            r.first_name || ' ' || r.last_name AS resident_name, r.house_number, r.street, r.purok,
            s.first_name || ' ' || s.last_name AS assigned_name
     FROM complaint c
     JOIN complaint_category cat ON cat.category_id = c.category_id
     JOIN resident r ON r.resident_id = c.resident_id
     LEFT JOIN barangay_staff s ON s.staff_id = c.assigned_staff_id
     WHERE c.complaint_id = $1`,
    [req.params.id]
  );
  if (found.rowCount === 0) return res.status(404).json({ error: "Complaint not found" });

  const history = await pool.query(
    `SELECT h.history_no, h.status, h.remarks, h.status_date, s.last_name AS updated_by_name
     FROM complaint_status_history h
     LEFT JOIN barangay_staff s ON s.staff_id = h.updated_by
     WHERE h.complaint_id = $1
     ORDER BY h.history_no`,
    [req.params.id]
  );
  res.json({ ...found.rows[0], history: history.rows });
}, "Could not load the complaint"));

// POST /api/complaints -> create (complaint + history row 1 in one transaction)
app.post("/api/complaints", handle(async (req, res) => {
  const fields = validateComplaint(req.body);
  if (Object.keys(fields).length) return sendInvalid(res, fields);
  const v = clean(req.body);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO complaint (resident_id, category_id, assigned_staff_id, complaint_title, complaint_description, incident_location, incident_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [v.residentId, v.categoryId, v.staffId, v.title, v.description, v.location, v.date]
    );
    // history row 1 is written by the system, so updated_by is NULL
    await client.query(
      `INSERT INTO complaint_status_history (complaint_id, history_no, status, remarks, updated_by)
       VALUES ($1, 1, 'Submitted', 'Complaint received', NULL)`,
      [rows[0].complaint_id]
    );
    await client.query("COMMIT");
    res.status(201).json(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}, "Could not save the complaint"));

// PUT /api/complaints/:id -> update; if the status changed, add a history row
app.put("/api/complaints/:id", handle(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id", errors: ["invalid id"], fields: {} });
  const fields = validateComplaint(req.body, { isUpdate: true });
  if (Object.keys(fields).length) return sendInvalid(res, fields);
  const v = clean(req.body);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const old = await client.query("SELECT current_status FROM complaint WHERE complaint_id = $1 FOR UPDATE", [req.params.id]);
    if (old.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Complaint not found" });
    }
    const { rows } = await client.query(
      `UPDATE complaint
       SET category_id = $1, assigned_staff_id = $2, complaint_title = $3, complaint_description = $4,
           incident_location = $5, incident_date = $6, current_status = $7
       WHERE complaint_id = $8
       RETURNING *`,
      [v.categoryId, v.staffId, v.title, v.description, v.location, v.date, v.status, req.params.id]
    );
    if (v.status !== old.rows[0].current_status) {
      // No login yet, so "updated by" is the assigned staff member (or NULL).
      await client.query(
        `INSERT INTO complaint_status_history (complaint_id, history_no, status, remarks, updated_by)
         VALUES ($1, (SELECT COALESCE(MAX(history_no), 0) + 1 FROM complaint_status_history WHERE complaint_id = $1), $2, $3, $4)`,
        [req.params.id, v.status, v.remarks ?? "Status updated", v.staffId]
      );
    }
    await client.query("COMMIT");
    res.json(rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}, "Could not update the complaint"));

// DELETE /api/complaints/:id -> 204 (its history and respondent links are removed by ON DELETE CASCADE)
app.delete("/api/complaints/:id", handle(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(400).json({ error: "Invalid id", errors: ["invalid id"], fields: {} });
  const result = await pool.query("DELETE FROM complaint WHERE complaint_id = $1", [req.params.id]);
  if (result.rowCount === 0) return res.status(404).json({ error: "Complaint not found" });
  res.status(204).end();
}, "Could not delete the complaint"));

// ---------- start ----------
// On your laptop: run a normal server. On Vercel: just export the app.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
