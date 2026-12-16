const API_BASE = "https://remote-work-productivity-and-burnout-api.onrender.com";
const FALLBACK_OPTIONS = {
  industries: ["Education", "Finance", "Healthcare", "Retail", "Tech"],
  countries: ["Australia", "Canada", "France", "Germany", "India", "Italy", "UK", "USA"],
  work_modes: ["Hybrid", "On-site", "Remote"],
  years: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]
};
const form = document.getElementById("predictionForm");
const formError = document.getElementById("formError");
const submitBtn = document.getElementById("submitBtn");
const results = document.getElementById("results");
const apiStatus = document.getElementById("apiStatus");

function setApiStatus(message, state) {
  apiStatus.className = `api-indicator ${state}`;
  apiStatus.querySelector("span:last-child").textContent = message;
}
function fillSelect(id, values, placeholder) {
  const select = document.getElementById(id);
  select.replaceChildren();
  const first = document.createElement("option");
  first.value = ""; first.textContent = placeholder; first.disabled = true; first.selected = true;
  select.appendChild(first);
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = String(value); option.textContent = String(value);
    select.appendChild(option);
  });
}
function populateOptions(data) {
  fillSelect("industry", data.industries, "Choose your industry");
  fillSelect("country", data.countries, "Choose your country");
  fillSelect("work_mode", data.work_modes, "Choose your work mode");
  fillSelect("year", data.years, "Choose a year");
  document.getElementById("year").value = String(Math.max(...data.years.map(Number)));
}
async function loadOptions() {
  try {
    const response = await fetch(`${API_BASE}/options`);
    if (!response.ok) throw new Error("Options endpoint not available");
    const data = await response.json();
    if (!data.industries || !data.countries || !data.work_modes || !data.years) throw new Error("Incomplete options");
    populateOptions(data);
    setApiStatus("Connected to the prediction API", "online");
  } catch {
    try {
      const response = await fetch(`${API_BASE}/metadata`);
      if (!response.ok) throw new Error("Metadata endpoint not available");
      const meta = await response.json();
      populateOptions(meta.options || FALLBACK_OPTIONS);
      setApiStatus("API connected · using compatible dropdown options", "online");
    } catch {
      populateOptions(FALLBACK_OPTIONS);
      setApiStatus("API not reachable · dropdowns loaded from the trained model categories", "offline");
    }
  }
}
function buildFallbackGuidance(data, values) {
  const level = String(data.burnout_level || "").toLowerCase();
  let summary = data.summary;
  if (!summary) {
    summary = level === "high"
      ? "The model predicts a high burnout category for the information entered. Consider reviewing your workload and available support."
      : level === "medium"
      ? "The model predicts a medium burnout category. Preventive adjustments may help you maintain a sustainable routine."
      : "The model predicts a low burnout category for the information entered. Continue checking in with your wellbeing as circumstances change.";
  }
  let productivityText = data.productivity_interpretation;
  if (!productivityText) {
    productivityText = "This is the productivity score estimated by the trained regression model. Interpret it in the context of the model's training data and evaluation metrics.";
  }
  let recommendations = Array.isArray(data.recommendations) ? [...data.recommendations] : [];
  if (!recommendations.length) {
    if (level === "high") recommendations.push("Consider discussing workload, priorities and available support with a manager or trusted workplace contact.");
    else if (level === "medium") recommendations.push("Review your workload and agree on realistic priorities before pressure builds.");
    else recommendations.push("Keep the work habits that support a sustainable routine and revisit them when your workload changes.");
    if (values.weekly_hours_worked >= 50) recommendations.push("Your weekly hours are near the top of the model's training range. Review workload distribution and recovery time.");
    if (values.sleep_hours_avg < 6) recommendations.push("Your reported sleep is below 6 hours. If possible, protect a consistent sleep routine and time to recover.");
    if (values.exercise_frequency_per_week <= 1) recommendations.push("Consider adding gentle movement or short activity breaks when practical.");
    if (values.job_satisfaction <= 7) recommendations.push("Reflect on which parts of your role affect your job satisfaction and what changes may help.");
    if (values.mental_health_score <= 70) recommendations.push("Consider checking what wellbeing resources or support are available to you.");
    recommendations.push("Take regular breaks and create a clear boundary between work time and personal time.");
  }
  return {
    summary,
    productivityText,
    recommendations: recommendations.slice(0, 6),
    disclaimer: data.disclaimer || "This result is an estimate based on a machine-learning model, not a medical assessment or diagnosis. Suggestions are general and should be considered alongside your own circumstances."
  };
}
function renderResults(data, values) {
  const guidance = buildFallbackGuidance(data, values);
  const level = String(data.burnout_level || "Unknown");
  const burnout = document.getElementById("burnoutLevel");
  burnout.textContent = level;
  burnout.className = `burnout-value ${level.toLowerCase()}`;
  document.getElementById("burnoutSummary").textContent = guidance.summary;
  document.getElementById("productivityScore").textContent = data.productivity_score ?? "—";
  document.getElementById("productivityText").textContent = guidance.productivityText;
  document.getElementById("confidence").textContent = data.prediction_confidence_percent != null
    ? `Probability of the predicted class: ${Number(data.prediction_confidence_percent).toFixed(1)}%`
    : "";
  const bars = document.getElementById("probabilityBars");
  bars.replaceChildren();
  const probabilities = data.burnout_probabilities || {};
  Object.entries(probabilities).forEach(([name, raw]) => {
    const percent = Math.max(0, Math.min(100, Number(raw) * 100));
    const row = document.createElement("div"); row.className = "probability-row";
    const label = document.createElement("span"); label.textContent = name;
    const track = document.createElement("div"); track.className = "probability-track";
    const fill = document.createElement("div"); fill.className = `probability-fill ${name.toLowerCase()}`; fill.style.width = `${percent}%`;
    track.appendChild(fill);
    const value = document.createElement("strong"); value.textContent = `${percent.toFixed(1)}%`;
    row.append(label, track, value); bars.appendChild(row);
  });
  if (!Object.keys(probabilities).length) {
    bars.textContent = "The API did not return class probabilities for this prediction.";
  }
  const list = document.getElementById("recommendations");
  list.replaceChildren();
  guidance.recommendations.forEach(item => {
    const li = document.createElement("li"); li.textContent = item; list.appendChild(li);
  });
  document.getElementById("disclaimer").textContent = guidance.disclaimer;
  results.hidden = false;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.textContent = "";
  if (!form.reportValidity()) return;
  const payload = {};
  for (const [key, value] of new FormData(form).entries()) {
    payload[key] = ["industry", "country", "work_mode"].includes(key)
      ? value : key === "year" ? Number.parseInt(value, 10) : Number(value);
  }
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="button-spinner"></span> Calculating…';
  try {
    const response = await fetch(`${API_BASE}/predict`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "The API could not generate a prediction. Check the values and try again.");
    renderResults(data, payload);
  } catch (error) {
    formError.textContent = `${error.message} If this continues, check that the API is running and allows this website's domain through CORS.`;
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Calculate my results <span>→</span>';
  }
});
document.getElementById("resetBtn").addEventListener("click", () => {
  results.hidden = true;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("printBtn").addEventListener("click", () => window.print());
loadOptions();
