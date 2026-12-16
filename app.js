/* NagarPulse Civic: clickable demo (sample data, stored in this browser only) */
(function () {
"use strict";

const KEY = "nagarpulse-demo-v1";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const H = 36e5;
const CENTER = [17.2168, 78.5163];

/* ---------- reference data ---------- */
const CATS = {
  pothole:     { name: "Pothole / damaged road", short: "Pothole", color: "#163a73", soft: "#e6edf8", dept: "Engineering (Roads)", sla: 72, pilot: true, ic: "road" },
  garbage:     { name: "Garbage pile-up", short: "Garbage", color: "#2e9b45", soft: "#e3f3e6", dept: "Sanitation (SFA)", sla: 24, pilot: true, ic: "trash" },
  streetlight: { name: "Streetlight not working", short: "Streetlight", color: "#a06a00", soft: "#fdf2d6", dept: "Electrical", sla: 48, ic: "bulb" },
  drain:       { name: "Blocked drain / sewage", short: "Drain", color: "#6650a8", soft: "#ece8f6", dept: "Engineering (Drainage)", sla: 48, ic: "drop" },
  water:       { name: "Water leakage", short: "Water leak", color: "#1f7fb0", soft: "#e2f1f8", dept: "HMWSSB (Water Board)", sla: 24, ic: "tap" },
  other:       { name: "Something else", short: "Other", color: "#5b6576", soft: "#eef0f3", dept: "Ward office", sla: 72, ic: "dots" }
};
const DEPTS = ["Engineering (Roads)", "Sanitation (SFA)", "Electrical", "Engineering (Drainage)", "HMWSSB (Water Board)", "Ward office"];
const AREAS = [
  { name: "Jalpally Main Road", ll: [17.2181, 78.5139] },
  { name: "Near Jalpally Lake", ll: [17.2228, 78.5205] },
  { name: "Erragunta", ll: [17.2109, 78.5122] },
  { name: "Pahadi Shareef Road", ll: [17.2122, 78.5228] },
  { name: "Municipal Office Lane", ll: [17.2160, 78.5175] },
  { name: "Green Valley Colony", ll: [17.2201, 78.5108] }
];
const RWA_AREA = "Green Valley Colony";
const LEVELS = ["Ward office", "Circle Deputy Commissioner", "Zonal Commissioner"];
const STATUS = {
  submitted:    { label: "Submitted", chip: "navy", step: 1 },
  acknowledged: { label: "Acknowledged", chip: "navy", step: 2 },
  assigned:     { label: "In progress", chip: "violet", step: 3 },
  reopened:     { label: "Reopened", chip: "saffron", step: 3 },
  done:         { label: "Awaiting confirmation", chip: "amber", step: 4 },
  verified:     { label: "Verified fixed", chip: "green", step: 5 }
};
const MAJOR = new Set(["submitted", "assigned", "done", "escalated", "verified", "reopened", "merged"]);

/* ---------- illustrated sample photos ---------- */
function scene(cat, fixed) {
  const sky = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cat === "streetlight" && !fixed ? "#1d2440" : cat === "streetlight" ? "#2a3561" : "#bfe0f2"}"/><stop offset="1" stop-color="${cat === "streetlight" ? "#3b4670" : "#eaf5fb"}"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/>`;
  const bld = `<g opacity=".55"><rect x="10" y="60" width="50" height="70" fill="#c9cdd6"/><rect x="66" y="40" width="40" height="90" fill="#b9bfcb"/><rect x="230" y="50" width="44" height="80" fill="#c9cdd6"/><rect x="278" y="70" width="40" height="60" fill="#b9bfcb"/></g>`;
  const road = `<path d="M0 130 H320 V200 H0Z" fill="#6f7480"/><path d="M0 130 H320" stroke="#9aa0aa" stroke-width="4"/><g stroke="#f4f4f4" stroke-width="4" stroke-dasharray="22 18"><path d="M0 168 H320"/></g>`;
  let fg = "";
  if (cat === "pothole") fg = fixed
    ? `<ellipse cx="160" cy="168" rx="58" ry="16" fill="#3e424a"/><ellipse cx="160" cy="168" rx="58" ry="16" fill="none" stroke="#2c2f35" stroke-width="2"/>`
    : `<ellipse cx="160" cy="170" rx="56" ry="18" fill="#3a3326"/><ellipse cx="160" cy="173" rx="42" ry="11" fill="#7c8fa3" opacity=".8"/><path d="M104 166 l-14 -6 M216 168 l16 -5 M150 152 l-6 -10 M182 186 l8 8" stroke="#3a3326" stroke-width="3"/><circle cx="120" cy="184" r="4" fill="#57524a"/><circle cx="205" cy="158" r="3" fill="#57524a"/>`;
  else if (cat === "garbage") fg = fixed
    ? `<rect x="196" y="100" width="40" height="50" rx="4" fill="#2e9b45"/><rect x="192" y="94" width="48" height="10" rx="3" fill="#23833a"/><rect x="246" y="100" width="40" height="50" rx="4" fill="#1f7fb0"/><rect x="242" y="94" width="48" height="10" rx="3" fill="#18688f"/><text x="216" y="130" font-size="12" fill="#fff" text-anchor="middle" font-family="sans-serif" font-weight="700">WET</text><text x="266" y="130" font-size="12" fill="#fff" text-anchor="middle" font-family="sans-serif" font-weight="700">DRY</text>`
    : `<path d="M90 150 q30 -60 70 -42 q30 -30 60 6 q34 4 34 36z" fill="#6b5b3e"/><circle cx="120" cy="128" r="16" fill="#3c3c3c"/><circle cx="168" cy="112" r="20" fill="#2a5d3a"/><rect x="190" y="118" width="22" height="16" fill="#e0e0e0" transform="rotate(-14 200 126)"/><circle cx="222" cy="132" r="13" fill="#4a4a8a"/><rect x="140" y="130" width="18" height="12" fill="#d8a54a"/><path d="M60 150 q8 -16 18 -2" stroke="#4b3b2a" stroke-width="5" fill="none"/><path d="M200 90 q6 -14 0 -26 M214 92 q8 -12 2 -24" stroke="#9aa0aa" stroke-width="2" fill="none" opacity=".7"/>`;
  else if (cat === "streetlight") fg = `<rect x="150" y="40" width="6" height="100" fill="#5c6270"/><path d="M153 44 q0 -14 30 -14 h10" stroke="#5c6270" stroke-width="6" fill="none"/><rect x="186" y="26" width="26" height="10" rx="3" fill="#3b3f48"/>` + (fixed
    ? `<path d="M188 36 L150 140 H250 L210 36z" fill="#ffe7a1" opacity=".45"/><rect x="190" y="34" width="18" height="6" fill="#ffe08a"/>`
    : `<rect x="190" y="34" width="18" height="6" fill="#4d4f57"/><text x="230" y="60" font-size="22" fill="#e0e4ef" font-family="sans-serif">✕</text>`);
  else if (cat === "drain") fg = fixed
    ? `<rect x="110" y="132" width="100" height="14" fill="#8b9099"/><g stroke="#5c6270" stroke-width="3">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${118 + i * 13} 134 v10"/>`).join("")}</g>`
    : `<rect x="110" y="132" width="100" height="14" fill="#8b9099"/><ellipse cx="160" cy="160" rx="90" ry="20" fill="#5a5f3c" opacity=".85"/><circle cx="130" cy="156" r="5" fill="#3d3d2a"/><circle cx="182" cy="166" r="4" fill="#3d3d2a"/><rect x="150" y="150" width="16" height="8" fill="#d0d0d0" transform="rotate(20 158 154)"/>`;
  else if (cat === "water") fg = fixed
    ? `<rect x="40" y="140" width="240" height="10" fill="#4f6d84"/><rect x="150" y="136" width="20" height="18" fill="#2e9b45"/>`
    : `<rect x="40" y="140" width="240" height="10" fill="#4f6d84"/><path d="M160 140 q-10 -40 -30 -50 M160 140 q10 -44 34 -52 M160 140 q0 -50 2 -62" stroke="#7cc4ea" stroke-width="5" fill="none"/><ellipse cx="160" cy="176" rx="90" ry="16" fill="#7cc4ea" opacity=".7"/>`;
  else fg = `<rect x="130" y="110" width="60" height="40" fill="#d8a54a"/><text x="160" y="136" font-size="14" text-anchor="middle" fill="#fff" font-family="sans-serif">!</text>`;
  const tag = `<rect x="8" y="8" rx="6" width="${fixed ? 64 : 58}" height="20" fill="${fixed ? "#2e9b45" : "#c2412d"}"/><text x="${fixed ? 40 : 37}" y="22" font-size="11" fill="#fff" text-anchor="middle" font-family="sans-serif" font-weight="700">${fixed ? "AFTER" : "BEFORE"}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${sky}${bld}${road}${fg}${tag}</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
const img = (c, which = "before") => {
  const v = which === "after" ? c.after : which === "reopen" ? c.reopenPhoto : c.photo;
  if (!v) return scene(c.cat, which === "after");
  return v.startsWith("sample:") ? scene(c.cat, v === "sample:after") : v;
};

/* ---------- state ---------- */
let S;
const now = () => S.clock;
function ev(c, type, text, who, t = now()) { c.events.push({ type, text, who, t }); }

function seed() {
  const base = Date.now();
  const st = { clock: base, role: "citizen", seq: 142, pref: "all", readUpTo: 0, complaints: [], notifs: [] };
  S = st;
  const mk = (o) => {
    const t0 = base - o.ago * H;
    const c = Object.assign({
      id: "NP-JAL-0" + o.n, cat: o.cat, desc: o.desc, area: o.area, landmark: o.landmark || "",
      ll: o.ll, photo: "sample:before", after: null, by: o.by || "You", mine: !!o.mine, via: o.via || "App",
      created: t0, deadline: t0 + CATS[o.cat].sla * H, level: 0, status: "submitted", dept: null, crew: "",
      supporters: o.supporters || 1, reopenCount: 0, mycure: o.mycure || null, rwa: !!o.rwa, phone: o.phone || "", rating: null, events: []
    }, o.extra || {});
    ev(c, "submitted", `Reported via ${c.via} with photo and GPS location.`, c.by, t0);
    (o.steps || []).forEach(([type, hAfter, text, who, patch]) => { ev(c, type, text, who || "Ward office", t0 + hAfter * H); if (patch) Object.assign(c, patch); });
    st.complaints.push(c);
    return c;
  };
  const near = (a, dx, dy) => { const p = AREAS.find(x => x.name === a).ll; return [p[0] + dy * 0.0009, p[1] + dx * 0.0009]; };

  mk({ n: 137, cat: "pothole", area: "Jalpally Main Road", landmark: "Opposite the bus stop", ll: near("Jalpally Main Road", 0.3, 0.2), ago: 70, mine: true,
    desc: "Large pothole in the left lane, fills with water when it rains. Two-wheelers swerving into traffic.", mycure: "GH-2612-48213",
    steps: [["acknowledged", 3, "Complaint received by the ward office.", "Ward office", { status: "acknowledged" }],
      ["assigned", 6, "Routed to Engineering (Roads), crew: AE Ramesh's patching team. Target: 2 days.", "Ward office", { status: "assigned", dept: "Engineering (Roads)", crew: "AE Ramesh, patching team" }],
      ["done", 66, "Work marked done: pothole filled and compacted. Please confirm.", "Engineering (Roads)", { status: "done", after: "sample:after" }]] });
  mk({ n: 129, cat: "garbage", area: "Municipal Office Lane", landmark: "Corner of the lane, near the transformer", ll: near("Municipal Office Lane", -0.4, 0.3), ago: 40, mine: true,
    desc: "Garbage dumped at the street corner for a week. Some of it was burned last night.", supporters: 4,
    steps: [["acknowledged", 2, "Complaint received by the ward office.", "Ward office", { status: "acknowledged" }],
      ["assigned", 5, "Routed to Sanitation (SFA). Target: same day.", "Ward office", { status: "assigned", dept: "Sanitation (SFA)", crew: "SFA Lakshmi, Ward 4 team" }],
      ["merged", 9, "3 more residents reported the same pile. Their reports were merged into this one.", "NagarPulse"],
      ["escalated", 24, "Not fixed within 24 hours. Escalated to the Circle Deputy Commissioner.", "NagarPulse", { level: 1, deadline: (base - 40 * H) + 48 * H }]] });
  mk({ n: 118, cat: "streetlight", area: "Erragunta", landmark: "Lane 3, pole no. 17", ll: near("Erragunta", 0.5, -0.3), ago: 190, mine: true,
    desc: "Streetlight off for two weeks. The lane is completely dark after 7 pm.",
    steps: [["acknowledged", 4, "Complaint received by the ward office.", "Ward office", { status: "acknowledged" }],
      ["assigned", 8, "Routed to Electrical.", "Ward office", { status: "assigned", dept: "Electrical", crew: "Lineman Shankar" }],
      ["done", 50, "New lamp fitted.", "Electrical", { status: "done", after: "sample:after" }],
      ["verified", 58, "You confirmed the fix. Complaint closed. ★★★★☆", "You", { status: "verified", rating: 4 }]] });

  mk({ n: 141, cat: "garbage", area: "Near Jalpally Lake", landmark: "Lake bund walking path", ll: near("Near Jalpally Lake", 0.1, -0.2), ago: 3, by: "Imran K.",
    desc: "Plastic and food waste dumped along the bund. Stray dogs scattering it." });
  mk({ n: 140, cat: "garbage", area: "Near Jalpally Lake", landmark: "Bund path, near the steps", ll: near("Near Jalpally Lake", 0.35, -0.05), ago: 2, by: "Farheen S.", via: "WhatsApp",
    desc: "Garbage heap on the lake bund, smells bad." });
  mk({ n: 139, cat: "drain", area: "Pahadi Shareef Road", landmark: "Outside the petrol bunk", ll: near("Pahadi Shareef Road", 0.2, 0.4), ago: 20, by: "Venkat R.",
    desc: "Drain overflowing onto the road after last night's rain.",
    steps: [["acknowledged", 4, "Complaint received by the ward office.", "Ward office", { status: "acknowledged" }]] });
  mk({ n: 136, cat: "pothole", area: "Erragunta", landmark: "Near the government school gate", ll: near("Erragunta", -0.3, 0.2), ago: 150, by: "Sunitha M.", rwa: true, via: "RWA (assisted)", phone: "••••• 43210",
    desc: "Deep potholes right at the school gate. Children walk around them into traffic.",
    steps: [["acknowledged", 5, "Complaint received.", "Ward office", { status: "acknowledged" }],
      ["assigned", 10, "Routed to Engineering (Roads).", "Ward office", { status: "assigned", dept: "Engineering (Roads)", crew: "AE Ramesh, patching team" }],
      ["done", 70, "Work marked done.", "Engineering (Roads)", { status: "done", after: "sample:after" }],
      ["reopened", 80, "Resident reopened it: only one of three potholes was filled. Photo attached.", "Sunitha M.", { status: "reopened", reopenCount: 1, reopenPhoto: "sample:before", deadline: (base - 150 * H) + 152 * H }]] });
  mk({ n: 133, cat: "water", area: "Green Valley Colony", landmark: "Road no. 2, near the temple", ll: near("Green Valley Colony", 0.1, 0.1), ago: 30, by: "Lakshmamma", rwa: true, via: "RWA (assisted)", phone: "••••• 87612",
    desc: "Pipeline leaking for two days, water wasted on the road.",
    steps: [["acknowledged", 3, "Complaint received.", "Ward office", { status: "acknowledged" }],
      ["assigned", 7, "Routed to HMWSSB (Water Board).", "Ward office", { status: "assigned", dept: "HMWSSB (Water Board)", crew: "HMWSSB section office" }]] });
  mk({ n: 131, cat: "pothole", area: "Jalpally Main Road", landmark: "Near the Jalpally X Roads signal", ll: near("Jalpally Main Road", -2.2, -1.1), ago: 55, by: "Mohd. Asif",
    desc: "Road broken near the signal, big crater on the turn.",
    steps: [["acknowledged", 6, "Complaint received.", "Ward office", { status: "acknowledged" }]] });
  mk({ n: 125, cat: "garbage", area: "Green Valley Colony", landmark: "Behind the park", ll: near("Green Valley Colony", -0.4, 0.3), ago: 260, by: "Ramesh G.", rwa: true, via: "RWA (assisted)",
    desc: "No garbage pickup for 10 days behind the park.",
    steps: [["acknowledged", 2, "Complaint received.", "Ward office", { status: "acknowledged" }],
      ["assigned", 4, "Routed to Sanitation (SFA).", "Ward office", { status: "assigned", dept: "Sanitation (SFA)", crew: "SFA Lakshmi, Ward 4 team" }],
      ["done", 20, "Cleared and bins placed.", "Sanitation (SFA)", { status: "done", after: "sample:after" }],
      ["verified", 30, "Resident confirmed the fix (via RWA volunteer). ★★★★★", "Ramesh G.", { status: "verified", rating: 5 }]] });
  mk({ n: 122, cat: "streetlight", area: "Pahadi Shareef Road", landmark: "Bus shelter", ll: near("Pahadi Shareef Road", -0.3, -0.2), ago: 300, by: "Kavitha P.",
    desc: "Two lights out at the bus shelter.",
    steps: [["acknowledged", 3, "Complaint received.", "Ward office", { status: "acknowledged" }],
      ["assigned", 6, "Routed to Electrical.", "Ward office", { status: "assigned", dept: "Electrical", crew: "Lineman Shankar" }],
      ["done", 40, "Lights replaced.", "Electrical", { status: "done", after: "sample:after" }],
      ["verified", 44, "Resident confirmed the fix. ★★★★☆", "Kavitha P.", { status: "verified", rating: 4 }]] });

  // notifications for my complaints
  st.complaints.filter(c => c.mine).forEach(c => c.events.forEach(e => st.notifs.push({ id: c.id, type: e.type, text: e.text, t: e.t })));
  st.notifs.sort((a, b) => b.t - a.t);
  st.readUpTo = base - 20 * H;
  return st;
}
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : seed(); } catch (e) { S = seed(); }
  if (!S || !S.complaints) S = seed();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked: keep in memory */ } }

/* ---------- helpers ---------- */
const byId = id => S.complaints.find(c => c.id === id);
const isOpen = c => c.status !== "verified";
const isLate = c => ["submitted", "acknowledged", "assigned", "reopened"].includes(c.status) && now() > c.deadline;
const ago = t => {
  const d = now() - t, m = Math.round(d / 6e4);
  if (m < 1) return "just now"; if (m < 60) return m + " min ago";
  const h = Math.round(d / H); if (h < 24) return h + " h ago";
  const days = Math.round(h / 24); return days + (days === 1 ? " day ago" : " days ago");
};
const fmt = t => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const left = c => {
  const d = c.deadline - now(), h = Math.abs(Math.round(d / H));
  const txt = h >= 48 ? Math.round(h / 24) + " days" : h + " h";
  return d >= 0 ? `<span class="sla ok">⏱ ${txt} left before escalation</span>` : `<span class="sla late">⚠ Overdue by ${txt}</span>`;
};
const statusChip = c => {
  const s = STATUS[c.status];
  return `<span class="chip ${s.chip}">${s.label}</span>${isLate(c) ? ` <span class="chip red">Overdue</span>` : ""}${c.level > 0 && isOpen(c) ? ` <span class="chip red">↑ L${c.level}</span>` : ""}`;
};
const catChip = cat => `<span class="chip" style="background:${CATS[cat].soft};color:${CATS[cat].color}">${CATS[cat].short}</span>`;
const nearestArea = ll => AREAS.reduce((b, a) => dist(a.ll, ll) < dist(b.ll, ll) ? a : b).name;
function dist(a, b) {
  const R = 6371e3, toR = x => x * Math.PI / 180;
  const dLat = toR(b[0] - a[0]), dLon = toR(b[1] - a[1]);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function toast(msg) {
  $$(".toast").forEach(t => t.remove());
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
}
function notify(c, type, text) {
  if (c.mine) S.notifs.unshift({ id: c.id, type, text, t: now() });
}
function push(c, type, text, who) { ev(c, type, text, who); notify(c, type, text); }

/* escalation engine: runs whenever the clock moves */
function tick() {
  let n = 0;
  S.complaints.forEach(c => {
    while (isLate(c) && c.level < LEVELS.length - 1) {
      const at = c.deadline;
      c.level++;
      c.deadline = at + CATS[c.cat].sla * H;
      ev(c, "escalated", `Not resolved in time. Escalated to the ${LEVELS[c.level]}.`, "NagarPulse", at);
      if (c.mine) S.notifs.unshift({ id: c.id, type: "escalated", text: `Escalated to the ${LEVELS[c.level]}: still not resolved.`, t: at });
      n++;
    }
  });
  S.notifs.sort((a, b) => b.t - a.t);
  return n;
}

function compress(file, cb) {
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 720 / Math.max(im.width, im.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      cb(cv.toDataURL("image/jpeg", .72));
    };
    im.onerror = () => toast("Couldn't read that image");
    im.src = r.result;
  };
  r.readAsDataURL(file);
}

/* ---------- icons ---------- */
const I = {
  road: '<path d="M4 20 8 4M20 20 16 4M12 6v2M12 11v2M12 16v2"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
  drop: '<path d="M12 2.7S5 10 5 14.5a7 7 0 0 0 14 0C19 10 12 2.7 12 2.7z"/>',
  tap: '<path d="M4 9h8a4 4 0 0 1 4 4v2M4 6v6M16 18v.01M16 21v.01M12 9V5h4"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20l1.3-5A8.4 8.4 0 1 1 21 11.5z"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- maps ---------- */
let maps = [];
function clearMaps() { maps.forEach(m => { try { m.remove(); } catch (e) { } }); maps = []; }
function makeMap(el, opts = {}) {
  if (!window.L) { el.innerHTML = `<div class="empty" style="padding:40px 16px">Map couldn't load (offline?). Location is still saved from GPS.</div>`; return null; }
  const m = L.map(el, { zoomControl: true, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false, scrollWheelZoom: false, attributionControl: true }).setView(opts.center || CENTER, opts.zoom || 15);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    maxZoom: 19, subdomains: "abcd",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(m);
  m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  maps.push(m);
  setTimeout(() => { if (maps.includes(m) && document.body.contains(el)) m.invalidateSize(); }, 60);
  return m;
}
const pinIcon = (color, label = "") => window.L && L.divIcon({ className: "", html: `<div class="pin-ic" style="background:${color}"><span>${label}</span></div>`, iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24] });
const statusColor = c => c.status === "verified" ? "#2e9b45" : isLate(c) || c.level > 0 ? "#c2412d" : c.status === "done" ? "#a06a00" : c.status === "reopened" ? "#ee7d1b" : "#163a73";

/* ---------- router ---------- */
const NAV = {
  citizen: [["report", "Report an issue", "plus"], ["mine", "My complaints", "list"], ["updates", "Updates", "bell"], ["whatsapp", "Report on WhatsApp", "chat"]],
  ward: [["dash", "Ward dashboard", "grid"], ["queue", "Complaint queue", "inbox"]],
  rwa: [["assist", "Assisted reporting", "hand"], ["colony", "Colony tracker", "users"]]
};
function route() {
  const p = location.hash.replace(/^#\/?/, "").split("/");
  const role = NAV[p[0]] ? p[0] : S.role;
  if (role !== S.role) { S.role = role; save(); }
  return { role, page: p[1] || NAV[role][0][0], arg: p[2] ? decodeURIComponent(p[2]) : null };
}
const go = (page, arg) => { location.hash = `#/${S.role}/${page}${arg ? "/" + encodeURIComponent(arg) : ""}`; };

function renderNav(r) {
  $$(".role-switch button").forEach(b => b.classList.toggle("on", b.dataset.role === r.role));
  const unread = S.notifs.filter(n => n.t > S.readUpTo).length;
  const waiting = S.complaints.filter(c => c.mine && c.status === "done").length;
  const newQ = S.complaints.filter(c => c.status === "submitted").length;
  const overdue = S.complaints.filter(isLate).length;
  const badge = { updates: unread, mine: waiting, queue: newQ + overdue, colony: S.complaints.filter(c => (c.rwa || c.area === RWA_AREA) && isLate(c)).length };
  const active = r.page === "c" ? (r.role === "citizen" ? "mine" : "colony") : r.page === "t" ? "queue" : r.page;
  $("#navList").innerHTML = NAV[r.role].map(([k, l, i]) =>
    `<a href="#/${r.role}/${k}" class="${active === k ? "on" : ""}">${ic(i)} ${l}${badge[k] ? `<span class="badge">${badge[k]}</span>` : ""}</a>`).join("");
  $("#clockLbl").textContent = "🕒 " + new Date(now()).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

const head = (title, sub, right = "") => `<div class="topbar"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${right}</div>`;
const WHO = {
  citizen: `<div class="who"><div class="avatar" style="width:30px;height:30px;background:var(--saffron);font-size:13px">A</div>Ananya · Jalpally resident</div>`,
  ward: `<div class="who"><div class="avatar" style="width:30px;height:30px;background:var(--navy);font-size:12px">WO</div>Jalpally ward office · AMOH desk</div>`,
  rwa: `<div class="who"><div class="avatar" style="width:30px;height:30px;background:var(--green);font-size:12px">GV</div>Green Valley Colony RWA · Suresh (volunteer)</div>`
};

function render() {
  clearMaps();
  const r = route();
  renderNav(r);
  const views = {
    citizen: { report: () => reportView("citizen"), mine: mineView, updates: updatesView, whatsapp: waView, c: () => detailView(r.arg, "citizen") },
    ward: { dash: dashView, queue: queueView, t: () => detailView(r.arg, "ward") },
    rwa: { assist: () => reportView("rwa"), colony: colonyView, c: () => detailView(r.arg, "rwa") }
  };
  const fn = views[r.role][r.page] || views[r.role][NAV[r.role][0][0]];
  $("#main").innerHTML = "";
  fn();
  $("#side").classList.remove("open");
}

/* ---------- REPORT (citizen & RWA) ---------- */
let draft = null;
function reportView(mode) {
  if (!draft || draft.mode !== mode) draft = { mode, cat: "pothole", ll: [CENTER[0] + 0.0012, CENTER[1] - 0.0018], photo: null, gps: false };
  const rwa = mode === "rwa";
  $("#main").innerHTML = head(rwa ? "Report for a resident" : "Report an issue",
    rwa ? "For residents without a smartphone. They get updates by SMS, and you can confirm the fix with them." : "Takes under a minute. You'll get a complaint ID and updates until you confirm it's fixed.", WHO[mode]) +
  `<div class="two">
    <div class="panel">
      <h3>1 · What's the problem?</h3>
      <div class="cats">${Object.entries(CATS).map(([k, c]) => `<button class="cat-btn ${draft.cat === k ? "on" : ""}" data-cat="${k}"><span class="ci" style="background:${c.soft};color:${c.color}">${ic(c.ic)}</span><span>${c.short}${c.pilot ? `<small class="pilot-tag">Pilot focus</small>` : `<small>${c.dept}</small>`}</span></button>`).join("")}</div>
      <h3 style="margin-top:20px">2 · Add a photo</h3>
      <label class="photo-drop" for="photoIn">
        ${draft.photo ? `<img src="${draft.photo}" alt="Your photo">` : `<span class="ph">${ic("cam", 26)}</span>`}
        <span><b style="font-size:14.5px">${draft.photo ? "Photo added · tap to change" : "Take or upload a photo"}</b><br><span class="muted" style="font-size:13px">Required: it helps the crew find it and stops fake reports.</span></span>
      </label>
      <input type="file" accept="image/*" capture="environment" id="photoIn" hidden>
      <button class="link" id="samplePhoto" style="margin-top:8px">No photo handy? Use a sample photo</button>
      <h3 style="margin-top:20px">3 · Details</h3>
      <div class="form-grid">
        ${rwa ? `<div class="row" style="gap:10px"><div class="f" style="flex:1;min-width:160px"><label>Resident's name</label><input id="rName" placeholder="e.g. Lakshmamma"></div><div class="f" style="flex:1;min-width:160px"><label>Mobile for SMS updates</label><input id="rPhone" inputmode="tel" placeholder="10-digit number"></div></div>` : ""}
        <div class="f"><label>Landmark</label><input id="landmark" placeholder="e.g. opposite the bus stop"></div>
        <div class="f"><label>Description</label><textarea id="desc" placeholder="What is the problem and how is it affecting people?"></textarea></div>
        ${rwa ? "" : `<div class="f"><label>Updates</label><select id="prefSel"><option value="all" ${S.pref === "all" ? "selected" : ""}>Every stage</option><option value="major" ${S.pref === "major" ? "selected" : ""}>Major updates only</option></select></div>`}
      </div>
    </div>
    <div>
      <div class="panel">
        <div class="spread" style="margin-bottom:10px"><h3 style="margin:0">4 · Location</h3><button class="btn btn-ghost btn-xs" id="gpsBtn">${ic("pin", 14)} Use my GPS</button></div>
        <div class="map" id="rMap"></div>
        <div class="map-note"><span id="llTxt"></span><span>Drag the pin to adjust</span></div>
      </div>
      <div id="dupBox"></div>
      <div class="panel">
        <div class="spread"><span class="muted" style="font-size:14px">Goes to <b style="color:var(--ink)" id="deptTxt"></b><br>Escalates if not fixed in <b style="color:var(--ink)" id="slaTxt"></b></span>
        <button class="btn btn-saffron" id="submitBtn">Submit report</button></div>
      </div>
    </div>
  </div>`;

  const m = makeMap($("#rMap"), { center: draft.ll, zoom: 16 });
  let mk = null;
  if (m) {
    mk = L.marker(draft.ll, { draggable: true, icon: pinIcon(CATS[draft.cat].color, "") }).addTo(m);
    mk.on("dragend", () => { const p = mk.getLatLng(); draft.ll = [p.lat, p.lng]; draft.gps = false; upd(); });
    m.on("click", e => { draft.ll = [e.latlng.lat, e.latlng.lng]; mk.setLatLng(e.latlng); upd(); });
    S.complaints.filter(c => isOpen(c) && c.cat === draft.cat).forEach(c =>
      L.circleMarker(c.ll, { radius: 6, color: "#fff", weight: 2, fillColor: CATS[c.cat].color, fillOpacity: .9 }).addTo(m).bindTooltip(`${c.id} · ${esc(c.landmark || c.area)}`));
  }
  function upd() {
    $("#llTxt").textContent = `${draft.gps ? "GPS · " : ""}${draft.ll[0].toFixed(5)}, ${draft.ll[1].toFixed(5)} · ${nearestArea(draft.ll)}`;
    $("#deptTxt").textContent = CATS[draft.cat].dept;
    const sla = CATS[draft.cat].sla; $("#slaTxt").textContent = sla >= 48 ? sla / 24 + " days" : sla + " hours";
    const dup = S.complaints.filter(c => isOpen(c) && c.cat === draft.cat && dist(c.ll, draft.ll) < 150).sort((a, b) => dist(a.ll, draft.ll) - dist(b.ll, draft.ll))[0];
    $("#dupBox").innerHTML = dup ? `<div class="panel dup" style="margin-bottom:16px"><b>Already reported ${Math.round(dist(dup.ll, draft.ll))} m away:</b> ${dup.id} · ${esc(dup.landmark || dup.area)} (${{ submitted: "just submitted", acknowledged: "acknowledged", assigned: "being fixed", reopened: "reopened", done: "work marked done" }[dup.status]}, ${dup.supporters} resident${dup.supporters > 1 ? "s" : ""}).<div class="row" style="margin-top:10px"><button class="btn btn-primary btn-xs" id="plusOne">+1 Add my voice instead</button><span class="muted" style="font-size:12.5px">Keeps the ward's queue free of duplicates.</span></div></div>` : "";
    if (dup) $("#plusOne").onclick = () => {
      dup.supporters++;
      ev(dup, "merged", `${rwa ? "A resident (via RWA)" : "Another resident"} reported the same problem. Now ${dup.supporters} residents.`, "NagarPulse");
      if (!rwa) { dup.followers = (dup.followers || 0) + 1; }
      save(); toast(`Added to ${dup.id}. You'll be notified when it's fixed.`); draft = null; render();
    };
  }
  upd();
  $$(".cat-btn").forEach(b => b.onclick = () => { draft.cat = b.dataset.cat; render(); });
  $("#photoIn").onchange = e => { const f = e.target.files[0]; if (f) compress(f, d => { draft.photo = d; render(); }); };
  $("#samplePhoto").onclick = () => { draft.photo = scene(draft.cat, false); draft.samplePhoto = true; render(); };
  ["landmark", "desc", "rName", "rPhone"].forEach(id => { const el = $("#" + id); if (el) { el.value = draft[id] || ""; el.oninput = () => draft[id] = el.value; } });
  $("#gpsBtn").onclick = () => {
    if (!navigator.geolocation) return toast("GPS not available in this browser");
    toast("Getting your location…");
    navigator.geolocation.getCurrentPosition(p => {
      const ll = [p.coords.latitude, p.coords.longitude];
      if (dist(ll, CENTER) > 4000) { toast("You're outside the Jalpally pilot ward, so the pin stays in the ward for this demo"); return; }
      draft.ll = ll; draft.gps = true; if (mk) { mk.setLatLng(ll); maps[0].setView(ll, 17); } upd();
    }, () => toast("Couldn't get your location. Drag the pin instead."), { timeout: 8000 });
  };
  if ($("#prefSel")) $("#prefSel").onchange = e => { S.pref = e.target.value; save(); };
  $("#submitBtn").onclick = () => {
    if (!draft.photo) return toast("Please add a photo (or use the sample)");
    if (rwa && !(draft.rName || "").trim()) return toast("Add the resident's name");
    const c = createComplaint({
      cat: draft.cat, ll: draft.ll, photo: draft.samplePhoto ? "sample:before" : draft.photo,
      landmark: (draft.landmark || "").trim(), desc: (draft.desc || "").trim() || CATS[draft.cat].name,
      by: rwa ? draft.rName.trim() : "You", mine: !rwa, rwa, via: rwa ? "RWA (assisted)" : "App",
      phone: rwa && draft.rPhone ? "••••• " + draft.rPhone.replace(/\D/g, "").slice(-5) : ""
    });
    draft = null;
    success(c, rwa);
  };
}

function createComplaint(o) {
  const c = Object.assign({
    id: "NP-JAL-0" + (++S.seq), area: nearestArea(o.ll), created: now(), deadline: now() + CATS[o.cat].sla * H, level: 0,
    status: "submitted", dept: null, crew: "", supporters: 1, reopenCount: 0, mycure: null, after: null, rating: null, events: []
  }, o);
  S.complaints.unshift(c);
  push(c, "submitted", `Reported via ${c.via} with photo and GPS location. Routed to the ${CATS[c.cat].dept} queue.`, c.by);
  save();
  return c;
}

function success(c, rwa) {
  const sla = CATS[c.cat].sla;
  modal(`<h3>${rwa ? "Reported for " + esc(c.by) : "Complaint submitted"}</h3>
    <p class="muted">${rwa ? "An SMS with this ID goes to the resident." : "Save this ID. You'll get updates as it moves."}</p>
    <div class="success-id">${c.id}</div>
    <ul class="muted" style="font-size:14px;padding-left:18px;margin:0 0 16px">
      <li>Sent to <b>${CATS[c.cat].dept}</b>, ${esc(c.area)}</li>
      <li>Escalates to the ${LEVELS[1]} if not fixed in ${sla >= 48 ? sla / 24 + " days" : sla + " hours"}</li>
      <li>It closes only when ${rwa ? "the resident confirms" : "you confirm"} the fix</li>
    </ul>
    <div class="row"><button class="btn btn-primary btn-sm" data-close="go">Track it</button><button class="btn btn-ghost btn-sm" data-close>Report another</button></div>`,
    a => { if (a === "go") go("c", c.id); else render(); });
}

function modal(html, onClose) {
  const bg = document.createElement("div"); bg.className = "modal-bg";
  bg.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
  document.body.appendChild(bg);
  const close = a => { bg.remove(); onClose && onClose(a); };
  bg.addEventListener("click", e => { const b = e.target.closest("[data-close]"); if (b) close(b.dataset.close); else if (e.target === bg) close(); });
  return bg;
}

/* ---------- MY COMPLAINTS ---------- */
function ticketRow(c, link) {
  const s = STATUS[c.status].step;
  return `<a class="ticket" href="${link}">
    <img class="thumb" src="${img(c, c.after && c.status !== "reopened" ? "after" : "before")}" alt="">
    <div><div class="tid">${c.id}</div><div class="t1">${CATS[c.cat].short} · ${esc(c.landmark || c.area)}</div>
      <div class="t2">${esc(c.area)} · ${ago(c.created)}${c.supporters > 1 ? ` · ${c.supporters} residents` : ""}${c.rwa ? ` · via RWA for ${esc(c.by)}` : ""}</div>
      <div class="steps-bar" style="max-width:320px">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s ? (c.status === "reopened" && i === 3 ? "r" : "on") : ""}"></i>`).join("")}</div></div>
    <div class="rt">${statusChip(c)}${isOpen(c) && c.status !== "done" ? left(c) : ""}</div>
  </a>`;
}
function mineView() {
  const mine = S.complaints.filter(c => c.mine || c.followers);
  const waiting = mine.filter(c => c.status === "done");
  $("#main").innerHTML = head("My complaints", `${mine.filter(isOpen).length} open · ${mine.filter(c => c.status === "verified").length} verified fixed`, WHO.citizen) +
    (waiting.length ? `<div class="verify" style="margin-bottom:16px"><h3>${waiting.length} complaint${waiting.length > 1 ? "s" : ""} need${waiting.length > 1 ? "" : "s"} your confirmation</h3><p class="muted" style="font-size:14px">The department says the work is done. It stays open until you check.</p><div class="row" style="margin-top:10px">${waiting.map(c => `<a class="btn btn-green btn-sm" href="#/citizen/c/${c.id}">Check ${c.id}</a>`).join("")}</div></div>` : "") +
    `<div>${mine.map(c => ticketRow(c, `#/citizen/c/${c.id}`)).join("") || `<div class="panel empty">No complaints yet. <a href="#/citizen/report">Report one</a>.</div>`}</div>`;
}

/* ---------- DETAIL ---------- */
function detailView(id, role) {
  const c = byId(id);
  if (!c) { $("#main").innerHTML = `<div class="panel empty">Complaint not found. <a href="#/${role}">Go back</a></div>`; return; }
  const backTo = role === "ward" ? "queue" : role === "rwa" ? "colony" : "mine";
  const evIcon = { submitted: "", acknowledged: "done", assigned: "done", done: "done", verified: "done", escalated: "esc", reopened: "reopen", merged: "", forwarded: "", nudge: "", note: "" };
  const tl = c.events.map(e => `<li class="${evIcon[e.type] || ""}"><span class="tdot"></span><b>${{ submitted: "Submitted", acknowledged: "Acknowledged", assigned: "Assigned", done: "Work marked done", verified: "Verified fixed", escalated: "Escalated", reopened: "Reopened", merged: "Duplicate merged", forwarded: "Forwarded to MyCURE", nudge: "RWA follow-up", note: "Note" }[e.type] || e.type}</b><span>${fmt(e.t)} · ${esc(e.who)}</span><p>${esc(e.text)}</p></li>`).join("") +
    (isOpen(c) ? `<li class="now"><span class="tdot"></span><b>${c.status === "done" ? (role === "ward" ? "Waiting for the resident to confirm" : "Waiting for your confirmation") : "Next: " + { submitted: "acknowledge", acknowledged: "assign to a crew", assigned: "fix and mark done", reopened: "fix properly and mark done" }[c.status]}</b><span>${c.status === "done" ? "Only the resident can close it" : `Escalation level: ${LEVELS[c.level]}`}</span></li>` : "");

  let action = "";
  const resident = role === "citizen" && c.mine || role === "rwa" && c.rwa;
  if (c.status === "done" && resident) action = verifyBox(c, role);
  else if (c.status === "done" && role === "citizen") action = `<div class="panel"><p class="muted">The reporter is checking whether it's fixed. You'll be notified.</p></div>`;
  if (role === "ward") action = wardActions(c);
  if (role === "rwa" && isOpen(c) && c.status !== "done") action = `<div class="panel"><h3>Follow up</h3><p class="muted" style="font-size:14px;margin-bottom:10px">Currently with the <b>${LEVELS[c.level]}</b>. A follow-up is logged on the complaint and visible to the ward office.</p><button class="btn btn-primary btn-sm" id="nudge">Log a follow-up</button></div>`;

  $("#main").innerHTML = `<a class="link" href="#/${role}/${backTo}" style="display:inline-flex;gap:6px;align-items:center;margin-bottom:12px">${ic("back", 16)} Back</a>` +
    head(`${c.id}`, `${CATS[c.cat].name} · ${esc(c.landmark ? c.landmark + ", " : "")}${esc(c.area)}`, `<div class="row">${statusChip(c)}</div>`) +
  `<div class="two">
    <div>
      ${action}
      <div class="panel">
        <div class="spread"><h3 style="margin:0">Progress</h3>${isOpen(c) && c.status !== "done" ? left(c) : ""}</div>
        <div class="steps-bar" style="margin-top:12px">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= STATUS[c.status].step ? (c.status === "reopened" && i === 3 ? "r" : "on") : ""}"></i>`).join("")}</div>
        <div class="steps-labels"><span>Submitted</span><span>Acknowledged</span><span>In progress</span><span>Work done</span><span>Verified</span></div>
        <ul class="timeline" style="margin-top:18px">${tl}</ul>
      </div>
    </div>
    <div>
      <div class="panel">
        <h3>Photos</h3>
        <div class="compare"><figure><img src="${img(c)}" alt="Reported photo"><figcaption>Reported · ${fmt(c.created)}</figcaption></figure>
        ${c.after ? `<figure><img src="${img(c, "after")}" alt="After photo"><figcaption>Department's "after" photo</figcaption></figure>` : `<figure><div style="aspect-ratio:16/10;border-radius:10px;background:var(--soft);display:grid;place-items:center;color:var(--muted);font-size:13px;text-align:center;padding:10px">After photo appears when the work is marked done</div></figure>`}</div>
        ${c.reopenPhoto ? `<figure style="margin:0"><img src="${img(c, "reopen")}" alt="Reopen evidence" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px"><figcaption style="font-size:12px;color:var(--muted);margin-top:4px;font-weight:600">Resident's evidence when reopening</figcaption></figure>` : ""}
        <p style="font-size:14.5px;margin-top:12px">${esc(c.desc)}</p>
      </div>
      <div class="panel">
        <div class="map" id="dMap" style="height:200px"></div>
        <table class="tbl" style="margin-top:10px"><tbody>
          <tr><td class="muted">Reported by</td><td>${esc(c.by)}${c.rwa ? ` <span class="chip green">via RWA</span>` : ""}${c.phone ? ` · SMS ${esc(c.phone)}` : ""}</td></tr>
          <tr><td class="muted">Channel</td><td>${esc(c.via)}</td></tr>
          <tr><td class="muted">Residents affected</td><td>${c.supporters}</td></tr>
          <tr><td class="muted">Department</td><td>${esc(c.dept || CATS[c.cat].dept + " (suggested)")}${c.crew ? `<br><span class="muted">${esc(c.crew)}</span>` : ""}</td></tr>
          <tr><td class="muted">Escalation</td><td>${LEVELS[c.level]} (level ${c.level})</td></tr>
          <tr><td class="muted">MyCURE ref.</td><td>${c.mycure ? esc(c.mycure) + ` <span class="muted">(simulated)</span>` : `<span class="muted">Not forwarded yet</span>`}</td></tr>
          ${c.reopenCount ? `<tr><td class="muted">Reopened</td><td>${c.reopenCount}×</td></tr>` : ""}
        </tbody></table>
      </div>
    </div>
  </div>`;
  const m = makeMap($("#dMap"), { center: c.ll, zoom: 16 });
  if (m) L.marker(c.ll, { icon: pinIcon(statusColor(c)) }).addTo(m);
  bindVerify(c, role);
  if (role === "ward") bindWard(c);
  if ($("#nudge")) $("#nudge").onclick = () => { ev(c, "nudge", `Green Valley RWA followed up on behalf of ${c.by}.`, "Suresh (RWA)"); save(); toast("Follow-up logged"); render(); };
}

function verifyBox(c, role) {
  const who = role === "rwa" ? `${esc(c.by)} (with the RWA volunteer)` : "you";
  return `<div class="verify" style="margin-bottom:16px" id="vBox">
    <h3>Is it actually fixed?</h3>
    <p style="font-size:14.5px;color:var(--ink-2)">${esc(c.dept)} marked the work done ${ago(c.events.filter(e => e.type === "done").pop().t)}. Compare the photos, or check on the spot. The complaint closes only when ${who} confirm${role === "rwa" ? "s" : ""}.</p>
    <div class="compare"><figure><img src="${img(c)}" alt=""><figcaption>Reported</figcaption></figure><figure><img src="${img(c, "after")}" alt=""><figcaption>Department's after photo</figcaption></figure></div>
    <div class="row"><button class="btn btn-green" id="vYes">${ic("check", 16)} Yes, it's fixed</button><button class="btn btn-red" id="vNo">No, reopen it</button></div>
  </div>`;
}
function bindVerify(c, role) {
  if (!$("#vYes")) return;
  const who = role === "rwa" ? c.by : "You";
  $("#vYes").onclick = () => {
    modal(`<h3>Glad it's fixed</h3><p class="muted">How was the experience? (optional)</p>
      <div class="row" id="stars" style="margin:14px 0;gap:4px">${[1, 2, 3, 4, 5].map(n => `<button class="btn btn-ghost btn-sm" data-n="${n}" style="font-size:18px;padding:6px 10px">☆</button>`).join("")}</div>
      <div class="row"><button class="btn btn-green btn-sm" data-close="ok">Confirm &amp; close complaint</button><button class="btn btn-ghost btn-sm" data-close>Cancel</button></div>`,
      a => {
        if (a !== "ok") return;
        c.status = "verified"; c.rating = window.__stars || null;
        push(c, "verified", `${role === "rwa" ? c.by + " confirmed the fix (via RWA volunteer)" : "You confirmed the fix"}. Complaint closed.${c.rating ? " " + "★".repeat(c.rating) + "☆".repeat(5 - c.rating) : ""}`, who);
        window.__stars = null; save(); toast("Closed as verified fixed"); render();
      });
    window.__stars = null;
    $$("#stars button").forEach(b => b.onclick = () => { window.__stars = +b.dataset.n; $$("#stars button").forEach(x => x.textContent = +x.dataset.n <= window.__stars ? "★" : "☆"); });
  };
  $("#vNo").onclick = () => {
    let ph = null;
    const bg = modal(`<h3>Reopen ${c.id}</h3><p class="muted" style="font-size:14px">Tell the department what's wrong. A photo makes the case.</p>
      <div class="form-grid" style="margin:14px 0">
        <div class="f"><label>What's wrong?</label><select id="rReason"><option>Not fixed at all</option><option>Only partly fixed</option><option>Fixed, but the problem came back</option><option>Poor quality work</option></select></div>
        <div class="f"><label>Photo evidence</label><label class="photo-drop" for="rPh"><span class="ph" id="rPhPrev">${ic("cam", 22)}</span><span style="font-size:13.5px"><b>Add a photo of it now</b><br><span class="muted">Optional, but 11 of 27 residents wanted reopening backed by evidence</span></span></label><input type="file" id="rPh" accept="image/*" capture="environment" hidden><button class="link" id="rSample" style="margin-top:6px">Use a sample photo</button></div>
      </div>
      <div class="row"><button class="btn btn-saffron btn-sm" data-close="ok">Reopen complaint</button><button class="btn btn-ghost btn-sm" data-close>Cancel</button></div>`,
      a => {
        if (a !== "ok") return;
        const reason = window.__reason || "Not fixed at all";
        c.status = "reopened"; c.reopenCount++; c.reopenPhoto = ph || null; c.deadline = now() + CATS[c.cat].sla * H;
        push(c, "reopened", `${role === "rwa" ? c.by : "You"} reopened it: ${reason.toLowerCase()}.${ph ? " Photo attached." : ""} Sent back to ${c.dept} with a fresh deadline.`, who);
        window.__reason = null; save(); toast("Reopened. The department has been notified."); render();
      });
    window.__reason = "Not fixed at all";
    $("#rReason", bg).onchange = e => window.__reason = e.target.value;
    const setPh = d => { ph = d; $("#rPhPrev", bg).outerHTML = `<img src="${d}" alt="" id="rPhPrev">`; };
    $("#rPh", bg).onchange = e => { const f = e.target.files[0]; if (f) compress(f, setPh); };
    $("#rSample", bg).onclick = () => { setPh(scene(c.cat, false)); ph = "sample:before"; };
  };
}

/* ---------- WARD OFFICE ---------- */
function wardActions(c) {
  const dup = isOpen(c) && S.complaints.find(o => o !== c && isOpen(o) && o.cat === c.cat && dist(o.ll, c.ll) < 150 && o.created < c.created);
  let body = "";
  if (c.status === "submitted") body = `<p class="muted" style="font-size:14px;margin-bottom:10px">New complaint. Acknowledging tells the resident it reached the right desk.</p><button class="btn btn-primary btn-sm" id="wAck">Acknowledge</button>`;
  else if (c.status === "acknowledged") body = `<div class="form-grid"><div class="f"><label>Route to department</label><select id="wDept">${DEPTS.map(d => `<option ${d === CATS[c.cat].dept ? "selected" : ""}>${d}</option>`).join("")}</select></div>
      <div class="f"><label>Crew / officer</label><input id="wCrew" value="${{ pothole: "AE Ramesh, patching team", garbage: "SFA Lakshmi, Ward 4 team", streetlight: "Lineman Shankar", drain: "AE Srinivas, drainage gang", water: "HMWSSB section office", other: "Ward office" }[c.cat]}"></div>
      <button class="btn btn-primary btn-sm" id="wAssign">Assign</button></div>`;
  else if (c.status === "assigned" || c.status === "reopened") body = `${c.status === "reopened" ? `<div class="dup" style="margin-bottom:12px"><b>Reopened by the resident.</b> ${esc(c.events.filter(e => e.type === "reopened").pop().text)}</div>` : ""}
      <p class="muted" style="font-size:14px;margin-bottom:10px">With <b>${esc(c.dept)}</b> · ${esc(c.crew)}. Upload the after photo when the work is finished.</p>
      <label class="photo-drop" for="wPh"><span class="ph" id="wPhPrev">${ic("cam", 22)}</span><span style="font-size:13.5px"><b>After photo</b><br><span class="muted">Required to mark done</span></span></label>
      <input type="file" id="wPh" accept="image/*" hidden><button class="link" id="wSample" style="margin:6px 0 12px">Use a sample after photo</button>
      <div class="f" style="margin-bottom:12px"><label>Note to resident</label><input id="wNote" placeholder="e.g. Filled and compacted with hot mix"></div>
      <button class="btn btn-green btn-sm" id="wDone">Mark work done → ask resident to confirm</button>`;
  else if (c.status === "done") body = `<p style="font-size:14.5px"><b>Waiting for the resident to confirm.</b> Officers can't close complaints on NagarPulse: only the resident can, after checking the work. If they reopen it, it comes back to your queue with their photo.</p>`;
  else body = `<p style="font-size:14.5px;color:var(--green-2)"><b>Closed: verified fixed by the resident.</b>${c.rating ? " Rating " + "★".repeat(c.rating) + "☆".repeat(5 - c.rating) : ""}</p>`;
  return `<div class="panel" style="margin-bottom:16px"><h3>Ward office actions</h3>${body}
    ${dup ? `<div class="dup" style="margin-top:14px"><b>Possible duplicate</b> of ${dup.id} (${Math.round(dist(dup.ll, c.ll))} m away, same category). <button class="btn btn-primary btn-xs" id="wMerge" style="margin-left:6px">Merge into ${dup.id}</button></div>` : ""}
    ${!c.mycure && isOpen(c) ? `<div style="margin-top:14px;border-top:1px dashed var(--line);padding-top:12px" class="spread"><span class="muted" style="font-size:13px">Keep GHMC's own system in sync</span><button class="btn btn-ghost btn-xs" id="wFwd">Forward to MyCURE</button></div>` : ""}
  </div>`;
}
function bindWard(c) {
  const done = () => { save(); render(); };
  if ($("#wAck")) $("#wAck").onclick = () => { c.status = "acknowledged"; push(c, "acknowledged", "Complaint received by the ward office.", "Ward office"); toast("Acknowledged. The resident was notified."); done(); };
  if ($("#wAssign")) $("#wAssign").onclick = () => {
    c.status = "assigned"; c.dept = $("#wDept").value; c.crew = $("#wCrew").value.trim();
    push(c, "assigned", `Routed to ${c.dept}${c.crew ? ", crew: " + c.crew : ""}.`, "Ward office"); toast("Assigned"); done();
  };
  let after = null;
  if ($("#wPh")) {
    const setPh = (d, v) => { after = v || d; $("#wPhPrev").outerHTML = `<img src="${d}" alt="" id="wPhPrev">`; };
    $("#wPh").onchange = e => { const f = e.target.files[0]; if (f) compress(f, d => setPh(d)); };
    $("#wSample").onclick = () => setPh(scene(c.cat, true), "sample:after");
    $("#wDone").onclick = () => {
      if (!after) return toast("Add the after photo first");
      c.status = "done"; c.after = after;
      const note = $("#wNote").value.trim();
      push(c, "done", `Work marked done${note ? ": " + note : ""}. Please confirm it's fixed, or reopen it.`, c.dept);
      toast("Sent to the resident for confirmation"); done();
    };
  }
  if ($("#wMerge")) $("#wMerge").onclick = () => {
    const dup = S.complaints.find(o => o !== c && isOpen(o) && o.cat === c.cat && dist(o.ll, c.ll) < 150 && o.created < c.created);
    dup.supporters += c.supporters;
    ev(dup, "merged", `${c.id} (${c.by}) merged in: same problem. Now ${dup.supporters} residents.`, "Ward office");
    if (c.mine) { dup.followers = (dup.followers || 0) + 1; S.notifs.unshift({ id: dup.id, type: "merged", text: `Your report ${c.id} was linked to ${dup.id}, which covers the same problem.`, t: now() }); }
    S.complaints = S.complaints.filter(o => o !== c);
    save(); toast(`Merged into ${dup.id}`); go("t", dup.id);
  };
  if ($("#wFwd")) $("#wFwd").onclick = () => {
    c.mycure = "GH-2612-" + (40000 + Math.floor(Math.random() * 9999));
    ev(c, "forwarded", `Logged in GHMC MyCURE as ${c.mycure} (simulated).`, "Ward office"); toast("Forwarded (simulated)"); done();
  };
}

function dashView() {
  const all = S.complaints, open = all.filter(isOpen);
  const late = all.filter(c => isOpen(c) && c.status !== "done" && (isLate(c) || c.level > 0)), waiting = all.filter(c => c.status === "done");
  const verified = all.filter(c => c.status === "verified");
  const reachedDone = all.filter(c => c.events.some(e => e.type === "done"));
  const reopenRate = reachedDone.length ? Math.round(reachedDone.filter(c => c.reopenCount).length / reachedDone.length * 100) : 0;
  const dups = open.filter(c => open.some(o => o !== c && o.cat === c.cat && dist(o.ll, c.ll) < 150 && o.created < c.created));
  const byArea = AREAS.map(a => ({ a: a.name, ll: a.ll, n: open.filter(c => c.area === a.name).reduce((s, c) => s + c.supporters, 0), k: open.filter(c => c.area === a.name).length })).sort((x, y) => y.n - x.n);
  const maxA = Math.max(1, ...byArea.map(x => x.n));
  const byCat = Object.keys(CATS).map(k => [k, open.filter(c => c.cat === k).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);

  $("#main").innerHTML = head("Jalpally ward dashboard", "Located, de-duplicated complaints routed to the right department.", WHO.ward) +
  `<div class="kpis">
    <div class="kpi"><b>${open.length}</b><span>Open complaints</span></div>
    <div class="kpi ${late.length ? "warn" : ""}"><b>${late.length}</b><span>Escalated or overdue</span></div>
    <div class="kpi"><b>${waiting.length}</b><span>Awaiting resident confirmation</span></div>
    <div class="kpi ok"><b>${verified.length}</b><span>Verified fixed by residents</span></div>
    <div class="kpi"><b>${reopenRate}%</b><span>Reopen rate (of work marked done)</span></div>
  </div>
  ${dups.length ? `<div class="dup" style="margin-bottom:16px">${ic("users", 16)} <b>${dups.length} possible duplicate${dups.length > 1 ? "s" : ""}</b> detected (same category within 150 m). ${dups.map(d => `<a href="#/ward/t/${d.id}">${d.id}</a>`).join(", ")}</div>` : ""}
  <div class="two">
    <div class="panel"><div class="spread" style="margin-bottom:10px"><h3 style="margin:0">Hotspot map</h3><span class="row" style="gap:10px;font-size:12px;color:var(--muted)"><span><span class="dot" style="color:#163a73"></span> open</span><span><span class="dot" style="color:#c2412d"></span> overdue</span><span><span class="dot" style="color:#a06a00"></span> awaiting confirm</span><span><span class="dot" style="color:#2e9b45"></span> verified</span></span></div><div class="map tall" id="wMap"></div></div>
    <div>
      <div class="panel"><h3>Recurring problem spots</h3><div class="hot">${byArea.filter(x => x.k).map(x => `<div><span><b>${esc(x.a)}</b> <span class="muted" style="font-size:12.5px">${x.k} open · ${x.n} resident${x.n > 1 ? "s" : ""}</span></span><span></span><div class="bar"><i style="width:${x.n / maxA * 100}%"></i></div></div>`).join("") || `<p class="muted">No open complaints.</p>`}</div></div>
      <div class="panel"><h3>Open by category</h3><div class="row">${byCat.map(([k, n]) => `<span class="chip" style="background:${CATS[k].soft};color:${CATS[k].color};font-size:13.5px;padding:6px 12px">${CATS[k].short} <b>${n}</b></span>`).join("")}</div></div>
      <div class="panel"><h3>Needs action now</h3>${[...late, ...all.filter(c => c.status === "submitted" || c.status === "reopened")].filter((c, i, a) => a.indexOf(c) === i).slice(0, 5).map(c => `<a class="ticket" href="#/ward/t/${c.id}" style="grid-template-columns:1fr auto"><div><div class="tid">${c.id}</div><div class="t1" style="font-size:14px">${CATS[c.cat].short} · ${esc(c.landmark || c.area)}</div></div><div class="rt">${statusChip(c)}</div></a>`).join("") || `<p class="muted">All caught up.</p>`}</div>
    </div>
  </div>`;
  const m = makeMap($("#wMap"), { zoom: 15 });
  if (m) {
    byArea.filter(x => x.k).forEach(x => L.circle(x.ll, { radius: 80 + x.n * 25, color: "#ee7d1b", weight: 1, fillColor: "#ee7d1b", fillOpacity: .12 }).addTo(m));
    all.forEach(c => L.marker(c.ll, { icon: pinIcon(statusColor(c), c.supporters > 1 ? c.supporters : "") }).addTo(m)
      .bindPopup(`<b>${c.id}</b><br>${CATS[c.cat].short} · ${esc(c.landmark || c.area)}<br>${STATUS[c.status].label}${isLate(c) ? " · overdue" : ""}<br><a href="#/ward/t/${c.id}">Open →</a>`));
    const b = L.latLngBounds(all.map(c => c.ll)); if (b.isValid()) m.fitBounds(b.pad(.15));
  }
}

let qFilter = "all";
function queueView() {
  const F = {
    all: ["All", () => true], new: ["New", c => c.status === "submitted"], prog: ["In progress", c => ["acknowledged", "assigned"].includes(c.status)],
    late: ["Escalated / overdue", c => isOpen(c) && c.status !== "done" && (isLate(c) || c.level > 0)], reopen: ["Reopened", c => c.status === "reopened"], wait: ["Awaiting confirm", c => c.status === "done"], closed: ["Verified", c => c.status === "verified"]
  };
  const list = S.complaints.filter(F[qFilter][1]).sort((a, b) => (isLate(b) - isLate(a)) || (b.created - a.created));
  $("#main").innerHTML = head("Complaint queue", "Every complaint has a photo, GPS location and an escalation timer.", WHO.ward) +
  `<div class="filters">${Object.entries(F).map(([k, [l, f]]) => `<button data-f="${k}" class="${qFilter === k ? "on" : ""}">${l} · ${S.complaints.filter(f).length}</button>`).join("")}</div>
  <div class="panel" style="padding:8px 8px 0;overflow-x:auto"><table class="tbl"><thead><tr><th>ID</th><th>Issue</th><th class="hide-s">Department</th><th>Status</th><th class="hide-s">Timer</th></tr></thead><tbody>
  ${list.map(c => `<tr class="click" data-id="${c.id}"><td style="white-space:nowrap"><span class="tid" style="font-family:ui-monospace,Menlo,monospace;font-size:12.5px;color:var(--navy-2);font-weight:600">${c.id}</span><br><span class="muted" style="font-size:12px">${ago(c.created)}</span></td>
    <td>${catChip(c.cat)} ${esc(c.landmark || c.area)}<br><span class="muted" style="font-size:12.5px">${esc(c.area)}${c.supporters > 1 ? ` · ${c.supporters} residents` : ""}${c.rwa ? " · via RWA" : ""}</span></td>
    <td class="hide-s">${esc(c.dept || "—")}</td><td>${statusChip(c)}</td><td class="hide-s">${isOpen(c) && c.status !== "done" ? left(c) : "—"}</td></tr>`).join("") || `<tr><td colspan="5" class="empty">Nothing here.</td></tr>`}
  </tbody></table></div>`;
  $$(".filters button").forEach(b => b.onclick = () => { qFilter = b.dataset.f; render(); });
  $$("tr.click").forEach(tr => tr.onclick = () => go("t", tr.dataset.id));
}

/* ---------- RWA ---------- */
function colonyView() {
  const list = S.complaints.filter(c => c.rwa || c.area === RWA_AREA);
  const late = list.filter(isLate), wait = list.filter(c => c.status === "done" && c.rwa);
  $("#main").innerHTML = head("Colony tracker", "One shared record of every complaint raised by or for your members, so nobody chases the same thing twice.", WHO.rwa) +
  `<div class="kpis" style="grid-template-columns:repeat(4,1fr)">
    <div class="kpi"><b>${list.filter(isOpen).length}</b><span>Open</span></div>
    <div class="kpi ${late.length ? "warn" : ""}"><b>${late.length}</b><span>Overdue</span></div>
    <div class="kpi"><b>${wait.length}</b><span>Need a resident to confirm</span></div>
    <div class="kpi ok"><b>${list.filter(c => c.status === "verified").length}</b><span>Verified fixed</span></div>
  </div>
  ${wait.length ? `<div class="verify" style="margin-bottom:16px"><h3>Visit and confirm with the resident</h3><p class="muted" style="font-size:14px">These residents don't use the app. Check the work with them, then confirm or reopen on their behalf.</p><div class="row" style="margin-top:10px">${wait.map(c => `<a class="btn btn-green btn-sm" href="#/rwa/c/${c.id}">${c.id} · ${esc(c.by)}</a>`).join("")}</div></div>` : ""}
  ${list.map(c => ticketRow(c, `#/rwa/c/${c.id}`)).join("")}`;
}

/* ---------- UPDATES ---------- */
function updatesView() {
  const list = S.notifs.filter(n => S.pref === "all" || MAJOR.has(n.type));
  const icn = { submitted: ["plus", "navy"], acknowledged: ["check", "navy"], assigned: ["users", "violet"], done: ["check", "amber"], verified: ["check", "green"], escalated: ["up", "red"], reopened: ["back", "saffron"], merged: ["users", "navy"] };
  const col = { navy: ["var(--navy-soft)", "var(--navy)"], violet: ["var(--violet-soft)", "var(--violet)"], amber: ["var(--amber-soft)", "var(--amber)"], green: ["var(--green-soft)", "var(--green-2)"], red: ["var(--red-soft)", "var(--red)"], saffron: ["var(--saffron-soft)", "var(--saffron-2)"] };
  const prev = S.readUpTo;
  $("#main").innerHTML = head("Updates", "Sent by app notification and WhatsApp. You choose how much you hear.", WHO.citizen) +
  `<div class="two"><div class="panel">
    <div class="spread" style="margin-bottom:6px"><h3 style="margin:0">Notifications</h3>
    <div class="filters" style="margin:0"><button data-p="all" class="${S.pref === "all" ? "on" : ""}">Every stage</button><button data-p="major" class="${S.pref === "major" ? "on" : ""}">Major only</button></div></div>
    ${list.map(n => { const [i, k] = icn[n.type] || ["bell", "navy"]; return `<a class="notif" href="#/citizen/c/${n.id}" style="text-decoration:none;color:inherit${n.t > prev ? ";background:linear-gradient(90deg,#fff7ef,transparent)" : ""}"><span class="ni" style="background:${col[k][0]};color:${col[k][1]}">${ic(i, 16)}</span><span><b>${n.id}</b>${n.t > prev ? ` <span class="chip saffron">New</span>` : ""}<p>${esc(n.text)}</p><span>${ago(n.t)}</span></span></a>`; }).join("") || `<p class="empty">No updates yet.</p>`}
  </div>
  <div class="panel"><h3>The same updates on WhatsApp</h3><div class="wa">
    ${list.slice(0, 4).reverse().map(n => `<div class="msg"><b>NagarPulse</b> · ${n.id}<br>${esc(n.text)}${n.type === "done" ? "<br><br>Reply <b>1</b> if fixed, <b>2</b> to reopen." : ""}<small>${fmt(n.t)}</small></div>`).join("")}
  </div><p class="note">Residents who never open the app still get every update, and can confirm or reopen by replying.</p></div></div>`;
  $$("[data-p]").forEach(b => b.onclick = () => { S.pref = b.dataset.p; save(); render(); });
  S.readUpTo = now(); save();
  setTimeout(() => renderNav(route()), 0);
}

/* ---------- WHATSAPP REPORTING ---------- */
let wa = null;
function waView() {
  if (!wa) wa = { step: 0, msgs: [{ me: false, t: "Namaste 🙏 This is NagarPulse Civic for Jalpally ward. Send a photo of the problem to report it." }], cat: null };
  const replies = {
    0: [["📷 Send photo", "photo"]],
    1: [["📍 Share location", "loc"]],
    2: Object.entries(CATS).slice(0, 5).map(([k, c]) => [c.short, "cat:" + k]),
    3: [["Start a new report", "new"]]
  }[wa.step];
  $("#main").innerHTML = head("Report on WhatsApp", "For people who won't install another app. Same complaint ID, same tracking.", WHO.citizen) +
  `<div class="two"><div class="panel" style="max-width:520px">
    <div class="spread" style="margin-bottom:10px"><b>NagarPulse Civic</b><span class="chip green">WhatsApp · simulated</span></div>
    <div class="wa" id="waBox" style="min-height:340px;align-content:start">${wa.msgs.map(m => `<div class="msg ${m.me ? "me" : ""}">${m.img ? `<img src="${m.img}" alt="" style="border-radius:8px;margin-bottom:4px;width:200px">` : ""}${m.t}</div>`).join("")}</div>
    <div class="row" style="margin-top:12px">${replies.map(([l, a]) => `<button class="btn btn-ghost btn-sm" data-a="${a}">${l}</button>`).join("")}</div>
  </div>
  <div class="panel"><h3>Why WhatsApp</h3><p style="font-size:14.5px;color:var(--ink-2)">44.4% of residents we surveyed had never reported a civic problem, and only 1 of 27 had ever used an app or website for it. A WhatsApp number shared in RWA groups lowers the first step to a photo and a location pin.</p><p class="note">Still to test: whether residents actually prefer WhatsApp over the app.</p></div></div>`;
  const box = $("#waBox"); box.scrollTop = box.scrollHeight;
  $$("[data-a]").forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === "photo") { wa.cat = "garbage"; wa.msgs.push({ me: true, img: scene("garbage", false), t: "" }, { me: false, t: "Got the photo 👍 Now tap 📎 → Location to share where it is." }); wa.step = 1; }
    else if (a === "loc") { wa.ll = [CENTER[0] - 0.0021, CENTER[1] + 0.0042]; wa.msgs.push({ me: true, t: `📍 Location shared · ${nearestArea(wa.ll)}` }, { me: false, t: "Thanks. What kind of problem is it?" }); wa.step = 2; }
    else if (a.startsWith("cat:")) {
      const k = a.slice(4);
      const c = createComplaint({ cat: k, ll: wa.ll, photo: "sample:before", landmark: "Shared on WhatsApp", desc: CATS[k].name + " (reported on WhatsApp)", by: "You", mine: true, rwa: false, via: "WhatsApp" });
      wa.msgs.push({ me: true, t: CATS[k].short }, { me: false, t: `✅ Registered as <b>${c.id}</b>, sent to ${CATS[k].dept}. We'll message you at every step. When the work is done, reply <b>1</b> if fixed or <b>2</b> to reopen. <a href="#/citizen/c/${c.id}">Track it</a>` });
      wa.step = 3;
    } else if (a === "new") { wa = null; }
    render();
  });
}

/* ---------- walkthrough ---------- */
function guide(open) {
  const g = $("#guidePanel"); if (g) g.remove();
  $("#guideBtn").style.display = open ? "none" : "";
  if (!open) return;
  const el = document.createElement("div"); el.id = "guidePanel"; el.className = "walk";
  el.innerHTML = `<h4>Demo walkthrough <button class="link" id="gClose">Close</button></h4><ol>
    <li><a href="#/citizen/report">Resident: report</a> a pothole with a photo and pin. Note the duplicate warning near an existing one.</li>
    <li><a href="#/ward/queue">Ward office: queue</a> → open the new complaint → acknowledge → assign → mark done with an after photo.</li>
    <li><a href="#/citizen/mine">Resident: my complaints</a> → <b>Yes, fixed</b> or <b>No, reopen</b> with a photo.</li>
    <li>Press <b>+1 day</b> in the sidebar and watch overdue complaints <b>escalate</b>.</li>
    <li><a href="#/ward/dash">Ward dashboard</a>: hotspots, duplicates, reopen rate.</li>
    <li><a href="#/rwa/assist">RWA</a>: report for a resident without a smartphone; confirm fixes with them.</li>
    <li><a href="#/citizen/whatsapp">WhatsApp</a>: report in three taps.</li></ol>`;
  document.body.appendChild(el);
  $("#gClose").onclick = () => guide(false);
}

/* ---------- boot ---------- */
load();
tick(); save();
$$(".role-switch button").forEach(b => b.onclick = () => { S.role = b.dataset.role; save(); location.hash = `#/${S.role}/${NAV[S.role][0][0]}`; });
$$("[data-adv]").forEach(b => b.onclick = () => {
  S.clock += +b.dataset.adv * H;
  const n = tick(); save(); render();
  toast(n ? `${n} complaint${n > 1 ? "s" : ""} escalated automatically` : `Clock moved ahead ${b.dataset.adv} h`);
});
$("#resetBtn").onclick = () => { S = seed(); tick(); save(); draft = null; wa = null; toast("Demo data reset"); render(); };
$("#menuBtn").onclick = () => $("#side").classList.toggle("open");
$("#guideBtn").onclick = () => guide(true);
window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
render();
})();
