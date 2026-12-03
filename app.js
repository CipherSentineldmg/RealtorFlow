// RealtorFlow Command Center — app.js
// License key formats (both accepted):
// 1) RF-PRO-XXXX-XXXX where each X is an uppercase letter or digit (A-Z, 0-9).
//    Validation is offline only: format check + checksum.
//    Checksum: sum of char codes of the 8 key characters; valid when sum % 7 === 0.
//    Example of a valid key (checksum: 8 x "1" = 392, 392 % 7 === 0): RF-PRO-1111-1111.
// 2) Gumroad license key: XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX (8-8-8-8, A-Z, 0-9).
//    Validation is format-only offline; Gumroad validates the key server-side at purchase.
//    Example: AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDDD.
// Buy Pro ($39 USD, one-time): https://carlight5.gumroad.com/l/xplsvn
const LS_KEY = "realtorflow_license";
const LS_LEADS = "realtorflow_leads";

const PROMPTS = [
  "Write a 150-word listing description for a {beds}-bed, {baths}-bath {type} at {address}, {city}, {state}, priced at {price}, in a warm and inviting tone.",
  "Write a short, punchy MLS headline (under 80 characters) for a {sqft} sq ft {type} in {city}, {state}.",
  "Write a luxury-style listing description for a high-end {type} in {city}, {state}, emphasizing finishes, views, and lifestyle.",
  "Write a first-time-buyer-friendly description for a starter home in {city}, {state}, focusing on affordability and move-in readiness.",
  "Write a social media caption (Instagram) for a new listing at {address}, {city}, with a call to action to book a tour.",
  "Write a Facebook post announcing an open house for a {beds}-bed home in {city}, {state}, with date, time, and key features.",
  "Write a follow-up email to a buyer who toured {address}, {city}, asking for feedback and next steps.",
  "Write a follow-up email to a seller after a listing appointment, summarizing value and next steps.",
  "Write a cold outreach email to a homeowner in {city}, {state} who may consider selling in the next 6 months.",
  "Write a text message script to re-engage a lead who went quiet for 14 days.",
  "Write a voicemail script (30 seconds) for a new buyer lead from an online inquiry.",
  "Write a just-sold announcement for {address}, {city}, {state}, celebrating the sellers and inviting neighbors to get a home value estimate.",
  "Write a just-listed announcement for a {type} in {city}, {state}, priced at {price}.",
  "Write a price-reduction announcement that reframes the home as a fresh opportunity.",
  "Write a buyer consultation agenda covering budget, timeline, must-haves, and next steps.",
  "Write a seller consultation agenda covering pricing, staging, photography, and marketing plan.",
  "Write a neighborhood guide paragraph for {city}, {state}, covering schools, parks, commute, and dining.",
  "Write an open house invitation email for a {beds}-bed, {baths}-bath home at {address}, {city}.",
  "Write a thank-you note to a client after closing on their home in {city}, {state}.",
  "Write a referral request message to a past client, asking for introductions to friends or family thinking of moving.",
  "Write a market update email for homeowners in {city}, {state}, summarizing recent sales trends in plain language.",
  "Write a showing feedback request email to a buyer's agent after a tour of {address}, {city}.",
  "Write a staging checklist introduction for sellers preparing a {type} for photos.",
  "Write a closing-day message to a buyer, congratulating them and sharing what happens next.",
  "Write a 30-day post-closing check-in message to a new homeowner in {city}, {state}."
];

function isValidLicense(key) {
  const k = (key || "").trim().toUpperCase();
  // Gumroad license key: 8-8-8-8 uppercase letters/digits (format only; Gumroad validates server-side).
  if (/^[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}-[A-Z0-9]{8}$/.test(k)) return true;
  const m = /^RF-PRO-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(k);
  if (!m) return false;
  const chars = (m[1] + m[2]).split("");
  const sum = chars.reduce((a, c) => a + c.charCodeAt(0), 0);
  return sum % 7 === 0;
}

function getLeads() {
  try { return JSON.parse(localStorage.getItem(LS_LEADS) || "[]"); } catch (e) { return []; }
}
function saveLeads(leads) { localStorage.setItem(LS_LEADS, JSON.stringify(leads)); }

function fmtPrice(n) {
  const v = Number(n);
  return isFinite(v) && v > 0 ? "$" + v.toLocaleString("en-US") : "";
}

function toneLine(tone) {
  if (tone === "Luxury") return "Crafted in an elegant, upscale voice.";
  if (tone === "Family") return "Warm, friendly, and family-focused.";
  if (tone === "Investor") return "Direct and numbers-focused, highlighting rental and resale potential.";
  return "Clear, welcoming, and professional.";
}

function generateListing() {
  const g = (id) => (document.getElementById(id).value || "").trim();
  const address = g("f-address"), city = g("f-city"), state = g("f-state"),
    price = g("f-price"), beds = g("f-beds"), baths = g("f-baths"),
    sqft = g("f-sqft"), type = g("f-type") || "home", tone = g("f-tone") || "Professional";
  const priceStr = fmtPrice(price);
  const title = [beds ? beds + "-Bed " : "", type ? type.charAt(0).toUpperCase() + type.slice(1) + " " : "", "in ", city, state ? ", " + state : "", priceStr ? " — " + priceStr : ""].join("");
  const desc = [
    "Welcome to " + (address || "this beautiful home") + (city ? " in " + city : "") + (state ? ", " + state : "") + ".",
    beds && baths ? "This " + type + " offers " + beds + " bedrooms and " + baths + " bathrooms" + (sqft ? " across " + sqft + " sq ft" : "") + "." : "",
    priceStr ? "Offered at " + priceStr + "." : "",
    toneLine(tone),
    "Schedule a tour today to see it in person."
  ].filter(Boolean).join(" ");
  const tags = ["#RealEstate", "#HomeForSale", city ? "#" + city.replace(/[^A-Za-z0-9]/g, "") + "RealEstate" : "", state ? "#" + state + "Homes" : "", "#JustListed"].filter(Boolean).join(" ");
  document.getElementById("out-title").textContent = title || "Your listing title will appear here.";
  document.getElementById("out-desc").textContent = desc;
  document.getElementById("out-tags").textContent = tags;
  document.getElementById("output").classList.remove("hidden");
}

function copyText(id) {
  const el = document.getElementById(id);
  const text = el ? el.textContent : "";
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
  } else { fallbackCopy(text); }
}
function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) {}
  document.body.removeChild(ta);
}
function shareListing() {
  const title = document.getElementById("out-title").textContent;
  const desc = document.getElementById("out-desc").textContent;
  const text = title + "\n\n" + desc;
  if (navigator.share) { navigator.share({ title: "New Listing", text: text }).catch(function () {}); }
  else { copyText("out-desc"); alert("Sharing is not supported in this browser — description copied to clipboard."); }
}

function renderPrompts() {
  const list = document.getElementById("prompt-list");
  if (!list) return;
  list.innerHTML = "";
  PROMPTS.forEach(function (p, i) {
    const li = document.createElement("li");
    li.className = "rounded border p-3 text-sm bg-white";
    li.textContent = (i + 1) + ". " + p;
    list.appendChild(li);
  });
}

function renderLeads() {
  const tbody = document.getElementById("lead-rows");
  if (!tbody) return;
  const leads = getLeads();
  tbody.innerHTML = "";
  leads.forEach(function (lead, i) {
    const tr = document.createElement("tr");
    tr.className = "border-t";
    const cells = [lead.name, lead.email, lead.phone, lead.status, lead.notes];
    cells.forEach(function (c) {
      const td = document.createElement("td");
      td.className = "px-2 py-2 text-sm";
      td.textContent = c || "";
      tr.appendChild(td);
    });
    const td = document.createElement("td");
    td.className = "px-2 py-2";
    const del = document.createElement("button");
    del.className = "text-red-600 text-sm underline";
    del.textContent = "Delete";
    del.onclick = function () { const l = getLeads(); l.splice(i, 1); saveLeads(l); renderLeads(); };
    td.appendChild(del);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });
  document.getElementById("lead-count").textContent = leads.length + " lead" + (leads.length === 1 ? "" : "s");
}

function addLead(e) {
  e.preventDefault();
  const g = (id) => (document.getElementById(id).value || "").trim();
  const lead = { name: g("l-name"), email: g("l-email"), phone: g("l-phone"), status: g("l-status"), notes: g("l-notes") };
  if (!lead.name) { alert("Name is required."); return; }
  const leads = getLeads();
  leads.push(lead);
  saveLeads(leads);
  e.target.reset();
  renderLeads();
}

function unlockPro() {
  const key = document.getElementById("license-key").value;
  if (isValidLicense(key)) {
    localStorage.setItem(LS_KEY, key.trim().toUpperCase());
    applyLicense();
    document.getElementById("license-msg").textContent = "Pro unlocked. Welcome!";
  } else {
    document.getElementById("license-msg").textContent = "Invalid license key. Check the format: RF-PRO-XXXX-XXXX or Gumroad XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX.";
  }
}

function applyLicense() {
  const key = localStorage.getItem(LS_KEY) || "";
  const pro = isValidLicense(key);
  document.getElementById("pro-section").classList.toggle("hidden", !pro);
  document.getElementById("free-badge").textContent = pro ? "PRO" : "FREE";
  document.getElementById("license-form").classList.toggle("hidden", pro);
  if (pro) { renderPrompts(); renderLeads(); }
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("gen-form").addEventListener("submit", function (e) { e.preventDefault(); generateListing(); });
  document.getElementById("license-form").addEventListener("submit", function (e) { e.preventDefault(); unlockPro(); });
  document.getElementById("lead-form").addEventListener("submit", addLead);
  document.getElementById("btn-copy-title").addEventListener("click", function () { copyText("out-title"); });
  document.getElementById("btn-copy-desc").addEventListener("click", function () { copyText("out-desc"); });
  document.getElementById("btn-copy-tags").addEventListener("click", function () { copyText("out-tags"); });
  document.getElementById("btn-share").addEventListener("click", shareListing);
  applyLicense();
});
