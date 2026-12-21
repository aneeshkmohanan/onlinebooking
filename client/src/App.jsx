import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Clock3, HeartPulse, Menu, Search, ShieldCheck, Stethoscope, Users, X } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const today = new Date().toISOString().slice(0,10);
const prettyDate = value => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const prettyTime = value => new Date(`2000-01-01T${value}`).toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"});

export default function App() {
  const [doctors,setDoctors] = useState([]);
  const [appointments,setAppointments] = useState([]);
  const [search,setSearch] = useState("");
  const [specialty,setSpecialty] = useState("All specialties");
  const [selected,setSelected] = useState(null);
  const [form,setForm] = useState({patientName:"",phone:"",email:"",date:today,time:"",reason:""});
  const [notice,setNotice] = useState(null);
  const [busy,setBusy] = useState(false);
  const [showAppointments,setShowAppointments] = useState(false);

  async function load() {
    try {
      const [d,a] = await Promise.all([fetch(`${API}/doctors`),fetch(`${API}/appointments`)]);
      if (!d.ok || !a.ok) throw new Error("API unavailable");
      setDoctors(await d.json()); setAppointments(await a.json());
    } catch { setNotice({type:"error",text:"Cannot connect to the server. Start the Node.js API and refresh this page."}); }
  }
  useEffect(()=>{ load(); },[]);
  const specialties = useMemo(()=>["All specialties",...new Set(doctors.map(d=>d.specialty))],[doctors]);
  const filtered = doctors.filter(d => (specialty==="All specialties" || d.specialty===specialty) && `${d.name} ${d.specialty}`.toLowerCase().includes(search.toLowerCase()));
  const booked = appointments.filter(a=>a.status!=="Cancelled");

  function chooseDoctor(doctor) {
    setSelected(doctor); setForm(f=>({...f,time:""})); setNotice(null);
    setTimeout(()=>document.getElementById("booking")?.scrollIntoView({behavior:"smooth",block:"start"}),50);
  }
  async function submit(e) {
    e.preventDefault(); if (!selected) return;
    setBusy(true); setNotice(null);
    try {
      const response = await fetch(`${API}/appointments`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,doctorId:selected.id})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Booking failed.");
      setNotice({type:"success",text:`Appointment confirmed. Your reference is ${data.id}.`});
      setAppointments(a=>[...a,data]); setForm({patientName:"",phone:"",email:"",date:today,time:"",reason:""});
      setSelected(null);
    } catch(err) { setNotice({type:"error",text:err.message}); }
    finally { setBusy(false); }
  }
  async function cancel(id) {
    if (!confirm("Cancel this appointment?")) return;
    const response = await fetch(`${API}/appointments/${id}/cancel`,{method:"PATCH"});
    const data = await response.json();
    if(response.ok) setAppointments(a=>a.map(x=>x.id===id?data:x));
  }
  const slots = selected ? selected.times.filter(t=>!appointments.some(a=>a.doctorId===selected.id&&a.date===form.date&&a.time===t&&a.status!=="Cancelled")) : [];

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><HeartPulse size={22}/></span><span>care<span>point</span><small>HOSPITAL & CLINIC</small></span></a>
      <nav><a href="#doctors">Find a doctor</a><a href="#how">How it works</a><button className="nav-appointment" onClick={()=>setShowAppointments(true)}>My appointments <span>{booked.length}</span></button></nav>
      <button className="mobile-menu" onClick={()=>setShowAppointments(true)} aria-label="Open appointments"><Menu/></button>
    </header>

    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> YOUR HEALTH, OUR PRIORITY</div><h1>Healthcare made<br/><em>simple for you.</em></h1><p>Find the right specialist and book your hospital appointment in just a few clicks. Quality care starts here.</p>
        <div className="hero-actions"><a className="primary-btn" href="#doctors">Book an appointment <ArrowRight size={17}/></a><div className="trust"><ShieldCheck size={19}/><span>Easy & secure booking</span></div></div>
        <div className="hero-stats"><div><b>{doctors.length ? `${doctors.length}+` : "—"}</b><small>Specialists</small></div><div><b>6 days</b><small>Weekly availability</small></div><div><b>Easy</b><small>Online booking</small></div></div>
      </div><div className="hero-art"><div className="art-circle"></div><div className="doctor-illustration"><div className="doc-head"><div className="hair"></div><div className="face"><i/><i/><b/></div></div><div className="doc-body"><div className="coat"><span>+</span></div><div className="steth"><i/></div></div></div><div className="floating-card availability"><span className="float-icon"><CalendarDays size={18}/></span><div><b>Appointments open</b><small>Choose a convenient slot</small></div></div><div className="floating-card care"><span className="care-heart"><HeartPulse size={19}/></span><div><b>Care you can trust</b><small>Here for your wellbeing</small></div></div><div className="hero-dots">✳</div></div></section>

      <section className="quick-strip"><div><span className="quick-icon"><Stethoscope/></span><p><b>Expert doctors</b><small>Experienced specialists</small></p></div><div><span className="quick-icon"><Clock3/></span><p><b>Flexible timings</b><small>Pick a suitable slot</small></p></div><div><span className="quick-icon"><ShieldCheck/></span><p><b>Simple booking</b><small>Quick and convenient</small></p></div><div><span className="quick-icon"><Users/></span><p><b>Patient first</b><small>Care at every step</small></p></div></section>

      <section className="doctors-section" id="doctors"><div className="section-heading"><div><div className="eyebrow">OUR MEDICAL TEAM</div><h2>Meet our specialists</h2><p>Choose a doctor who understands your healthcare needs.</p></div><div className="doctor-count"><b>{filtered.length.toString().padStart(2,"0")}</b><span>DOCTORS AVAILABLE</span></div></div>
        <div className="filters"><label className="searchbox"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search doctor or specialty"/></label><select value={specialty} onChange={e=>setSpecialty(e.target.value)}>{specialties.map(s=><option key={s}>{s}</option>)}</select></div>
        <div className="doctor-grid">{filtered.map(d=><article className="doctor-card" key={d.id}><div className="doctor-top"><div className="avatar" style={{background:d.color}}><span>{d.initials}</span><i/></div><span className="available-tag"><i/> Available</span></div><h3>{d.name}</h3><p className="specialty">{d.specialty}</p><div className="doctor-meta"><span><Activity size={15}/> {d.experience} experience</span><span className="fee">₹{d.fee} <small>/ visit</small></span></div><div className="card-line"/><div className="days">MON – SAT <span>•</span> By appointment</div><button className="book-btn" onClick={()=>chooseDoctor(d)}>Book appointment <ArrowRight size={16}/></button></article>)}</div>
        {filtered.length===0&&<div className="empty">No doctors match your search. Try another specialty.</div>}
      </section>

      <section className="booking-section" id="booking"><div className="booking-intro"><div className="eyebrow">TAKE THE NEXT STEP</div><h2>Let's get you<br/><em>feeling better.</em></h2><p>Complete the form to request your appointment. Our team will be ready to welcome you.</p><div className="booking-note"><ShieldCheck/><span>Your information is used to manage this demo booking only.</span></div></div>
        <div className="booking-panel"><div className="panel-heading"><div><span className="step">01 / BOOKING DETAILS</span><h3>Book your visit</h3></div><CalendarDays size={23}/></div>
          {notice&&<div className={`notice ${notice.type}`}>{notice.type==="success"?<CheckCircle2 size={18}/>:<X size={18}/>} {notice.text}</div>}
          <form onSubmit={submit}>
            <label className="field-label">Selected doctor</label>
            {selected?<div className="selected-doctor"><div className="mini-avatar" style={{background:selected.color}}>{selected.initials}</div><div><b>{selected.name}</b><small>{selected.specialty} · ₹{selected.fee}</small></div><button type="button" onClick={()=>setSelected(null)} aria-label="Change doctor"><X size={17}/></button></div>:<a className="select-doctor" href="#doctors">Choose a doctor from the list <ArrowRight size={16}/></a>}
            <div className="form-grid"><label><span>Patient full name *</span><input required value={form.patientName} onChange={e=>setForm({...form,patientName:e.target.value})} placeholder="Enter patient name"/></label><label><span>Phone number *</span><input required type="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91 98765 43210"/></label><label><span>Email address</span><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="name@example.com"/></label><label><span>Appointment date *</span><input required type="date" min={today} value={form.date} onChange={e=>setForm({...form,date:e.target.value,time:""})}/></label></div>
            <label className="field-label slot-label">Available time *</label><div className="time-slots">{selected?slots.map(t=><button type="button" className={form.time===t?"slot active":"slot"} key={t} onClick={()=>setForm({...form,time:t})}>{prettyTime(t)}</button>):<span className="slot-hint">Select a doctor to view available slots.</span>}{selected&&slots.length===0&&<span className="slot-hint">No slots left for this date. Please select another date.</span>}</div>
            <label className="reason-field"><span>Reason for visit (optional)</span><textarea rows="2" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="Briefly describe your concern"/></label>
            <button className="submit-btn" disabled={!selected||!form.time||busy}>{busy?"Submitting...":"Confirm appointment"} <ArrowRight size={17}/></button><p className="form-foot">By booking, you acknowledge this is an appointment request for the demo application.</p>
          </form>
        </div>
      </section>
      <section className="how-section" id="how"><div className="eyebrow">A FEW SIMPLE STEPS</div><h2>Care is just a few clicks away.</h2><div className="steps"><div><b>01</b><span><Search/></span><h3>Find your doctor</h3><p>Browse our specialists and choose the right care.</p></div><div><b>02</b><span><CalendarDays/></span><h3>Pick a time</h3><p>Select a date and an available appointment slot.</p></div><div><b>03</b><span><CheckCircle2/></span><h3>You're booked</h3><p>See your booking reference in the confirmation.</p></div></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-icon"><HeartPulse size={20}/></span><span>care<span>point</span><small>HOSPITAL & CLINIC</small></span></a><p>Thoughtful care. Better health. <span>© 2026 CarePoint Demo</span></p></footer>
    {showAppointments&&<div className="modal-backdrop" onClick={()=>setShowAppointments(false)}><div className="appointments-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="step">YOUR BOOKINGS</span><h2>My appointments</h2></div><button onClick={()=>setShowAppointments(false)}><X/></button></div>{appointments.length===0?<div className="empty">You don't have any appointments yet.</div>:<div className="appointment-list">{[...appointments].reverse().map(a=><div className="appointment-item" key={a.id}><div className="appointment-date"><b>{new Date(`${a.date}T00:00:00`).getDate()}</b><small>{new Date(`${a.date}T00:00:00`).toLocaleDateString("en-IN",{month:"short"})}</small></div><div className="appointment-info"><b>{a.patientName}</b><span>{a.doctorName} · {a.specialty}</span><small>{prettyDate(a.date)} at {prettyTime(a.time)} · {a.id}</small></div><div className="appointment-status"><span className={a.status==="Cancelled"?"cancelled":"confirmed"}>{a.status}</span>{a.status!=="Cancelled"&&<button onClick={()=>cancel(a.id)}>Cancel</button>}</div></div>)}</div>}</div></div>}
  </div>;
}