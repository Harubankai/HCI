
(function () {
  "use strict";

  var NAV = [
    ["dashboard", "Dashboard", "layout-dashboard"],
    ["student", "Student Information", "user-round"],
    ["course", "Course Selection", "book-open"],
    ["subjects", "Subject Selection", "clipboard-check"],
    ["schedule", "Schedule Review", "calendar-days"],
    ["summary", "Enrollment Summary", "file-text"],
    ["payment", "Payment Information", "wallet-cards"],
    ["status", "Enrollment Status", "shield-check"],
    ["announcements", "Announcements", "bell"],
    ["notifications", "Notifications", "circle-help"],
    ["help", "Help & Support", "info"],
    ["settings", "Settings", "settings"],
    ["heuristics", "UI/UX Heuristics", "sliders-horizontal"]
  ];
  var STEPS = ["Student information", "Course selection", "Subject selection", "Schedule review", "Enrollment summary", "Submit enrollment"];
  var courses = [
    { name: "BS Computer Science", dept: "School of Computing", desc: "Explore algorithms, intelligent systems, and computational thinking.", year: "2nd–4th Year" },
    { name: "Bachelor of Elementary Education", dept: "School of Education", desc: "Prepare to create confident, curious, and capable young learners.", year: "2nd–4th Year" },
    { name: "Bachelor of Secondary Education", dept: "School of Education", desc: "Develop subject mastery and the craft of meaningful teaching.", year: "2nd–4th Year" }
  ];
  var subjects = [
    { code: "CS 201", name: "Web Development", desc: "Design and build accessible web experiences.", units: 3, instructor: "Banjo Alingod", days: ["Mon", "Wed"], time: "8:00–10:00 AM", room: "Com Lab 1", start: 8, end: 10 },
    { code: "CS 202", name: "Database Management", desc: "Model, query, and protect relational data.", units: 3, instructor: "Kurt Renan Nuguid", days: ["Tue", "Thu"], time: "9:00–11:00 AM", room: "Com Lab 2", start: 9, end: 11 },
    { code: "CS 203", name: "Systems Analysis", desc: "Translate real needs into useful digital systems.", units: 3, instructor: "Banjo Alingod", days: ["Mon", "Wed"], time: "10:00–12:00 PM", room: "Com Lab 2", start: 10, end: 12 },
    { code: "CS 204", name: "Human Computer Interaction", desc: "Make technology clearer, kinder, and easier to use.", units: 3, instructor: "Kurt Renan Nuguid", days: ["Fri"], time: "8:00–11:00 AM", room: "Com Lab 1", start: 8, end: 11 },
    { code: "CS 205", name: "Mobile Application Design", desc: "Plan and build useful mobile experiences.", units: 3, instructor: "Banjo Alingod", days: ["Tue", "Thu"], time: "1:00–3:00 PM", room: "Com Lab 1", start: 13, end: 15 }
  ];
  var announcements = [
    ["Enrollment Deadline Extended", "August 29, 2026", "Enrollment", "The registrar has extended the deadline so every student can complete enrollment with confidence."],
    ["No Classes on August 29", "August 29, 2026", "School Announcement", "Campus offices remain open for enrollment support during the special schedule."],
    ["Enrollment Period Now Open", "August 25, 2026", "Enrollment", "Complete your academic plan for the upcoming term through this guided process."]
  ];
  var faqs = ["How do I enroll?", "How do I select subjects?", "How do I remove a subject?", "What happens when subjects conflict?", "How do I submit my enrollment?", "How do I check enrollment status?"];
  var heuristicCards = [
    ["01", "Visibility of System Status", "Progress bars, toasts, loading states, and a live enrollment timeline.", "Progress spine + Submit enrollment"],
    ["02", "Match Between System and the Real World", "Student language, registrar vocabulary, familiar calendar and payment patterns.", "Student record + schedule"],
    ["03", "User Control and Freedom", "Back, edit, remove, cancel, undo, and Escape-to-close modal behavior.", "Remove subject confirmation"],
    ["04", "Consistency and Standards", "Shared navigation, action styles, badges, and predictable page structure.", "Global sidebar + buttons"],
    ["05", "Error Prevention", "Duplicate prevention, unit limits, and schedule conflict checks before commit.", "Subject selection"],
    ["06", "Recognition Rather Than Recall", "Student context and selected subjects remain visible while building a plan.", "Selection rail"],
    ["07", "Flexibility and Efficiency of Use", "Search, filter, sort, quick actions, and responsive navigation.", "Subject toolbar"],
    ["08", "Aesthetic and Minimalist Design", "Editorial hierarchy keeps the important action visually first.", "Dashboard composition"],
    ["09", "Error Recovery", "Human-readable messages explain what needs fixing and offer a path forward.", "Form validation + toasts"],
    ["10", "Help and Documentation", "FAQ accordion, six-step guide, and direct registrar contact.", "Help & support"]
  ];

  var state = {
    authed: localStorage.getItem("rose-auth") === "true",
    page: "login",
    mobileOpen: false,
    dark: localStorage.getItem("rose-theme") === "dark",
    selected: loadSelectedSubjects(),
    course: "BS Computer Science",
    student: { id: "2026-0001", name: "Edison", email: "edison@college.com", contact: "+639 123456789", dob: "2005-04-18", address: "Paniqui, Tarlac", year: "2nd Year", section: "CS-2A" },
    status: "Pending",
    toastMsg: "",
    modal: null,
    pendingSubject: null,
    query: "",
    filter: "All",
    sort: "code",
    loginError: "",
    faq: null,
    formError: "",
    saving: false,
    read: [],
    landingMobileOpen: false
  };
  state.page = state.authed ? "dashboard" : "login";

  function loadSelectedSubjects() {
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem("rose-subjects") || "[]"); } catch (e) { saved = []; }
    var valid = saved.filter(function (code) { return subjects.some(function (s) { return s.code === code; }); });
    return valid.length ? valid : ["CS 201"];
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function icon(name, size, extraClass) {
    return '<i data-lucide="' + name + '" width="' + (size || 17) + '" height="' + (size || 17) + '" class="' + (extraClass || "") + '"></i>';
  }
  function peso(n) { return "₱" + Math.round(n).toLocaleString(); }
  function setDeep(obj, path, value) {
    var parts = path.split(".");
    var target = obj;
    for (var i = 0; i < parts.length - 1; i++) target = target[parts[i]];
    target[parts[parts.length - 1]] = value;
  }

  function getSelectedSubjects() {
    return state.selected.map(function (code) { return subjects.find(function (s) { return s.code === code; }); }).filter(Boolean);
  }
  function getUnits() { return getSelectedSubjects().reduce(function (a, s) { return a + s.units; }, 0); }
  function getTuition() { return 35500 + Math.max(0, getUnits() - 15) * 900; }
  function getFilteredSubjects() {
    return subjects
      .filter(function (s) { return (state.filter === "All" || s.units === Number(state.filter)) && (s.code + " " + s.name).toLowerCase().indexOf(state.query.toLowerCase()) !== -1; })
      .sort(function (a, b) { return state.sort === "name" ? a.name.localeCompare(b.name) : a.code.localeCompare(b.code); });
  }

  function Logo() {
    return '<div class="brand"><div class="brand-mark"><img src="assets/school-logo.jpg" alt="School logo"></div><div><b>ONLINE ENROLLMENT</b><small>Samput, Paniqui, Tarlac</small></div></div>';
  }
  function Badge(text, tone) {
    return '<span class="badge ' + (tone || "neutral") + '"><span class="badge-dot"></span>' + esc(text) + "</span>";
  }
  function SectionTitle(eyebrow, title, note) {
    return '<div class="section-title"><div><span class="eyebrow">' + esc(eyebrow) + "</span><h1>" + esc(title) + "</h1></div>" + (note ? "<p>" + esc(note) + "</p>" : "") + "</div>";
  }
  function Progress(active) {
    var pct = Math.max(12, (active / 6) * 100);
    var steps = STEPS.map(function (s, i) {
      var done = i + 1 <= active;
      return '<span class="' + (done ? "done" : "") + '"><i>' + (done ? icon("check", 11) : i + 1) + "</i>" + esc(s) + "</span>";
    }).join("");
    return '<div class="progress-wrap"><div class="progress-head"><span>ENROLLMENT PROGRESS</span><b>Step ' + active + ' of 6</b></div><div class="progress-bar"><i style="width:' + pct + '%"></i></div><div class="progress-steps">' + steps + "</div></div>";
  }

  function renderDashboard() {
    var units = getUnits();
    var selectedCount = state.selected.length;
    return '' +
      '<div class="hero"><div>' +
      '<span class="eyebrow">THURSDAY, AUGUST 29, 2026</span>' +
      '<h1>Good evening, Edison<span class="rose-dot">.</span></h1>' +
      "<p>Your enrollment workspace is ready. Pick up where you left off or review your academic plan.</p>" +
      '<div class="hero-actions">' +
      '<button class="btn primary" data-action="go" data-arg="student">Continue enrollment ' + icon("arrow-right", 16) + "</button>" +
      '<button class="text-btn" data-action="go" data-arg="status">View enrollment status ' + icon("chevron-right", 15) + "</button>" +
      "</div></div>" +
      '<div class="hero-art"><img src="assets/campus-study-editorial.jpg" alt="Editorial campus illustration"></div>' +
      "</div>" +
      Progress(3) +
      '<div class="dashboard-grid">' +
      '<section class="card identity-card"><div class="card-heading"><div><span class="eyebrow">STUDENT INFORMATION</span><h2>Your academic record</h2></div><button class="icon-btn" data-action="go" data-arg="student">' + icon("chevron-right", 20) + "</button></div>" +
      '<div class="identity"><div class="large-avatar">E</div><div><h3>Edison</h3><p>Student ID <b>2026-0001</b></p></div></div>' +
      '<div class="data-grid"><div><small>Course</small><b>BS Computer Science</b></div><div><small>Year level</small><b>2nd Year</b></div><div><small>Section</small><b>CS-2A</b></div></div>' +
      "</section>" +
      '<section class="card status-card"><div class="status-top"><span class="eyebrow">CURRENT STATUS</span>' + Badge(state.status, "pending") + "</div>" +
      "<h2>Enrollment is awaiting approval.</h2><p>Submitted August 29, 2026. The registrar will review your academic plan next.</p>" +
      '<div class="status-meta"><span>' + icon("clock-3", 15) + ' Last updated just now</span><button class="text-btn" data-action="go" data-arg="status">See timeline ' + icon("chevron-right", 14) + "</button></div>" +
      "</section>" +
      '<section class="card quick-card"><div class="card-heading"><div><span class="eyebrow">QUICK ACTIONS</span><h2>Keep moving</h2></div></div>' +
      '<div class="quick-grid">' +
      '<button data-action="go" data-arg="subjects">' + icon("book-open", 20) + "<b>Review subjects</b><small>" + selectedCount + " selected / " + units + " units</small></button>" +
      '<button data-action="go" data-arg="schedule">' + icon("calendar-days", 20) + "<b>Review schedule</b><small>Check for conflicts</small></button>" +
      '<button data-action="go" data-arg="payment">' + icon("wallet-cards", 20) + "<b>Payment details</b><small>₱20,000 paid</small></button>" +
      "</div>" +
      "</section>" +
      '<section class="card deadline-card"><span class="eyebrow">IMPORTANT DATES</span>' +
      '<div class="deadline"><div class="date-tile"><b>29</b><small>AUG</small></div><div><b>Enrollment deadline</b><p>Today · 11:59 PM</p></div></div>' +
      '<div class="notice">' + icon("bell", 16) + "<span><b>Enrollment period is now open.</b><small>Complete your plan before the deadline.</small></span></div>" +
      "</section>" +
      "</div>";
  }

  function renderStudentPage() {
    var s = state.student;
    var fields = [["id", "Student ID"], ["name", "Full name"], ["email", "Email address"], ["contact", "Contact number"], ["dob", "Date of birth"], ["address", "Home address"]];
    var fieldHtml = fields.map(function (f) {
      var k = f[0], l = f[1];
      return '<label>' + esc(l) + ' <em>*</em><input id="field-student-' + k + '" data-bind="student.' + k + '" value="' + esc(s[k]) + '" type="' + (k === "dob" ? "date" : "text") + '"></label>';
    }).join("");
    var courseVal = s.course || "BS Computer Science";
    return '' +
      SectionTitle("STEP 1 / YOUR RECORD", "Student information", "Fill out the contact and address fields, then review the prefilled academic record before continuing.") +
      Progress(1) +
      '<div class="form-layout">' +
      '<section class="card form-card">' +
      '<div class="card-heading"><div><span class="eyebrow">REQUIRED DETAILS</span><h2>Tell us about you</h2></div>' + Badge("Profile 72% complete", "success") + "</div>" +
      '<div class="form-grid">' + fieldHtml +
      '<label>Course <select data-bind="student.course"><option ' + (courseVal === "BS Computer Science" ? "selected" : "") + ">BS Computer Science</option></select></label>" +
      '<label>Year level <select data-bind="student.year">' +
      ["2nd Year", "3rd Year", "4th Year"].map(function (y) { return "<option " + (s.year === y ? "selected" : "") + ">" + y + "</option>"; }).join("") +
      "</select></label>" +
      "</div>" +
      (state.formError ? '<div class="error-note">' + icon("alert-triangle", 16) + " " + esc(state.formError) + "</div>" : "") +
      '<div class="form-actions">' +
      '<button class="btn secondary" data-action="go" data-arg="dashboard">' + icon("arrow-left", 16) + " Back</button>" +
      '<button class="btn primary" data-action="save-student">' + (state.saving ? "Saving information..." : "Save &amp; continue " + icon("arrow-right", 16)) + "</button>" +
      "</div>" +
      "</section>" +
      '<aside class="context-card"><div class="context-icon">' + icon("user-round", 24) + "</div><span class=\"eyebrow\">WHY WE ASK</span><h3>Keep your record current.</h3>" +
      "<p>Fill out your email, contact number, birth date, and address. Your Student ID, name, course, year level, and section are already on record for review.</p>" +
      '<div class="tip">' + icon("info", 15) + "<span>Fields marked <b>*</b> are required.</span></div>" +
      "</aside>" +
      "</div>";
  }
  function renderCoursePage() {
    var list = courses.map(function (c) {
      var sel = state.course === c.name;
      return '<button class="course-card ' + (sel ? "selected" : "") + '" data-action="set-course" data-arg="' + esc(c.name) + '">' +
        '<div class="course-icon">' + icon("book-open", 20) + "</div>" +
        '<div><span class="eyebrow">' + esc(c.dept) + "</span><h2>" + esc(c.name) + "</h2><p>" + esc(c.desc) + "</p><small>" + esc(c.year) + "</small></div>" +
        '<div class="radio">' + (sel ? icon("check", 16) : "") + "</div>" +
        "</button>";
    }).join("");
    return '' +
      SectionTitle("STEP 2 / PROGRAM", "Choose your course", "Your program shapes the subjects and schedule available for this term.") +
      Progress(2) +
      '<div class="course-list">' + list + "</div>" +
      '<div class="bottom-actions">' +
      '<button class="btn secondary" data-action="go" data-arg="student">' + icon("arrow-left", 16) + " Back</button>" +
      '<button class="btn primary" data-action="next" data-arg="subjects">Continue to subjects ' + icon("arrow-right", 16) + "</button>" +
      "</div>";
  }
  function renderSubjectsPage() {
    var selected = getSelectedSubjects();
    var totalUnits = getUnits();
    var filtered = getFilteredSubjects();
    var list = filtered.map(function (s) {
      var isSel = selected.some(function (x) { return x.code === s.code; });
      return '<article class="subject-card ' + (isSel ? "is-selected" : "") + '">' +
        '<div class="subject-code">' + esc(s.code) + "</div>" +
        '<div class="subject-main"><div class="subject-title"><h2>' + esc(s.name) + "</h2>" + (isSel ? Badge("Selected", "success") : "") + "</div>" +
        "<p>" + esc(s.desc) + "</p>" +
        '<div class="subject-meta"><span><b>' + s.units + "</b> units</span><span>" + esc(s.instructor) + "</span><span>" + s.days.join(" &amp; ") + "</span><span>" + esc(s.time) + "</span><span>" + esc(s.room) + "</span></div>" +
        "</div>" +
        (isSel
          ? '<button class="btn secondary" data-action="remove-subject" data-arg="' + esc(s.code) + '">' + icon("x", 15) + " Remove</button>"
          : '<button class="btn primary" data-action="add-subject" data-arg="' + esc(s.code) + '">Add subject <span class="plus-icon">+</span></button>') +
        "</article>";
    }).join("");
    var rail = selected.length
      ? selected.map(function (s) { return '<div class="selected-row"><div><b>' + esc(s.code) + "</b><span>" + esc(s.name) + "</span></div><button data-action=\"remove-subject\" data-arg=\"" + esc(s.code) + '" aria-label="Remove ' + esc(s.name) + '">' + icon("x", 14) + "</button></div>"; }).join("")
      : '<p class="muted">Your selected subjects will appear here.</p>';
    return '' +
      SectionTitle("STEP 3 / ACADEMIC PLAN", "Select your subjects", "Choose the classes you want to take. We'll flag duplicates, unit limits, and schedule conflicts before you continue.") +
      Progress(3) +
      '<div class="subject-layout">' +
      "<section>" +
      '<div class="toolbar">' +
      '<div class="search-box">' + icon("search", 17) + '<input id="field-query" data-bind="query" value="' + esc(state.query) + '" placeholder="Search subjects or code"></div>' +
      '<select data-bind="filter"><option value="All" ' + (state.filter === "All" ? "selected" : "") + '>All units</option><option value="3" ' + (state.filter === "3" ? "selected" : "") + ">3 units</option></select>" +
      '<select data-bind="sort"><option value="code" ' + (state.sort === "code" ? "selected" : "") + '>Sort: code</option><option value="name" ' + (state.sort === "name" ? "selected" : "") + ">Sort: name</option></select>" +
      "</div>" +
      '<div class="subject-list">' + list + "</div>" +
      "</section>" +
      '<aside class="selection-rail card">' +
      '<div class="rail-head"><div><span class="eyebrow">YOUR PLAN</span><h2>Selected subjects</h2></div><span class="unit-total">' + totalUnits + "<small>units</small></span></div>" +
      rail +
      '<div class="rail-footer"><span>Target load</span><b>' + totalUnits + " / 21 units</b></div>" +
      "</aside>" +
      "</div>" +
      '<div class="bottom-actions">' +
      '<button class="btn secondary" data-action="go" data-arg="course">' + icon("arrow-left", 16) + " Back</button>" +
      '<button class="btn primary" ' + (!selected.length ? "disabled" : "") + ' data-action="next" data-arg="schedule">Review schedule ' + icon("arrow-right", 16) + "</button>" +
      "</div>";
  }
  function renderSchedulePage() {
    var days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    var selected = getSelectedSubjects();
    var cols = days.map(function (day) {
      var dayClasses = selected.filter(function (s) { return s.days.indexOf(day) !== -1; });
      var body = dayClasses.length
        ? dayClasses.map(function (s) {
          return '<div class="class-block"><b>' + esc(s.code) + "</b><strong>" + esc(s.name) + "</strong><span>" + esc(s.time) + "</span><small>" + esc(s.room) + " · " + esc(s.instructor) + '</small><button data-action="remove-subject" data-arg="' + esc(s.code) + '">' + icon("x", 12) + " Remove</button></div>";
        }).join("")
        : '<div class="open-time">' + icon("clock-3", 15) + " Open</div>";
      return '<div class="day-col"><div class="day-head">' + day + "<small>" + dayClasses.length + ' classes</small></div><div class="day-body">' + body + "</div></div>";
    }).join("");
    return '' +
      SectionTitle("STEP 4 / CHECK YOUR WEEK", "Review your schedule", "Make sure your classes fit together before moving to the summary.") +
      Progress(4) +
      '<div class="schedule-legend"><span><i class="legend-dot selected-dot"></i> Selected schedule</span><span><i class="legend-dot"></i> Open time</span><span><i class="legend-dot conflict-dot"></i> Conflict detected</span></div>' +
      '<div class="schedule-grid">' + cols + "</div>" +
      '<div class="schedule-note">' + icon("shield-check", 18) + "<span><b>No conflicts detected</b><small>Your selected classes currently fit together.</small></span></div>" +
      '<div class="bottom-actions">' +
      '<button class="btn secondary" data-action="go" data-arg="subjects">' + icon("arrow-left", 16) + " Back to subjects</button>" +
      '<button class="btn primary" data-action="next" data-arg="summary">Continue to summary ' + icon("arrow-right", 16) + "</button>" +
      "</div>";
  }
  function renderSummaryPage() {
    var s = state.student;
    var selected = getSelectedSubjects();
    var totalUnits = getUnits();
    var tuition = getTuition();
    var rows = selected.map(function (sub) {
      return '<div class="table-row"><div><b>' + esc(sub.code) + " — " + esc(sub.name) + "</b><small>" + esc(sub.instructor) + "</small></div><span>" + sub.days.join(" &amp; ") + " · " + esc(sub.time) + "<small>" + esc(sub.room) + "</small></span><b>" + sub.units + "</b></div>";
    }).join("");
    return '' +
      SectionTitle("STEP 5 / FINAL REVIEW", "Enrollment summary", "A complete view of your information before you send it to the registrar.") +
      Progress(5) +
      '<div class="summary-layout">' +
      '<section class="card summary-card">' +
      '<div class="summary-head"><div><span class="eyebrow">STUDENT INFORMATION</span><h2>' + esc(s.name) + "</h2><p>" + esc(s.id) + " · " + esc(state.course) + " · " + esc(s.year) + " · " + esc(s.section) + '</p></div><button class="text-btn" data-action="go" data-arg="student">Edit information</button></div>' +
      '<div class="summary-table"><div class="table-head"><span>SUBJECT</span><span>SCHEDULE</span><span>UNITS</span></div>' + rows + "</div>" +
      '<button class="text-btn edit-subjects" data-action="go" data-arg="subjects">Edit selected subjects ' + icon("chevron-right", 14) + "</button>" +
      "</section>" +
      '<aside class="card total-card"><span class="eyebrow">ENROLLMENT TOTAL</span>' +
      '<div class="total-line"><span>Total subjects</span><b>' + selected.length + "</b></div>" +
      '<div class="total-line"><span>Total units</span><b>' + totalUnits + "</b></div>" +
      '<div class="total-line"><span>Estimated tuition</span><b>' + peso(tuition) + "</b></div>" +
      '<div class="total-period">' + icon("calendar-days", 16) + "<span><small>ENROLLMENT PERIOD</small><b>August 25–29, 2026</b></span></div>" +
      '<button class="btn primary" data-action="open-submit-modal">Submit enrollment ' + icon("arrow-right", 16) + "</button>" +
      '<small class="fine-print">You can still edit your details after submission by contacting the registrar.</small>' +
      "</aside>" +
      "</div>";
  }
  function renderPaymentPage() {
    var tuition = getTuition();
    var paid = 20000;
    return '' +
      SectionTitle("FINANCIAL RECORD", "Payment information", "Review your payment record. Payments are recorded by the registrar.") +
      '<div class="payment-layout">' +
      '<section class="card payment-main">' +
      '<div class="payment-amount"><span class="eyebrow">REMAINING BALANCE</span><h2>' + peso(tuition - paid) + "</h2>" + Badge("Pending", "pending") + "</div>" +
      '<div class="pay-progress"><div><span>' + peso(paid) + ' paid</span><b>' + Math.round((paid / tuition) * 100) + '%</b></div><div class="progress-bar"><i style="width:' + ((paid / tuition) * 100) + '%"></i></div></div>' +
      '<div class="fee-list">' +
      "<div><span>Tuition fee</span><b>₱28,000</b></div>" +
      "<div><span>Miscellaneous fees</span><b>₱4,500</b></div>" +
      "<div><span>Laboratory fee</span><b>₱3,000</b></div>" +
      "<div><span>Other fees</span><b>" + peso(Math.max(0, tuition - 35500)) + "</b></div>" +
      '<div class="fee-total"><span>Total amount</span><b>' + peso(tuition) + "</b></div>" +
      "</div>" +
      "</section>" +
      '<aside class="card pay-note"><div class="context-icon">' + icon("credit-card", 24) + "</div><span class=\"eyebrow\">PAYMENT HISTORY</span><h3>Last payment received</h3>" +
      "<p>August 24, 2026 · Bank transfer ending in 1842</p>" +
      '<div class="notice">' + icon("check-circle-2", 16) + "<span><b>Receipt recorded</b><small>Reference: SR-2026-0824-1842</small></span></div>" +
      "</aside>" +
      "</div>";
  }
  function renderStatusPage() {
    var items = [
      ["Student information", "Completed"],
      ["Subject selection", "Completed"],
      ["Schedule review", "Completed"],
      ["Enrollment submission", "Submitted"],
      ["Admin approval", state.status],
      ["Enrollment completed", "Not yet completed"]
    ];
    var rows = items.map(function (it, i) {
      return '<div class="timeline-item ' + (i < 4 ? "complete" : i === 4 ? "current" : "") + '"><div class="timeline-icon">' + (i < 4 ? icon("check", 16) : icon("circle", 14)) + "</div><div><b>" + esc(it[0]) + "</b><span>" + esc(it[1]) + "</span></div>" + (i < items.length - 1 ? '<div class="timeline-line"></div>' : "") + "</div>";
    }).join("");
    return '' +
      SectionTitle("YOUR RECORD / LIVE STATUS", "Enrollment status", "Here's where your enrollment stands today. We'll keep this timeline updated.") +
      '<div class="status-banner"><div class="status-symbol">' + icon("clock-3", 24) + "</div><div>" + Badge(state.status, "pending") + "<h2>Your enrollment is pending approval.</h2><p>Submitted August 29, 2026 · Last updated just now</p></div></div>" +
      '<section class="card timeline">' + rows + "</section>";
  }
  function renderAnnouncements() {
    var list = announcements.map(function (a) {
      var title = a[0], date = a[1], cat = a[2], desc = a[3];
      return '<article class="card announcement"><div class="announcement-meta">' + Badge(cat, cat === "Enrollment" ? "rose" : "neutral") + "<span>" + esc(date) + "</span></div><h2>" + esc(title) + "</h2><p>" + esc(desc) + '</p><button class="text-btn">Read more ' + icon("chevron-right", 14) + "</button></article>";
    }).join("");
    return '' +
      SectionTitle("FROM THE REGISTRAR", "Announcements", "Important dates and school updates for the enrollment period.") +
      '<div class="announcement-layout"><div>' + list + '</div><img class="support-art" src="assets/registrar-help-editorial.jpg" alt="Editorial illustration of a registrar desk"></div>';
  }
  function renderNotifications() {
    var notes = [
      ["Your enrollment has been submitted.", "Just now", "Enrollment"],
      ["Your enrollment is pending approval.", "Just now", "Status"],
      ["New school announcement available.", "1 hour ago", "School"],
      ["Payment information updated.", "Yesterday", "Payment"]
    ];
    var list = notes.map(function (n, i) {
      var isRead = state.read.indexOf(i) !== -1;
      return '<div class="notification ' + (isRead ? "read" : "") + '"><div class="notification-icon">' + icon("bell", 16) + "</div><div><b>" + esc(n[0]) + "</b><span>" + esc(n[2]) + " · " + esc(n[1]) + "</span></div>" + (!isRead ? '<button data-action="mark-read" data-arg="' + i + '">Mark read</button>' : "") + "</div>";
    }).join("");
    return '' +
      SectionTitle("INBOX / 3 UNREAD", "Notifications", "A quiet place to keep track of what changed.") +
      '<div class="notification-actions"><button class="btn secondary" data-action="mark-all-read">Mark all as read</button></div>' +
      '<section class="card notifications">' + list + "</section>";
  }
  function faqAnswer(i) {
    if (i === 0) return "Start with Student Information, then move through Course Selection, Subjects, Schedule Review, and Summary. The progress bar keeps your place visible.";
    if (i === 3) return "The system checks each selected class for overlapping days and times before adding it. If there is a conflict, you'll see which classes overlap and can remove one.";
    return "Use the guided workflow and the action buttons at the bottom of each step. You can always go back and edit before submitting.";
  }
  function renderHelp() {
    var faqList = faqs.map(function (q, i) {
      var open = state.faq === i;
      return '<div class="faq-row"><button data-action="toggle-faq" data-arg="' + i + '"><span>' + esc(q) + "</span>" + icon("chevron-down", 17, open ? "rotate" : "") + "</button>" + (open ? "<p>" + esc(faqAnswer(i)) + "</p>" : "") + "</div>";
    }).join("");
    var guide = STEPS.map(function (s, i) { return '<div class="guide-step"><i>' + (i + 1) + "</i><span>" + esc(s) + "</span></div>"; }).join("");
    return '' +
      SectionTitle("REGISTRAR SUPPORT", "Help & support", "Answers, guidance, and a human point of contact when you need it.") +
      '<div class="help-layout">' +
      "<section>" +
      '<div class="search-box help-search">' + icon("search", 17) + '<input placeholder="Search help topics"></div>' +
      '<div class="card faq"><span class="eyebrow">FREQUENTLY ASKED QUESTIONS</span><h2>Find your answer</h2>' + faqList + "</div>" +
      "</section>" +
      '<aside class="card guide"><div class="context-icon">' + icon("circle-help", 24) + "</div><span class=\"eyebrow\">ENROLLMENT GUIDE</span><h2>Six steps to done.</h2>" + guide +
      '<div class="support-contact"><b>Need a person?</b><p>registrar@strose.edu<br>+63 44 555 0198</p></div>' +
      "</aside>" +
      "</div>";
  }
  function renderSettings() {
    return '' +
      SectionTitle("PREFERENCES", "Settings", "Make the enrollment workspace feel right for you. Changes save automatically.") +
      '<div class="settings-list">' +
      '<section class="card setting-card"><div class="setting-icon">' + icon("moon", 18) + "</div><div><h2>Appearance</h2><p>Choose how the registrar workspace looks.</p></div>" +
      '<button class="toggle ' + (state.dark ? "on" : "") + '" data-action="toggle-dark"><i></i></button>' +
      '<span class="setting-value">' + (state.dark ? "Dark mode" : "Light mode") + "</span>" +
      "</section>" +
      '<section class="card setting-card"><div class="setting-icon">' + icon("bell", 18) + "</div><div><h2>Notification preferences</h2><p>Receive reminders about deadlines and status updates.</p></div>" +
      '<button class="toggle on"><i></i></button><span class="setting-value">Enabled</span>' +
      "</section>" +
      '<section class="card setting-card"><div class="setting-icon">' + icon("user-round", 18) + "</div><div><h2>Account information</h2><p>Edison · 2026-0001 · edison@college.edu</p></div>" +
      '<button class="text-btn">View details ' + icon("chevron-right", 14) + "</button>" +
      "</section>" +
      "</div>";
  }
  function renderHeuristics() {
    var cards = heuristicCards.map(function (c, i) {
      return '<article class="card heuristic-card"><div class="heuristic-num">' + c[0] + "</div><h2>" + esc(c[1]) + "</h2><p>" + esc(c[2]) + '</p><div class="where"><small>APPLIED IN</small><b>' + esc(c[3]) + '</b></div><button class="text-btn" data-action="heuristic-example" data-arg="' + i + '">View example ' + icon("chevron-right", 14) + "</button></article>";
    }).join("");
    return '' +
      SectionTitle("SYSTEM GUIDE", "UI/UX heuristics", "This page explains where the system applies Nielsen's principles through actual enrollment actions.") +
      '<div class="heuristic-grid">' + cards + "</div>";
  }
  function renderModal() {
    var type = state.modal;
    var isSubmit = type === "submit", isLogout = type === "logout";
    var subject = subjects.find(function (s) { return s.code === state.pendingSubject; });
    var symbolIcon = isSubmit ? icon("clipboard-check", 22) : isLogout ? icon("log-out", 22) : icon("alert-triangle", 22);
    var eyebrow = isSubmit ? "FINAL CHECK" : isLogout ? "SIGN OUT" : "REMOVE SUBJECT";
    var title = isSubmit ? "Submit your enrollment?" : isLogout ? "Are you sure you want to log out?" : "Remove " + (subject ? subject.name : "this subject") + "?";
    var body = isSubmit ? "Please review your student information, selected subjects, schedule, and payment information before continuing." : isLogout ? "You can sign back in at any time using your student credentials." : "This will update your selected subjects and schedule. You can add it again later.";
    var confirmLabel = isSubmit ? "Confirm enrollment" : isLogout ? "Logout" : "Remove subject";
    var confirmClass = isLogout || !isSubmit ? "danger" : "primary";
    return '' +
      '<div class="modal-backdrop"><div class="modal">' +
      '<button class="modal-close" data-action="modal-close">' + icon("x", 18) + "</button>" +
      '<div class="modal-symbol ' + (isLogout ? "danger" : "") + '">' + symbolIcon + "</div>" +
      '<span class="eyebrow">' + eyebrow + "</span>" +
      "<h2>" + esc(title) + "</h2>" +
      "<p>" + esc(body) + "</p>" +
      '<div class="modal-actions"><button class="btn secondary" data-action="modal-close">Cancel</button><button class="btn ' + confirmClass + '" data-action="modal-confirm">' + confirmLabel + "</button></div>" +
      "</div></div>";
  }
  var PAGE_RENDERERS = {
    dashboard: renderDashboard,
    student: renderStudentPage,
    course: renderCoursePage,
    subjects: renderSubjectsPage,
    schedule: renderSchedulePage,
    summary: renderSummaryPage,
    payment: renderPaymentPage,
    status: renderStatusPage,
    announcements: renderAnnouncements,
    notifications: renderNotifications,
    help: renderHelp,
    settings: renderSettings,
    heuristics: renderHeuristics
  };

  function renderApp() {
    var navLabelEntry = NAV.find(function (n) { return n[0] === state.page; });
    var navLabel = navLabelEntry ? navLabelEntry[1] : "Sign in";
    var navItems = NAV.map(function (n) {
      var id = n[0], label = n[1], ic = n[2];
      return '<button class="' + (state.page === id ? "active" : "") + '" data-action="go" data-arg="' + id + '">' + icon(ic, 17) + "<span>" + esc(label) + "</span>" + (id === "notifications" ? '<i class="nav-count">3</i>' : "") + "</button>";
    }).join("");
    var pageFn = PAGE_RENDERERS[state.page] || renderDashboard;
    return '' +
      '<div class="app ' + (state.mobileOpen ? "nav-open" : "") + '">' +
      '<aside class="sidebar">' +
      '<div class="sidebar-top">' + Logo() + '<button class="close-mobile" data-action="close-mobile">' + icon("x", 18) + "</button></div>" +
      '<div class="term-label">A.Y. 2026–2027 <span>1st Term</span></div>' +
      "<nav>" + navItems + '<button class="logout-link" data-action="go" data-arg="logout">' + icon("log-out", 17) + "<span>Logout</span></button></nav>" +
      '<div class="sidebar-foot"><div class="mini-profile"><div class="avatar">E</div><div><b>Edison</b><small>2026-0001</small></div></div>' +
      '<button class="help-chip" data-action="go" data-arg="help">' + icon("circle-help", 15) + " Need help?</button>" +
      "</div>" +
      "</aside>" +
      '<main class="main">' +
      '<header class="topbar">' +
      '<button class="menu-btn" data-action="toggle-mobile">' + icon("menu", 20) + "</button>" +
      '<div class="breadcrumb">Online Enrollment ' + icon("chevron-right", 14) + " <b>" + esc(navLabel) + "</b></div>" +
      '<div class="top-actions">' +
      '<button data-action="go" data-arg="notifications" class="icon-btn" aria-label="Notifications">' + icon("bell", 18) + "<span></span></button>" +
      '<button data-action="toggle-dark" class="icon-btn" aria-label="Toggle theme">' + (state.dark ? icon("sun", 18) : icon("moon", 18)) + "</button>" +
      '<button class="logout-top" data-action="go" data-arg="logout">' + icon("log-out", 15) + " Logout</button>" +
      '<div class="top-avatar">E</div>' +
      "</div>" +
      "</header>" +
      '<div class="content">' + pageFn() + "</div>" +
      "</main>" +
      (state.toastMsg ? '<div class="toast">' + icon("check-circle-2", 18) + " " + esc(state.toastMsg) + "</div>" : "") +
      (state.modal ? renderModal() : "") +
      "</div>";
  }

  var rootEl = document.getElementById("root");

  function applyDark() {
    document.documentElement.classList.toggle("dark", state.dark);
    localStorage.setItem("rose-theme", state.dark ? "dark" : "light");
  }

  function render() {
    applyDark();
    document.body.classList.toggle("app-active", state.authed);

    if (state.authed) {
      rootEl.innerHTML = renderApp();
    } else {
      rootEl.innerHTML = "";


      var navEl = document.querySelector(".landing-nav");
      if (navEl) {
        navEl.classList.toggle("menu-open", state.landingMobileOpen);
      }

      var menuToggleBtn = document.querySelector('.landing-menu-toggle i[data-lucide]');
      if (menuToggleBtn) {
        menuToggleBtn.setAttribute("data-lucide", state.landingMobileOpen ? "x" : "menu");
      }


      var errorEl = document.getElementById("login-error-container");
      if (errorEl) {
        errorEl.innerHTML = state.loginError
          ? '<div class="error-note">' + icon("alert-triangle", 16) + esc(state.loginError) + "</div>"
          : "";
      }
    }

    afterRender();
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  }

  function renderPreserveFocus() {
    var active = document.activeElement;
    var id = active && active.id;
    var selStart = null, selEnd = null;
    if (active && typeof active.selectionStart === "number") { selStart = active.selectionStart; selEnd = active.selectionEnd; }
    render();
    if (id) {
      var el = document.getElementById(id);
      if (el) {
        el.focus();
        if (selStart != null) { try { el.setSelectionRange(selStart, selEnd); } catch (e) { } }
      }
    }
  }

  function afterRender() {
    var backdrop = rootEl.querySelector(".modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("mousedown", function (e) {
        if (e.target === backdrop) closeModal();
      });
    }
  }

  var toastTimer = null;
  function notify(msg) {
    state.toastMsg = msg;
    render();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { state.toastMsg = ""; render(); }, 3200);
  }

  function go(p) {
    if (p === "logout") { openModal("logout"); return; }
    state.page = p;
    state.mobileOpen = false;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function nextPage(p) {
    if (p === "course" && !state.course) return notify("Please select a program before continuing.");
    if (p === "summary" && state.selected.length === 0) return notify("Please select at least one subject before continuing.");
    go(p);
  }

  function openModal(type) { state.modal = type; render(); }
  function closeModal() { state.modal = null; render(); }

  function addSubject(code) {
    if (state.selected.indexOf(code) !== -1) return notify("This subject has already been selected.");
    var next = subjects.find(function (s) { return s.code === code; });
    var selectedSubjects = getSelectedSubjects();
    var conflict = selectedSubjects.find(function (s) {
      return s.days.some(function (d) { return next.days.indexOf(d) !== -1; }) && Math.max(s.start, next.start) < Math.min(s.end, next.end);
    });
    if (conflict) return notify("Schedule conflict detected. " + next.name + " overlaps with " + conflict.name + ".");
    var units = getUnits();
    if (units + next.units > 21) return notify("Unit limit reached. Remove a subject before adding another.");
    state.selected = state.selected.concat([code]);
    localStorage.setItem("rose-subjects", JSON.stringify(state.selected));
    notify(next.name + " added to your enrollment.");
  }

  function removeSubjectConfirmed() {
    if (!state.pendingSubject) return;
    state.selected = state.selected.filter(function (c) { return c !== state.pendingSubject; });
    localStorage.setItem("rose-subjects", JSON.stringify(state.selected));
    state.modal = null;
    state.pendingSubject = null;
    notify("Subject removed. Your schedule has been updated.");
  }

  function submitEnrollment() {
    state.modal = null;
    state.saving = true;
    notify("Submitting enrollment...");
    window.setTimeout(function () {
      state.saving = false;
      state.status = "Pending";
      state.page = "status";
      notify("Enrollment submitted successfully.");
    }, 1600);
  }

  function doLogout() {
    localStorage.removeItem("rose-auth");
    state.authed = false;
    state.page = "login";
    state.modal = null;
    render();
  }

  function confirmModal() {
    if (state.modal === "submit") submitEnrollment();
    else if (state.modal === "logout") doLogout();
    else removeSubjectConfirmed();
  }

  function saveStudentClick() {
    state.saving = true;
    render();
    window.setTimeout(function () {
      state.saving = false;
      var s = state.student;
      if (!s.name || !s.email || !s.contact) { state.formError = "Please complete all required student information."; render(); return; }
      state.formError = "";
      nextPage("course");
    }, 450);
  }

  function heuristicExample(i) {
    if (i === 0) { openModal("submit"); return; }
    if (i === 2) { state.page = "subjects"; state.pendingSubject = state.selected[0] || "CS 201"; state.modal = "remove"; render(); return; }
    if (i === 4) { state.page = "subjects"; notify("Schedule conflict detected. Please choose another subject."); return; }
    state.page = i === 9 ? "help" : i === 6 ? "subjects" : "dashboard";
    render();
  }

  function doLogin(form) {
    var fd = new FormData(form);
    if (fd.get("id") === "2026-0001" && fd.get("password") === "student123") {
      localStorage.setItem("rose-auth", "true");
      state.authed = true;
      state.page = "dashboard";
      state.loginError = "";
      notify("Welcome back, Edison. Your enrollment workspace is ready.");
    } else {
      state.loginError = "Login failed. Please check your Student ID and password.";
      render();
    }
  }

  function updateBinding(el) {
    var path = el.dataset.bind;
    var value = el.type === "checkbox" ? el.checked : el.value;
    setDeep(state, path, value);
    if (path.indexOf("student.") === 0) state.formError = "";
  }

  function handleAction(action, arg, el) {
    switch (action) {
      case "go": go(arg); break;
      case "toggle-mobile": state.mobileOpen = !state.mobileOpen; render(); break;
      case "close-mobile": state.mobileOpen = false; render(); break;
      case "toggle-dark": state.dark = !state.dark; render(); break;
      case "set-course": state.course = arg; render(); break;
      case "next": nextPage(arg); break;
      case "add-subject": addSubject(arg); break;
      case "remove-subject": state.pendingSubject = arg; openModal("remove"); break;
      case "save-student": saveStudentClick(); break;
      case "open-submit-modal": openModal("submit"); break;
      case "toggle-faq": state.faq = state.faq === Number(arg) ? null : Number(arg); render(); break;
      case "mark-all-read": state.read = [0, 1, 2, 3]; render(); break;
      case "mark-read": state.read = state.read.concat([Number(arg)]); render(); break;
      case "modal-close": closeModal(); break;
      case "modal-confirm": confirmModal(); break;
      case "heuristic-example": heuristicExample(Number(arg)); break;
      case "toggle-landing-menu": state.landingMobileOpen = !state.landingMobileOpen; render(); break;
      case "close-landing-menu": state.landingMobileOpen = false; render(); break;
      default: break;
    }
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    handleAction(el.dataset.action, el.dataset.arg, el);
  });
  document.addEventListener("input", function (e) {
    if (e.target.dataset && e.target.dataset.bind) {
      updateBinding(e.target);
      renderPreserveFocus();
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.dataset && e.target.dataset.bind && e.target.tagName === "SELECT") {
      updateBinding(e.target);
      render();
    }
  });
  document.addEventListener("submit", function (e) {
    var form = e.target.closest && e.target.closest('[data-action="login"]');
    if (form) { e.preventDefault(); doLogin(form); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.modal) closeModal();
  });

  render();
})();

document.addEventListener('DOMContentLoaded', function () {
  setTimeout(function () {
    function initCarousel(carouselSelector, trackSelector, slideSelector, nextSelector, prevSelector, indicatorSelector) {
      const track = document.querySelector(trackSelector);
      const slides = Array.from(document.querySelectorAll(slideSelector));
      const nextButton = document.querySelector(nextSelector);
      const prevButton = document.querySelector(prevSelector);
      const indicators = Array.from(document.querySelectorAll(indicatorSelector));

      if (!track || slides.length === 0) return;

      let currentIndex = 0;
      let slideInterval;
      const intervalTime = 5000;

      const updateSlider = (index) => {
        const visibleItems = Math.round(track.offsetWidth / slides[0].offsetWidth);
        const maxIndex = Math.max(0, slides.length - visibleItems);

        if (index > maxIndex) currentIndex = 0;
        else if (index < 0) currentIndex = maxIndex;
        else currentIndex = index;

        const slideWidthPercent = (slides[0].offsetWidth / track.offsetWidth) * 100;
        track.style.transform = `translateX(-${currentIndex * slideWidthPercent}%)`;

        slides.forEach((slide, idx) => {
          slide.classList.toggle('active', idx === currentIndex);
        });

        indicators.forEach((indicator, idx) => {
          indicator.classList.toggle('active', idx === currentIndex);
        });
      };

      // ADD THIS LINE — forces correct layout immediately on load,
      // instead of relying on default browser positioning
      updateSlider(0);

      const nextSlide = () => updateSlider(currentIndex + 1);
      const prevSlide = () => updateSlider(currentIndex - 1);

/* ...rest stays the same... */

      if (nextButton) {
        nextButton.addEventListener('click', function () {
          nextSlide();
          resetTimer();
        });
      }

      if (prevButton) {
        prevButton.addEventListener('click', function () {
          prevSlide();
          resetTimer();
        });
      }

      indicators.forEach((indicator) => {
        indicator.addEventListener('click', function (e) {
          const targetSlide = parseInt(e.target.dataset.slide);
          updateSlider(targetSlide);
          resetTimer();
        });
      });

      const startTimer = () => {
        slideInterval = setInterval(nextSlide, intervalTime);
      };

      const resetTimer = () => {
        clearInterval(slideInterval);
        startTimer();
      };

      const carouselContainer = document.querySelector(carouselSelector);
      if (carouselContainer) {
        carouselContainer.addEventListener('mouseenter', function () {
          clearInterval(slideInterval);
        });
        carouselContainer.addEventListener('mouseleave', startTimer);
      }

      window.addEventListener('resize', () => {
        updateSlider(currentIndex);
      });

      startTimer();
    }

    initCarousel('.news-carousel', '.news-carousel-track', '.news-slide', '.news-carousel .next', '.news-carousel .prev', '.news-carousel .indicator');
    initCarousel('.academic-carousel', '.academic-carousel-track', '.academic-slide', '.academic-carousel .next', '.academic-carousel .prev', '.academic-carousel .indicator');

  }, 100);
});