/*
  OUT CHECK UI/UX Prototype
  -------------------------
  This is a static front-end prototype based on user feedback.

  Production integration points for your dev:
  - Replace simulateTeslaLogin() with same-tab redirect to /api/auth/tesla/start?next=...
  - Replace mockReports / mockVehicles with GET /api/reports/my and Tesla vehicle API data
  - Replace checkout submit with Stripe Checkout or Payment Element
  - Replace generateReport() with POST /api/reports and poll GET /api/reports/:id/status
  - Replace PDF/Email actions with backend endpoints
*/

const REPORT_PRICE = 5;

const mockVehicles = [
  {
    id: "veh_001",
    year: "2020",
    make: "Tesla",
    model: "Model 3",
    trim: "Long Range",
    nickname: "Nova",
    vinEnding: "7121",
    mileage: "42,180 mi",
    hasExistingReport: false,
  },
  {
    id: "veh_002",
    year: "2021",
    make: "Tesla",
    model: "Model Y",
    trim: "Performance",
    nickname: "Scout",
    vinEnding: "8342",
    mileage: "31,620 mi",
    hasExistingReport: true,
  },
  {
    id: "veh_003",
    year: "2019",
    make: "Tesla",
    model: "Model S",
    trim: "100D",
    nickname: "Blue",
    vinEnding: "5099",
    mileage: "68,300 mi",
    hasExistingReport: false,
  },
];

const mockReports = [
  {
    id: "rpt_002",
    vehicleId: "veh_002",
    title: "2021 Tesla Model Y Performance",
    nickname: "Scout",
    vinEnding: "8342",
    purchaseDate: "Jan 12, 2026",
    status: "Complete",
  },
];

const state = {
  flowIntent: "buy",
  isAuthenticated: false,
  selectedVehicleId: null,
  promoCode: new URLSearchParams(window.location.search).get("promo") || "",
  discountApplied: false,
  checkoutEmail: "seller@example.com",
  activeReportId: null,
};

const screens = [...document.querySelectorAll("[data-screen]")];
const toast = document.querySelector("[data-toast]");
const marketingNav = document.querySelector("[data-marketing-nav]");
const appStatus = document.querySelector("[data-app-status]");

function showScreen(name) {
  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.dataset.screen === name);
  });

  const isMarketing = name === "home";
  marketingNav.hidden = !isMarketing;
  appStatus.hidden = isMarketing || !state.isAuthenticated;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

function getSelectedVehicle() {
  return mockVehicles.find((vehicle) => vehicle.id === state.selectedVehicleId) || null;
}

function getExistingReportForVehicle(vehicleId) {
  return mockReports.find((report) => report.vehicleId === vehicleId) || null;
}

function formatVehicleTitle(vehicle) {
  return `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
}

function startFlow(intent) {
  state.flowIntent = intent;
  if (state.isAuthenticated) {
    if (intent === "access") {
      renderReports();
      showScreen("myReports");
      return;
    }
    renderVehicles();
    showScreen("vehicles");
    return;
  }
  showScreen("connect");
}

function simulateTeslaLogin() {
  // Production version:
  // window.location.href = `/api/auth/tesla/start?next=${encodeURIComponent(state.flowIntent)}`;
  state.isAuthenticated = true;
  showToast("Tesla account connected");

  if (state.flowIntent === "access") {
    renderReports();
    showScreen("myReports");
    return;
  }

  renderVehicles();
  showScreen("vehicles");
}

function renderReports() {
  const list = document.querySelector("[data-report-list]");
  const empty = document.querySelector("[data-empty-reports]");
  list.innerHTML = "";

  if (mockReports.length === 0) {
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  mockReports.forEach((report) => {
    const card = document.createElement("article");
    card.className = "report-card";
    card.innerHTML = `
      <div>
        <p class="eyebrow">${report.status}</p>
        <h2>${report.title}</h2>
        <div class="report-meta">
          <span class="meta-pill">Nickname: ${report.nickname}</span>
          <span class="meta-pill">VIN ending: ${report.vinEnding}</span>
          <span class="meta-pill">Purchased: ${report.purchaseDate}</span>
        </div>
      </div>
      <div class="button-row">
        <button class="button button-primary" type="button" data-report-id="${report.id}" data-action="open-report">View Report</button>
        <button class="button button-secondary" type="button" data-report-id="${report.id}" data-action="refresh-report">Refresh Report</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function renderVehicles() {
  const grid = document.querySelector("[data-vehicle-grid]");
  grid.innerHTML = "";

  mockVehicles.forEach((vehicle) => {
    const selected = vehicle.id === state.selectedVehicleId;
    const hasExistingReport = getExistingReportForVehicle(vehicle.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `vehicle-card${selected ? " is-selected" : ""}`;
    button.dataset.vehicleId = vehicle.id;
    button.dataset.action = "select-vehicle";
    button.innerHTML = `
      <div class="vehicle-card-header">
        <div>
          <p class="eyebrow">${hasExistingReport ? "Report available" : "Connected vehicle"}</p>
          <h2>${formatVehicleTitle(vehicle)}</h2>
          <div class="vehicle-name">Nickname: ${vehicle.nickname}</div>
        </div>
        <span class="checkmark" aria-hidden="true">✓</span>
      </div>
      <div class="vehicle-meta">
        <span class="meta-pill">${vehicle.trim}</span>
        <span class="meta-pill">VIN ending: ${vehicle.vinEnding}</span>
        <span class="meta-pill">${vehicle.mileage}</span>
      </div>
    `;
    grid.appendChild(button);
  });

  updateVehicleContinue();
}

function updateVehicleContinue() {
  const selectedVehicle = getSelectedVehicle();
  const label = document.querySelector("[data-selected-vehicle-label]");
  const cta = document.querySelector("[data-action='continue-from-vehicles']");

  if (!selectedVehicle) {
    label.textContent = "No vehicle selected";
    cta.disabled = true;
    cta.textContent = "Select a vehicle to continue";
    return;
  }

  label.textContent = `${formatVehicleTitle(selectedVehicle)} · VIN ending ${selectedVehicle.vinEnding}`;
  cta.disabled = false;
  cta.textContent = "Continue — $5";
}

function continueFromVehicles() {
  const selectedVehicle = getSelectedVehicle();
  if (!selectedVehicle) return;

  const existingReport = getExistingReportForVehicle(selectedVehicle.id);
  if (existingReport) {
    renderExistingReport(existingReport);
    showScreen("existingReport");
    return;
  }

  renderCheckout();
  showScreen("checkout");
}

function renderExistingReport(report) {
  const card = document.querySelector("[data-existing-report-card]");
  card.innerHTML = `
    <strong>${report.title}</strong>
    <div class="report-meta" style="margin-top:.6rem">
      <span class="meta-pill">VIN ending: ${report.vinEnding}</span>
      <span class="meta-pill">Purchased: ${report.purchaseDate}</span>
      <span class="meta-pill">Status: ${report.status}</span>
    </div>
  `;
}

function renderCheckout() {
  const vehicle = getSelectedVehicle() || mockVehicles[0];
  const summary = document.querySelector("[data-summary-vehicle]");
  const promoInput = document.querySelector("input[name='promo']");

  summary.innerHTML = `
    <strong>${formatVehicleTitle(vehicle)}</strong>
    <span class="vehicle-name">Nickname: ${vehicle.nickname}</span>
    <span class="vehicle-name">VIN ending: ${vehicle.vinEnding}</span>
  `;

  promoInput.value = state.promoCode;
  if (state.promoCode) {
    applyPromo(false);
  } else {
    updateCheckoutPricing();
  }
}

function applyPromo(announce = true) {
  const input = document.querySelector("input[name='promo']");
  const message = document.querySelector("[data-promo-message]");
  const value = input.value.trim().toLowerCase();

  state.promoCode = value;
  state.discountApplied = value === "freereport" || value === "free" || value === "demo";

  if (state.discountApplied) {
    message.textContent = "Promo applied. Your report is free — no card required.";
    message.hidden = false;
    if (announce) showToast("Promo applied");
  } else if (value) {
    message.textContent = "Promo code not recognized in this prototype.";
    message.hidden = false;
  } else {
    message.hidden = true;
  }

  updateCheckoutPricing();
}

function updateCheckoutPricing() {
  const paymentFields = document.querySelector("[data-payment-fields]");
  const freeConfirmation = document.querySelector("[data-free-confirmation]");
  const discountLine = document.querySelector("[data-discount-line]");
  const totalPrice = document.querySelector("[data-total-price]");
  const checkoutCta = document.querySelector("[data-checkout-cta]");
  const checkoutTitle = document.querySelector("[data-checkout-title]");
  const checkoutSubtitle = document.querySelector("[data-checkout-subtitle]");

  if (state.discountApplied) {
    paymentFields.hidden = true;
    freeConfirmation.hidden = false;
    discountLine.hidden = false;
    totalPrice.textContent = "$0.00";
    checkoutCta.textContent = "Generate Free Report";
    checkoutTitle.textContent = "Your report is free";
    checkoutSubtitle.textContent = "Confirm the email where we should send the report.";
  } else {
    paymentFields.hidden = false;
    freeConfirmation.hidden = true;
    discountLine.hidden = true;
    totalPrice.textContent = `$${REPORT_PRICE}.00`;
    checkoutCta.textContent = `Pay $${REPORT_PRICE} & Generate Report`;
    checkoutTitle.textContent = "Complete your report";
    checkoutSubtitle.textContent = "Enter your email and payment details to generate the report.";
  }
}

function submitCheckout(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  state.checkoutEmail = data.get("email") || state.checkoutEmail;
  generateReport();
}

function generateReport() {
  showScreen("generating");
  const steps = [...document.querySelectorAll("[data-progress-list] li")];
  steps.forEach((step) => step.classList.remove("is-active", "is-complete"));

  let index = 0;
  const tick = () => {
    steps.forEach((step, stepIndex) => {
      step.classList.toggle("is-complete", stepIndex < index);
      step.classList.toggle("is-active", stepIndex === index);
    });

    if (index >= steps.length) {
      const vehicle = getSelectedVehicle() || mockVehicles[0];
      state.activeReportId = `rpt_${vehicle.id}`;
      renderReport(vehicle);
      showScreen("report");
      showToast("Report ready");
      return;
    }

    index += 1;
    window.setTimeout(tick, 850);
  };

  tick();
}

function renderReport(vehicle) {
  document.querySelector("[data-report-title]").textContent = `${formatVehicleTitle(vehicle)} OUT CHECK Report`;
  document.querySelector("[data-report-subtitle]").textContent =
    `VIN ending ${vehicle.vinEnding} · ${vehicle.mileage} · Report emailed to ${state.checkoutEmail}`;

  const summary = document.querySelector("[data-buyer-summary]");
  summary.innerHTML = `
    <div class="summary-row good"><strong>Good</strong><span>Battery health was successfully pulled from connected Tesla data.</span></div>
    <div class="summary-row warning"><strong>Warning</strong><span>Basic vehicle warranty appears expired. Buyer should confirm warranty coverage before purchase.</span></div>
    <div class="summary-row review"><strong>Review</strong><span>Recent alerts were found. Ask the seller to explain whether they are resolved or recurring.</span></div>
    <div class="summary-row review"><strong>Review</strong><span>Ownership verification should be explained clearly before the buyer sends payment.</span></div>
    <div class="summary-row good"><strong>Good</strong><span>No active Tesla service visit is shown in this prototype data.</span></div>
  `;

  const vehicleDetails = document.querySelector("[data-vehicle-detail-list]");
  vehicleDetails.innerHTML = `
    <div><dt>Vehicle</dt><dd>${formatVehicleTitle(vehicle)}</dd></div>
    <div><dt>Trim</dt><dd>${vehicle.trim}</dd></div>
    <div><dt>Nickname</dt><dd>${vehicle.nickname}</dd></div>
    <div><dt>VIN</dt><dd>•••• ${vehicle.vinEnding}</dd></div>
    <div><dt>Mileage</dt><dd>${vehicle.mileage}</dd></div>
  `;
}

function openReport(reportId) {
  const report = mockReports.find((item) => item.id === reportId) || mockReports[0];
  const vehicle = mockVehicles.find((item) => item.id === report.vehicleId) || mockVehicles[0];
  state.selectedVehicleId = vehicle.id;
  state.checkoutEmail = "returning-customer@example.com";
  renderReport(vehicle);
  showScreen("report");
}

async function copyReportLink() {
  const fakeUrl = `${window.location.origin}${window.location.pathname}#report/${state.activeReportId || "demo"}`;
  try {
    await navigator.clipboard.writeText(fakeUrl);
    showToast("Report link copied");
  } catch {
    showToast("Copy failed. Use browser share instead.");
  }
}

function emailReport() {
  // Production version: POST /api/reports/:id/email
  showToast(`Report email queued for ${state.checkoutEmail}`);
}

function downloadReport() {
  // Production version: direct PDF endpoint or native share sheet with file.
  // Prototype fallback: browser print/save PDF.
  window.print();
}

function handleAction(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;

  if (action === "go-home") showScreen("home");
  if (action === "start-buy-flow") startFlow("buy");
  if (action === "start-access-flow") startFlow("access");
  if (action === "start-buy-flow-authenticated") {
    state.flowIntent = "buy";
    renderVehicles();
    showScreen("vehicles");
  }
  if (action === "show-my-reports") {
    renderReports();
    showScreen("myReports");
  }
  if (action === "show-recover") showScreen("recover");
  if (action === "simulate-tesla-login") simulateTeslaLogin();
  if (action === "select-vehicle") {
    state.selectedVehicleId = target.dataset.vehicleId;
    renderVehicles();
  }
  if (action === "continue-from-vehicles") continueFromVehicles();
  if (action === "show-vehicles") {
    renderVehicles();
    showScreen("vehicles");
  }
  if (action === "view-existing-report") {
    const report = getExistingReportForVehicle(state.selectedVehicleId);
    openReport(report?.id);
  }
  if (action === "continue-to-checkout") {
    renderCheckout();
    showScreen("checkout");
  }
  if (action === "apply-promo") applyPromo();
  if (action === "open-report") openReport(target.dataset.reportId);
  if (action === "refresh-report") {
    const report = mockReports.find((item) => item.id === target.dataset.reportId);
    const vehicle = mockVehicles.find((item) => item.id === report?.vehicleId);
    state.selectedVehicleId = vehicle?.id || null;
    renderCheckout();
    showScreen("checkout");
  }
  if (action === "copy-report-link") copyReportLink();
  if (action === "email-report") emailReport();
  if (action === "download-report") downloadReport();
}

function handleRecover(event) {
  event.preventDefault();
  showToast("If a report exists, a secure link has been sent");
  renderReports();
  showScreen("myReports");
}

function init() {
  document.addEventListener("click", handleAction);
  document.querySelector("[data-form='checkout']").addEventListener("submit", submitCheckout);
  document.querySelector("[data-form='recover']").addEventListener("submit", handleRecover);

  // Auto-apply promo links like /?promo=freereport after checkout renders.
  if (state.promoCode) {
    showToast(`Promo detected: ${state.promoCode}`);
  }
}

init();
