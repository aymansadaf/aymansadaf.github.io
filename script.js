/* =========================================================
   Aymanul Sadaf Portfolio - script.js
   Features: mobile dropdown nav, theme toggle, JS-rendered
   project gallery (array of objects + JSON), form validation.
   ========================================================= */
"use strict";

// JS is running, so swap the no-JS fallback off
document.documentElement.classList.remove("no-js");

/* ---------- Project data: array of objects ---------- */
const projects = [
  {
    id: "cloud-resume",
    title: "Cloud Resume Challenge on AWS",
    category: "Cloud",
    status: "Complete",
    description:
      "A serverless resume website hosted on S3 behind CloudFront with HTTPS from ACM and a custom domain in Route 53. A visitor counter calls API Gateway and a Python Lambda that updates DynamoDB, and GitHub Actions deploys every push.",
    tags: ["AWS", "Lambda", "DynamoDB", "CloudFront", "GitHub Actions"],
    image: "images/project1.jpg",
    alt: "Architecture diagram: browser to CloudFront and S3, plus API Gateway to Lambda to DynamoDB, deployed by GitHub Actions"
  },
  {
    id: "port-scanner",
    title: "Multithreaded Port Scanner",
    category: "Security",
    status: "Complete",
    description:
      "A Python command-line scanner that checks a range of TCP ports on a lab host using a pool of threads, so a full scan finishes in seconds instead of minutes. Results are saved to SQLite for later comparison.",
    tags: ["Python", "socket", "threading", "sqlite3"],
    image: "images/project2.jpg",
    alt: "Illustration of the port scanner's terminal output listing open ports 22, 80 and 443 on a lab host"
  },
  {
    id: "audit-tool",
    title: "Unified Security Audit Tool",
    category: "Security",
    status: "In progress",
    description:
      "Combining my separate security scripts into one menu-driven audit tool. Each scan saves its findings to a SQLite database so results can be compared over time and exported as a report.",
    tags: ["Python", "SQLite", "CLI", "Reporting"],
    image: "images/project3.jpg",
    alt: "Mockup of the audit tool's text menu with options for port scan, log review, integrity check and report"
  },
  {
    id: "log-analyzer",
    title: "Log Analyzer",
    category: "Security",
    status: "Complete",
    description:
      "Parses authentication logs with regular expressions to count failed logins by IP address and flag likely brute-force attempts, then prints a short summary of the most active sources.",
    tags: ["Python", "regex", "log analysis"],
    image: "images/project4.jpg",
    alt: "Illustration of the log analyzer's terminal summary showing failed login counts by IP address"
  },
  {
    id: "file-integrity",
    title: "File Integrity Monitor",
    category: "Security",
    status: "Complete",
    description:
      "Records a baseline of SHA-256 hashes for a folder, then rescans it and reports any file that was added, deleted, or changed, which is a basic way to spot tampering.",
    tags: ["Python", "hashlib", "sqlite3"],
    image: "images/project5.jpg",
    alt: "Illustration of the file integrity monitor's terminal output reporting one modified and one new file"
  },
  {
    id: "portfolio",
    title: "This Portfolio Website",
    category: "Web",
    status: "Complete",
    description:
      "A mobile-first, accessible portfolio built without frameworks: keyboard-friendly dropdown menu, dark mode, a JavaScript-generated gallery, and client-side form validation. It scores 100 in all four Lighthouse categories.",
    tags: ["HTML", "CSS Grid", "JavaScript", "GitHub Pages"],
    image: "images/project6.jpg",
    alt: "Screenshot of this portfolio's home page on a desktop screen"
  }
];

const STORAGE_KEYS = { theme: "theme", projects: "portfolioProjects", filter: "projectFilter" };

/* ---------- Small safe-storage helpers (reusable, with parameters) ---------- */
function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    /* Storage can be blocked (private mode); the site still works. */
  }
}

function readFromStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

/* ---------- 1. Mobile dropdown navigation ---------- */
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("primary-nav");
const menuLabel = menuToggle.querySelector(".menu-label");
const desktopQuery = window.matchMedia("(min-width: 768px)");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  navLinks.classList.toggle("is-open", isOpen);
  menuLabel.textContent = isOpen ? "Close" : "Menu";
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

// Close the menu after choosing a link (phones)
navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a") && !desktopQuery.matches) {
    setMenuOpen(false);
  }
});

// Escape closes the menu and returns focus to the button (no keyboard trap)
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

// Clicking outside the open menu closes it
document.addEventListener("click", (event) => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  if (isOpen && !event.target.closest(".navbar")) {
    setMenuOpen(false);
  }
});

// Reset menu state when resizing up to desktop
desktopQuery.addEventListener("change", (event) => {
  if (event.matches) {
    setMenuOpen(false);
  }
});

/* ---------- Highlight the nav link for the section in view ---------- */
const sectionIds = ["home", "about", "skills", "projects", "contact"];

function markCurrentLink(id) {
  navLinks.querySelectorAll("a").forEach((link) => {
    if (link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          markCurrentLink(entry.target.id);
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}

/* ---------- 2. Dark / light theme toggle ---------- */
const themeToggle = document.getElementById("theme-toggle");
const themeLabel = themeToggle.querySelector(".theme-label");
const themeIcon = themeToggle.querySelector(".theme-icon");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";
  themeIcon.innerHTML = isDark ? "&#9788;" : "&#9790;";
  themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function getInitialTheme() {
  const saved = readFromStorage(STORAGE_KEYS.theme);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

applyTheme(getInitialTheme());

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  saveToStorage(STORAGE_KEYS.theme, next);
});

/* ---------- 3. Project gallery rendered from data ---------- */
const projectGrid = document.getElementById("project-grid");
const filterBar = document.getElementById("filter-bar");
const projectCount = document.getElementById("project-count");
const jsonOutput = document.getElementById("json-output");

// JSON.stringify: cache the project list; JSON.parse: read it back
function loadProjects() {
  const json = JSON.stringify(projects);
  saveToStorage(STORAGE_KEYS.projects, json);
  const stored = readFromStorage(STORAGE_KEYS.projects);
  try {
    const parsed = JSON.parse(stored || json);
    return Array.isArray(parsed) && parsed.length ? parsed : projects;
  } catch (e) {
    return projects;
  }
}

const projectData = loadProjects();

function createProjectCard(project, index) {
  const card = document.createElement("article");
  card.className = "project-card";
  card.setAttribute("aria-labelledby", `project-${project.id}`);

  const img = document.createElement("img");
  img.src = project.image;
  img.alt = project.alt;
  img.width = 800;
  img.height = 500;
  img.decoding = "async";
  img.loading = index < 1 ? "eager" : "lazy";

  const body = document.createElement("div");
  body.className = "project-body";

  const meta = document.createElement("p");
  meta.className = "project-meta";
  meta.textContent = project.category;

  const title = document.createElement("h3");
  title.id = `project-${project.id}`;
  title.textContent = project.title;

  const status = document.createElement("span");
  status.className = project.status === "Complete" ? "status status-done" : "status status-progress";
  status.textContent = project.status === "Complete" ? "✓ Complete" : "◔ In progress";

  const desc = document.createElement("p");
  desc.textContent = project.description;

  const tagList = document.createElement("ul");
  tagList.className = "tag-list";
  tagList.setAttribute("aria-label", "Technologies used");
  for (const tag of project.tags) {
    const li = document.createElement("li");
    li.className = "tag";
    li.textContent = tag;
    tagList.appendChild(li);
  }

  body.append(meta, title, status, desc, tagList);
  card.append(img, body);
  return card;
}

function renderProjects(category) {
  const list = category === "All"
    ? projectData
    : projectData.filter((project) => project.category === category);

  projectGrid.innerHTML = "";
  let index = 0;
  for (const project of list) {
    projectGrid.appendChild(createProjectCard(project, index));
    index += 1;
  }

  const label = category === "All" ? "all categories" : category;
  projectCount.textContent = `Showing ${list.length} of ${projectData.length} projects (${label}).`;
}

function buildFilterButtons(activeCategory) {
  const categories = ["All", ...new Set(projectData.map((p) => p.category))];
  filterBar.innerHTML = "";
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-btn";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));
    button.addEventListener("click", () => {
      filterBar.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      renderProjects(category);
      saveToStorage(STORAGE_KEYS.filter, category);
    });
    filterBar.appendChild(button);
  });
}

let startFilter = readFromStorage(STORAGE_KEYS.filter) || "All";
if (startFilter !== "All" && !projectData.some((p) => p.category === startFilter)) {
  startFilter = "All";
}
buildFilterButtons(startFilter);
renderProjects(startFilter);
jsonOutput.textContent = JSON.stringify(projectData, null, 2);

/* ---------- 4. Contact form validation ---------- */
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const messageField = document.getElementById("message");
const charCount = document.getElementById("char-count");
const dateField = document.getElementById("date");

// Date can't be in the past: set min to today (local time)
const today = new Date();
const todayISO = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateField.min = todayISO;

document.getElementById("year").textContent = String(today.getFullYear());

// Friendly message for a field, based on the HTML5 validity state
function getErrorMessage(field) {
  const v = field.validity;
  const labels = {
    name: "Full name",
    email: "Email",
    topic: "Topic",
    date: "Follow-up date",
    method: "Reply method",
    message: "Message",
    consent: "Confirmation"
  };
  const label = labels[field.name] || "This field";

  if (v.valueMissing) {
    if (field.type === "checkbox") return "Please check the box to confirm.";
    if (field.type === "radio") return "Please choose a reply method.";
    if (field.tagName === "SELECT") return "Please choose a topic.";
    return `${label} is required.`;
  }
  if (v.typeMismatch && field.type === "email") return "Enter a valid email address, like name@example.com.";
  if (v.tooShort) return `${label} must be at least ${field.minLength} characters (you have ${field.value.length}).`;
  if (v.tooLong) return `${label} must be ${field.maxLength} characters or fewer.`;
  if (v.patternMismatch) {
    if (field.name === "name") return "Use letters, spaces, apostrophes, or hyphens only.";
    if (field.name === "email") return "Enter a valid email address, like name@example.com.";
  }
  if (v.rangeUnderflow) return "Pick today or a future date.";
  if (v.badInput) return `${label} isn't a valid value.`;
  return "";
}

function showFieldError(field, message) {
  const errorId = field.type === "radio" ? "method-error" : `${field.id}-error`;
  const errorEl = document.getElementById(errorId);
  if (field.type === "radio") {
    form.querySelectorAll('input[name="method"]').forEach((r) => {
      r.setAttribute("aria-invalid", String(Boolean(message)));
    });
  } else {
    field.setAttribute("aria-invalid", String(Boolean(message)));
  }
  if (errorEl) errorEl.textContent = message;
}

function validateField(field) {
  // Trim text so "     " doesn't count as a real answer
  if ((field.type === "text" || field.tagName === "TEXTAREA") && field.value !== field.value.trim()) {
    field.value = field.value.trim();
  }
  const message = getErrorMessage(field);
  showFieldError(field, message);
  return message;
}

function getFieldsToCheck() {
  const fields = [];
  const seenRadio = new Set();
  form.querySelectorAll("input, select, textarea").forEach((field) => {
    if (field.type === "radio") {
      if (seenRadio.has(field.name)) return;
      seenRadio.add(field.name);
    }
    fields.push(field);
  });
  return fields;
}

function showStatus(type, html) {
  formStatus.className = `form-status is-${type}`;
  formStatus.innerHTML = html;
  formStatus.focus();
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Live character counter
messageField.addEventListener("input", () => {
  charCount.textContent = String(messageField.value.length);
});

// Re-check a field when the user leaves it (only after they've typed)
form.addEventListener("focusout", (event) => {
  const field = event.target;
  if (field.matches("input:not([type=radio]), select, textarea") && field.value !== "") {
    validateField(field);
  }
});

// Clear a field's error as soon as it becomes valid
form.addEventListener("input", (event) => {
  const field = event.target;
  if (field.getAttribute("aria-invalid") === "true" && getErrorMessage(field) === "") {
    showFieldError(field, "");
  }
});

form.addEventListener("change", (event) => {
  const field = event.target;
  if (field.type === "radio" || field.type === "checkbox" || field.tagName === "SELECT") {
    validateField(field);
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const problems = [];
  let firstInvalid = null;

  for (const field of getFieldsToCheck()) {
    const message = validateField(field);
    if (message) {
      problems.push({ id: field.type === "radio" ? field.id || "" : field.id, message, field });
      if (!firstInvalid) firstInvalid = field;
    }
  }

  if (problems.length > 0) {
    const items = problems.map((p) => `<li>${escapeHTML(p.message)}</li>`).join("");
    showStatus(
      "error",
      `⚠︎ Please fix ${problems.length} ${problems.length === 1 ? "problem" : "problems"} before sending:<ul>${items}</ul>`
    );
    // Move keyboard focus to the first field that needs fixing
    firstInvalid.focus({ preventScroll: false });
    return;
  }

  const name = document.getElementById("name").value.trim().split(" ")[0];
  showStatus(
    "success",
    `✓ Thanks, ${escapeHTML(name)}! Your message passed validation. (This is a demo form, so nothing was actually sent.)`
  );
  form.reset();
  charCount.textContent = "0";
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
});

form.addEventListener("reset", () => {
  form.querySelectorAll(".error").forEach((el) => { el.textContent = ""; });
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  charCount.textContent = "0";
});
