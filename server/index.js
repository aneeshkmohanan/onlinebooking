import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "appointments.json");

app.use(cors());
app.use(express.json());

const doctors = [
  { id: "doc-1", name: "Dr. Meera Nair", specialty: "General Medicine", experience: "12 years", fee: 500, color: "#dff3ed", initials: "MN", days: [1,2,3,4,5,6], times: ["09:00", "10:00", "11:30", "16:00"] },
  { id: "doc-2", name: "Dr. Rahul Menon", specialty: "Cardiology", experience: "15 years", fee: 800, color: "#e8e8ff", initials: "RM", days: [1,2,3,4,5], times: ["09:30", "11:00", "14:30", "17:00"] },
  { id: "doc-3", name: "Dr. Anjali Varma", specialty: "Paediatrics", experience: "9 years", fee: 600, color: "#fff0df", initials: "AV", days: [1,2,3,4,5,6], times: ["10:00", "11:00", "15:00", "16:30"] },
  { id: "doc-4", name: "Dr. Faisal K", specialty: "Orthopaedics", experience: "11 years", fee: 700, color: "#fce7ef", initials: "FK", days: [1,2,3,4,5,6], times: ["09:00", "12:00", "15:30", "17:00"] }
];

async function readAppointments() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try { return JSON.parse(await fs.readFile(DATA_FILE, "utf8")); }
  catch { await fs.writeFile(DATA_FILE, "[]"); return []; }
}
async function writeAppointments(items) {
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2));
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/doctors", (_req, res) => res.json(doctors));

app.get("/api/appointments", async (_req, res) => {
  const items = await readAppointments();
  res.json(items.sort((a,b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)));
});

app.post("/api/appointments", async (req, res) => {
  const { patientName, phone, email, doctorId, date, time, reason } = req.body;
  if (![patientName, phone, doctorId, date, time].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "Please complete all required fields." });
  }
  if (!/^[0-9+()\\-\\s]{7,18}$/.test(phone.trim())) {
    return res.status(400).json({ message: "Please enter a valid phone number." });
  }
  const doctor = doctors.find(d => d.id === doctorId);
  if (!doctor) return res.status(400).json({ message: "Please select a valid doctor." });
  const selected = new Date(`${date}T00:00:00`);
  const today = new Date(); today.setHours(0,0,0,0);
  if (Number.isNaN(selected.getTime()) || selected < today) {
    return res.status(400).json({ message: "Appointment date cannot be in the past." });
  }
  if (!doctor.times.includes(time)) return res.status(400).json({ message: "That time is not offered by this doctor." });
  const items = await readAppointments();
  const conflict = items.some(a => a.doctorId === doctorId && a.date === date && a.time === time && a.status !== "Cancelled");
  if (conflict) return res.status(409).json({ message: "This slot has just been booked. Please choose another time." });

  const appointment = {
    id: `APT-${Date.now().toString(36).toUpperCase()}`,
    patientName: patientName.trim(), phone: phone.trim(),
    email: (email || "").trim(), doctorId, doctorName: doctor.name,
    specialty: doctor.specialty, fee: doctor.fee, date, time,
    reason: (reason || "").trim(), status: "Confirmed",
    createdAt: new Date().toISOString()
  };
  items.push(appointment);
  await writeAppointments(items);
  res.status(201).json(appointment);
});

app.patch("/api/appointments/:id/cancel", async (req, res) => {
  const items = await readAppointments();
  const item = items.find(a => a.id === req.params.id);
  if (!item) return res.status(404).json({ message: "Appointment not found." });
  item.status = "Cancelled";
  await writeAppointments(items);
  res.json(item);
});

app.listen(PORT, () => console.log(`Appointment API running at http://localhost:${PORT}`));