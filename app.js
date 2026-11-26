const SPEAKERS = {
  "SPK-1": {
    name: "Amina Danjuma",
    initials: "AD",
    role: "Principal Systems Architect",
    org: "NorthBridge Cloud",
    bio: "Specializes in fault-tolerant distributed systems, observability, and operational readiness across high-growth platforms."
  },
  "SPK-2": {
    name: "Ibrahim Musa",
    initials: "IM",
    role: "Network Security Lead",
    org: "SecuraNet Labs",
    bio: "Focuses on enterprise network segmentation, packet telemetry, and hands-on incident response training."
  },
  "SPK-3": {
    name: "Dr. Yusuf K.",
    initials: "YK",
    role: "Curriculum & EdTech Specialist",
    org: "LearnCore Institute",
    bio: "Researches structured assessment workflows, digital literacy pedagogy, and classroom-ready learning tools."
  },
  "SPK-4": {
    name: "Chidi Nwosu",
    initials: "CN",
    role: "Front-End Staff Engineer",
    org: "CraftUI Systems",
    bio: "Builds fast, modular web interfaces using semantic HTML, responsive CSS, and clean client-side state patterns."
  },
  "SPK-5": {
    name: "Zainab Bello",
    initials: "ZB",
    role: "Product Design Lead",
    org: "InclusiveGrid Studio",
    bio: "Designs accessible, multilingual, and right-to-left ready interfaces for schools, public services, and modern web apps."
  }
};

const SESSIONS = [
  {
    id: "S-01",
    speakerId: "SPK-1",
    day: "Day 1",
    time: "09:00 – 10:00",
    room: "Main Auditorium",
    track: "Keynote",
    title: "Opening Keynote: Designing Reliable Digital Infrastructure at Scale",
    summary: "How regional teams architect resilient services, clear incident playbooks, and sustainable workflows."
  },
  {
    id: "S-02",
    speakerId: "SPK-2",
    day: "Day 1",
    time: "10:30 – 12:00",
    room: "Lab Room B",
    track: "Engineering",
    title: "Packet Inspection, Network Segmentation & Practical Threat Defense",
    summary: "Hands-on walkthrough of traffic analysis, VLAN hygiene, and spotting anomalous connections early."
  },
  {
    id: "S-03",
    speakerId: "SPK-3",
    day: "Day 1",
    time: "14:00 – 15:30",
    room: "Hall C",
    track: "EdTech",
    title: "Classroom-to-Cloud: Assessment Tools & Structured Learning Flows",
    summary: "Practical patterns for computer-based testing, progress tracking, and accessible student interfaces."
  },
  {
    id: "S-04",
    speakerId: "SPK-4",
    day: "Day 2",
    time: "09:30 – 11:00",
    room: "Main Auditorium",
    track: "Engineering",
    title: "Modular Front-End Architecture Without Over-Engineering",
    summary: "Structuring clean HTML, CSS, and JavaScript components for fast load times and easy maintenance."
  },
  {
    id: "S-05",
    speakerId: "SPK-5",
    day: "Day 2",
    time: "11:30 – 13:00",
    room: "Workshop Studio 1",
    track: "EdTech",
    title: "Bilingual & Accessible UI Patterns for Diverse Learners",
    summary: "Typography, right-to-left readiness, keyboard navigation, and clear visual hierarchy in web apps."
  }
];

const DEFAULT_TICKETS = [
  {
    id: "T-STD",
    name: "Standard Delegate Pass",
    price: 15000,
    totalSeats: 120,
    remainingSeats: 48,
    featured: false,
    perks: [
      "Full 2-day access to Keynotes & Track Talks",
      "Digital conference badge & session materials",
      "Networking lounge & tea/coffee breaks"
    ]
  },
  {
    id: "T-PRO",
    name: "All-Access + Workshop Pass",
    price: 35000,
    totalSeats: 50,
    remainingSeats: 11,
    featured: true,
    perks: [
      "Everything in Standard Delegate Pass",
      "Reserved seat in hands-on Engineering & EdTech labs",
      "Lunch service & printed certificate of participation"
    ]
  },
  {
    id: "T-STU",
    name: "Student & Educator Pass",
    price: 5000,
    totalSeats: 80,
    remainingSeats: 24,
    featured: false,
    perks: [
      "Full 2-day access for students & classroom teachers",
      "Career & portfolio review clinic entry",
      "Valid school/student ID verified at check-in"
    ]
  }
];

const DEFAULT_QA = {
  "S-01": [
    { author: "Tariq S.", question: "What is the single most impactful runbook improvement for small engineering teams?", time: "Saved" }
  ],
  "S-02": [
    { author: "Ngozi A.", question: "Which filter patterns help isolate lateral movement fastest during lab drills?", time: "Saved" }
  ]
};

let tickets = JSON.parse(localStorage.getItem("atds_tickets") || "null") || structuredClone(DEFAULT_TICKETS);
let agendaIds = JSON.parse(localStorage.getItem("atds_agenda") || "[]");
let passes = JSON.parse(localStorage.getItem("atds_passes") || "[]");
let sessionQuestions = JSON.parse(localStorage.getItem("atds_qa") || "null") || structuredClone(DEFAULT_QA);

let selectedDay = "all";
let selectedTrack = "all";

function saveEventState() {
  localStorage.setItem("atds_tickets", JSON.stringify(tickets));
  localStorage.setItem("atds_agenda", JSON.stringify(agendaIds));
  localStorage.setItem("atds_passes", JSON.stringify(passes));
  localStorage.setItem("atds_qa", JSON.stringify(sessionQuestions));
  document.getElementById("agendaCount").textContent = agendaIds.length;
  document.getElementById("passesCount").textContent = passes.length;
}

function formatNaira(amount) {
  return "₦" + Number(amount || 0).toLocaleString("en-NG");
}

function renderSchedule() {
  const query = document.getElementById("scheduleSearch").value.trim().toLowerCase();

  const filtered = SESSIONS.filter((s) => {
    const spk = SPEAKERS[s.speakerId];
    const matchDay = selectedDay === "all" || s.day === selectedDay;
    const matchTrack = selectedTrack === "all" || s.track === selectedTrack;
    const matchQ =
      !query ||
      s.title.toLowerCase().includes(query) ||
      spk.name.toLowerCase().includes(query) ||
      s.room.toLowerCase().includes(query);
    return matchDay && matchTrack && matchQ;
  });

  if (filtered.length === 0) {
    document.getElementById("scheduleList").innerHTML =
      `<p class="muted-text" style="padding:1rem">No sessions match your current filter.</p>`;
    return;
  }

  document.getElementById("scheduleList").innerHTML = filtered
    .map((s) => {
      const spk = SPEAKERS[s.speakerId];
      const isSaved = agendaIds.includes(s.id);
      const qCount = (sessionQuestions[s.id] || []).length;

      return `
        <article class="session-card">
          <div class="session-time">
            ${s.day} &bull; ${s.time}
            <small>${s.room}</small>
          </div>
          <div>
            <span class="track-badge">${s.track}</span>
            <h3 class="session-title">${s.title}</h3>
            <p class="muted-text"><strong>${spk.name}</strong> (${spk.role}) — ${s.summary}</p>
          </div>
          <div class="session-actions">
            <button type="button" class="btn btn-outline btn-sm bookmark-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${s.id}">
              ${isSaved ? "In My Agenda ✓" : "+ Save Session"}
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-open-qa="${s.id}">
              Speaker &amp; Q&amp;A (${qCount})
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSpeakers() {
  document.getElementById("speakersGrid").innerHTML = Object.entries(SPEAKERS)
    .map(([spkId, spk]) => {
      const linkedSession = SESSIONS.find((s) => s.speakerId === spkId);
      return `
        <article class="speaker-card">
          <div style="display:flex;align-items:center;gap:0.75rem">
            <div class="speaker-avatar">${spk.initials}</div>
            <div>
              <h3 style="font-size:1rem">${spk.name}</h3>
              <div class="speaker-role">${spk.role} &bull; ${spk.org}</div>
            </div>
          </div>
          <p class="muted-text">${spk.bio}</p>
          ${
            linkedSession
              ? `<button type="button" class="btn btn-outline btn-sm" style="margin-top:auto" data-open-qa="${linkedSession.id}">
                   View Session &amp; Ask Question
                 </button>`
              : ""
          }
        </article>
      `;
    })
    .join("");
}

function renderTickets() {
  document.getElementById("ticketsGrid").innerHTML = tickets
    .map((t) => {
      const isLow = t.remainingSeats <= 15 && t.remainingSeats > 0;
      const soldOut = t.remainingSeats <= 0;
      return `
        <article class="ticket-card ${t.featured ? "featured" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem">
            <h3 style="font-size:1.12rem">${t.name}</h3>
            <span class="seat-pill ${isLow ? "low" : ""}">
              ${soldOut ? "Sold Out" : `${t.remainingSeats} left`}
            </span>
          </div>
          <div class="ticket-price">${formatNaira(t.price)} <span class="muted-text" style="font-size:0.82rem;font-weight:500">/ pass</span></div>
          <ul class="ticket-perks">
            ${t.perks.map((p) => `<li>${p}</li>`).join("")}
          </ul>
          <button type="button" class="btn ${t.featured ? "btn-accent" : "btn-primary"} btn-block" data-buy-ticket="${t.id}" ${soldOut ? "disabled" : ""}>
            ${soldOut ? "Sold Out" : "Register & Get Pass"}
          </button>
        </article>
      `;
    })
    .join("");
}

// Speaker Profile & Session Q&A Modal
const qaModal = document.getElementById("qaModal");

function openQaModal(sessionId) {
  const session = SESSIONS.find((s) => s.id === sessionId);
  if (!session) return;
  const spk = SPEAKERS[session.speakerId];

  document.getElementById("qaModalTitle").textContent = `${session.day} • ${session.title}`;

  function drawQaBody() {
    const items = sessionQuestions[session.id] || [];
    document.getElementById("qaModalBody").innerHTML = `
      <div class="speaker-bio-box">
        <strong>Speaker: ${spk.name}</strong> — <span class="speaker-role">${spk.role}, ${spk.org}</span>
        <p class="muted-text" style="margin-top:0.35rem">${spk.bio}</p>
      </div>

      <form id="submitQuestionForm" class="form-stack">
        <div>
          <label for="qaAuthorInput">Your Name (Optional)</label>
          <input type="text" id="qaAuthorInput" name="author" placeholder="e.g. Attendee" />
        </div>
        <div>
          <label for="qaTextInput">Ask a Question for ${spk.name} *</label>
          <textarea id="qaTextInput" name="question" rows="2" placeholder="What would you like covered during Q&A?" required></textarea>
        </div>
        <button type="submit" class="btn btn-accent btn-sm">Submit Session Question</button>
      </form>

      <div class="qa-list">
        <h4 style="font-size:0.9rem">Submitted Questions (${items.length})</h4>
        ${
          items.length
            ? items
                .map(
                  (q) => `
                  <div class="qa-item">
                    <strong>${q.author}</strong> <span class="muted-text">&bull; ${q.time}</span>
                    <p style="margin-top:0.2rem">${q.question}</p>
                  </div>
                `
                )
                .join("")
            : `<p class="muted-text">No questions submitted yet for this talk.</p>`
        }
      </div>
    `;

    document.getElementById("submitQuestionForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const author = (fd.get("author") || "").trim() || "Anonymous Attendee";
      const question = (fd.get("question") || "").trim();
      if (!question) return;

      if (!sessionQuestions[session.id]) sessionQuestions[session.id] = [];
      sessionQuestions[session.id].unshift({
        author,
        question,
        time: "Just now"
      });

      saveEventState();
      renderSchedule();
      drawQaBody();
    });
  }

  drawQaBody();
  qaModal.classList.remove("hidden");
}

document.getElementById("closeQaModalBtn").addEventListener("click", () => qaModal.classList.add("hidden"));
qaModal.addEventListener("click", (e) => {
  if (e.target === qaModal) qaModal.classList.add("hidden");
});

// Registration Modal
const regModal = document.getElementById("regModal");
function openRegModal(ticketId) {
  const tier = tickets.find((t) => t.id === ticketId);
  if (!tier || tier.remainingSeats <= 0) return;

  document.getElementById("regModalTitle").textContent = `Register — ${tier.name}`;
  document.getElementById("regModalBody").innerHTML = `
    <form id="ticketRegForm" class="form-stack">
      <div>
        <label>Attendee Full Name *</label>
        <input type="text" name="attendeeName" placeholder="e.g. Abdullah Mubarak" required />
      </div>
      <div>
        <label>Email Address *</label>
        <input type="email" name="email" placeholder="attendee@example.com" required />
      </div>
      <div>
        <label>Organization / School / Role</label>
        <input type="text" name="org" placeholder="e.g. Educator / Web Developer" />
      </div>
      <div>
        <label>Quantity (${tier.remainingSeats} seats remaining)</label>
        <select id="regQtySelect" name="qty">
          ${Array.from({ length: Math.min(5, tier.remainingSeats) }, (_, i) => i + 1)
            .map((n) => `<option value="${n}">${n} ${n === 1 ? "Pass" : "Passes"}</option>`)
            .join("")}
        </select>
      </div>
      <div id="regTotalLine" style="font-weight:800;font-size:1rem">
        Total: ${formatNaira(tier.price)}
      </div>
      <button type="submit" class="btn btn-accent btn-block">Complete Registration</button>
    </form>
    <div id="regConfirmation" class="pass-confirmation hidden"></div>
  `;

  const qtySelect = document.getElementById("regQtySelect");
  const totalLine = document.getElementById("regTotalLine");
  qtySelect.addEventListener("change", () => {
    totalLine.textContent = `Total: ${formatNaira(tier.price * Number(qtySelect.value))}`;
  });

  document.getElementById("ticketRegForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const qty = Number(qtySelect.value);
    const passCode = "ATDS-26-" + Math.floor(1000 + Math.random() * 8999);

    tier.remainingSeats = Math.max(0, tier.remainingSeats - qty);

    const newPass = {
      passCode,
      attendeeName: fd.get("attendeeName").trim(),
      email: fd.get("email").trim(),
      org: fd.get("org").trim() || "Independent Delegate",
      ticketName: tier.name,
      qty,
      totalPaid: tier.price * qty
    };

    passes.unshift(newPass);
    saveEventState();
    renderTickets();

    e.target.classList.add("hidden");
    const conf = document.getElementById("regConfirmation");
    conf.innerHTML = `
      <strong>Registration Confirmed!</strong><br />
      Pass ID: <strong>${newPass.passCode}</strong><br />
      Delegate: ${newPass.attendeeName} (${qty} × ${newPass.ticketName})<br />
      Amount: <strong>${formatNaira(newPass.totalPaid)}</strong>
    `;
    conf.classList.remove("hidden");
  });

  regModal.classList.remove("hidden");
}

document.getElementById("closeRegModalBtn").addEventListener("click", () => regModal.classList.add("hidden"));
regModal.addEventListener("click", (e) => {
  if (e.target === regModal) regModal.classList.add("hidden");
});

// Side Drawer
const sideDrawer = document.getElementById("sideDrawer");
function openDrawer(mode) {
  const titleEl = document.getElementById("drawerTitle");
  const bodyEl = document.getElementById("drawerBody");

  if (mode === "agenda") {
    titleEl.textContent = "My Saved Agenda";
    const savedSessions = SESSIONS.filter((s) => agendaIds.includes(s.id));
    bodyEl.innerHTML = savedSessions.length
      ? savedSessions
          .map(
            (s) => `
            <div class="pass-card-item" style="border-style:solid;border-color:var(--border)">
              <small style="color:var(--accent);font-weight:700">${s.day} &bull; ${s.time} &bull; ${s.room}</small>
              <strong style="display:block;margin:0.2rem 0">${s.title}</strong>
              <span class="muted-text">${SPEAKERS[s.speakerId].name}</span>
            </div>
          `
          )
          .join("")
      : `<p class="muted-text">No sessions saved yet. Click "+ Save Session" on any talk in the schedule.</p>`;
  } else {
    titleEl.textContent = "My Event Passes";
    bodyEl.innerHTML = passes.length
      ? passes
          .map(
            (p) => `
            <div class="pass-card-item">
              <div style="display:flex;justify-content:space-between;margin-bottom:0.25rem">
                <strong>${p.passCode}</strong>
                <span class="seat-pill">Confirmed</span>
              </div>
              <strong>${p.attendeeName}</strong>
              <div class="muted-text">${p.org}</div>
              <div style="margin-top:0.35rem">${p.qty} × ${p.ticketName} &bull; <strong>${formatNaira(p.totalPaid)}</strong></div>
            </div>
          `
          )
          .join("")
      : `<p class="muted-text">No passes registered yet. Choose a ticket tier to register.</p>`;
  }

  sideDrawer.classList.remove("hidden");
}

document.getElementById("openAgendaBtn").addEventListener("click", () => openDrawer("agenda"));
document.getElementById("openPassesBtn").addEventListener("click", () => openDrawer("passes"));
document.getElementById("closeDrawerBtn").addEventListener("click", () => sideDrawer.classList.add("hidden"));
sideDrawer.addEventListener("click", (e) => {
  if (e.target === sideDrawer) sideDrawer.classList.add("hidden");
});

// Filters & Delegated Clicks
document.getElementById("dayFilterPills").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-day]");
  if (!pill) return;
  document.querySelectorAll("#dayFilterPills .pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  selectedDay = pill.dataset.day;
  renderSchedule();
});

document.getElementById("trackFilterPills").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-track]");
  if (!pill) return;
  document.querySelectorAll("#trackFilterPills .pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  selectedTrack = pill.dataset.track;
  renderSchedule();
});

document.getElementById("scheduleSearch").addEventListener("input", renderSchedule);

document.addEventListener("click", (e) => {
  const bmBtn = e.target.closest("[data-bookmark-id]");
  if (bmBtn) {
    const id = bmBtn.dataset.bookmarkId;
    if (agendaIds.includes(id)) {
      agendaIds = agendaIds.filter((item) => item !== id);
    } else {
      agendaIds.push(id);
    }
    saveEventState();
    renderSchedule();
    return;
  }

  const qaBtn = e.target.closest("[data-open-qa]");
  if (qaBtn) {
    openQaModal(qaBtn.dataset.openQa);
    return;
  }

  const buyBtn = e.target.closest("[data-buy-ticket]");
  if (buyBtn) {
    openRegModal(buyBtn.dataset.buyTicket);
  }
});

saveEventState();
renderSchedule();
renderSpeakers();
renderTickets();