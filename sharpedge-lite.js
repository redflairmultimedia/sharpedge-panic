// sharpedge-lite.js
// 🔧 Edit these variables if needed:
const COMPANY_NAME = "Sharp Edge Security";
const ALERT_EMAIL  = "redflairmultimedia@gmail.com"; // recipient for FormSubmit
const WHATSAPP_NUM = "27627560615";                 // numbers only, no plus
const MONTHLY_DAYS = 30;
const ANNUAL_DAYS  = 365;
const MONTHLY_PRICE = 99;
const ANNUAL_PRICE  = 999;

// Internal keys used in localStorage
const USER_KEY = "sharpedge_user";
const SUB_KEY  = "sharpedge_sub";

// Helper: show/hide popup elements (assumes those IDs exist in your AppOwls HTML)
function _show(id){ const el = document.getElementById(id); if(el) el.style.display = "flex"; }
function _hide(id){ const el = document.getElementById(id); if(el) el.style.display = "none"; }

// Load existing data
let user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
let sub  = JSON.parse(localStorage.getItem(SUB_KEY) || "null");

window.addEventListener("load", () => {
  // If AppOwls removed elements or IDs differ, console.log for debug
  try {
    if(!user) _show("userPopup");
    else if(!sub || !sub.active) _show("payPopup");
    else activate();
  } catch(e){ console.warn("Init error:", e); }
});

// Save user details (called from HTML button onclick)
function saveUser(){
  try {
    const name = (document.getElementById("userName")||{}).value || "";
    const phone= (document.getElementById("userPhone")||{}).value || "";
    const email= (document.getElementById("userEmail")||{}).value || "";
    if(!name||!phone||!email){ alert("Please complete all fields."); return; }
    user = { name, phone, email };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    _hide("userPopup");
    _show("payPopup");
  } catch(e){ console.error("saveUser error:", e); }
}

// Demo payment (simulate success)
function demoPayment(){
  sub = { active:true, expiry: addDays(MONTHLY_DAYS) };
  localStorage.setItem(SUB_KEY, JSON.stringify(sub));
  _hide("payPopup");
  activate();
  alert("Demo payment successful. Panic buttons activated.");
}

// PayPal Sandbox placeholder (replace when ready)
function payWithPayPal(){
  // TODO: Replace this with PayPal Smart Buttons code (your client ID) when ready.
  window.open("https://www.sandbox.paypal.com/signin","_blank");
  demoPayment(); // simulate success for demo/presentation
}

// PayFast Sandbox placeholder
function payWithPayFast(){
  // TODO: Replace with your PayFast hosted checkout URL (sandbox or live)
  window.open("https://sandbox.payfast.co.za/eng/process","_blank");
  demoPayment(); // simulate success for demo
}

// Activate UI (badge + show panic buttons)
function activate(){
  try {
    const badge = document.getElementById("subStatus");
    if(badge){ badge.textContent = "Subscription Active"; badge.style.background = "#1ec31e"; }
    const panic = document.getElementById("panicSection");
    if(panic) panic.style.display = "block";
  } catch(e){ console.warn("activate error", e); }
}

// Main panic send function (called via onclick from embedded HTML)
async function sendAlert(type){
  try {
    if(!navigator.geolocation){ alert("Geolocation not supported by your browser."); return; }

    // get location (best-effort)
    navigator.geolocation.getCurrentPosition(async pos => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      const mapLink = `https://www.google.com/maps?q=${lat},${lon}`;
      const timestamp = new Date().toLocaleString();

      const message =
        `🚨 ${COMPANY_NAME} ALERT 🚨\n\n` +
        `Type: ${type}\n` +
        `Name: ${user?.name || "Unknown"}\n` +
        `Phone: ${user?.phone || "Unknown"}\n` +
        `Email: ${user?.email || "Unknown"}\n` +
        `Location: ${lat}, ${lon}\n` +
        `Map: ${mapLink}\n` +
        `Time: ${timestamp}`;

      // vibrate if supported
      if(navigator.vibrate) navigator.vibrate(180);

      // send email using FormSubmit (AJAX)
      try {
        const fd = new FormData();
        fd.append("message", message);
        await fetch(`https://formsubmit.co/ajax/${ALERT_EMAIL}`, { method: "POST", body: fd });
      } catch(e){
        console.warn("Email send failed (FormSubmit):", e);
      }

      // open WhatsApp chat
      try {
        const waUrl = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(message)}`;
        window.open(waUrl, "_blank");
      } catch(e){
        console.warn("WhatsApp open failed:", e);
      }

      alert("Alert sent.");
    }, err => {
      console.warn("Geolocation error:", err);
      alert("Unable to get location. Please ensure location is enabled.");
    }, { timeout: 8000, enableHighAccuracy: true });
  } catch(e){
    console.error("sendAlert error:", e);
  }
}

// Utility: add days (returns ISO)
function addDays(days){
  const d = new Date();
  d.setDate(d.getDate() + Number(days));
  return d.toISOString();
}
add lite panic script
