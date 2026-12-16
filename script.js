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
const apiStatus = document.getElementById("apiStatus");
const results = document.getElementById("results");

function fillSelect(id, values, placeholder) {
  const select = document.getElementById(id);
  select.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  first.disabled = true;
  first.selected = true;
  select.appendChild(first);
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = String(value);
    select.appendChild(option);
  });
}
function setStatus(text, status) {
  apiStatus.className = `api-status ${status}`;
  apiStatus.lastChild.textContent = text;
}
async function loadOptions() {
  try {
    let response = await fetch(`${API_BASE}/options`);
    if (!response.ok) throw new Error("Options endpoint unavailable");
    const data = await response.json();
    if (!data.industries || !data.countries || !data.work_modes || !data.years) throw new Error("Incomplete options");
    populate(data);
    setStatus("Model API connected", "online");
  } catch (error) {
    // Compatibility with the currently deployed API version, which may not yet expose /options.
    try {
      const response = await fetch(`${API_BASE}/metadata`);
      if (!response.ok) throw new Error("Metadata endpoint unavailable");
      const metadata = await response.json();
      if (metadata.options) {
        populate(metadata.options);
      } else {
        // These are read directly from the encoder in the supplied .joblib model.
        populate(FALLBACK_OPTIONS);
      }
      setStatus("API connected · dropdown fallback", "online");
    } catch (fallbackError) {
      populate(FALLBACK_OPTIONS);
      setStatus("API unavailable · offline dropdowns", "offline");
    }
  }
}
function populate(options) {
  fillSelect("industry", options.industries, "Select an industry");
  fillSelect("country", options.countries, "Select a country");
  fillSelect("work_mode", options.work_modes, "Select work arrangement");
  fillSelect("year", options.years, "Select a year");
  document.getElementById("year").value = String(Math.max(...options.years.map(Number)));
}
function showResults(data) {
  document.getElementById("burnoutLevel").textContent = data.burnout_level ?? "Unavailable";
  document.getElementById("burnoutLevel").className = `burnout-level ${(data.burnout_level || "").toLowerCase()}`;
  document.getElementById("burnoutSummary").textContent = data.summary || "";
  document.getElementById("confidence").textContent = data.prediction_confidence_percent != null
    ? `Model probability for the predicted class: ${data.prediction_confidence_percent}%`
    : "";
  document.getElementById("productivityScore").textContent = data.productivity_score ?? "—";
  document.getElementById("productivityText").textContent = data.productivity_interpretation || "Predicted productivity score from the regression model.";
  const bars = document.getElementById("probabilityBars");
  bars.innerHTML = "";
  Object.entries(data.burnout_probabilities || {}).forEach(([label, probability]) => {
    const percent = Math.max(0, Math.min(100, Number(probability) * 100));
    const row = document.createElement("div");
    row.className = "probability-row";
    const name = document.createElement("span"); name.textContent = label;
    const track = document.createElement("div"); track.className = "bar-track";
    const fill = document.createElement("div"); fill.className = "bar-fill"; fill.style.width = `${percent}%`;
    track.appendChild(fill);
    const value = document.createElement("strong"); value.textContent = `${percent.toFixed(1)}%`;
    row.append(name, track, value); bars.appendChild(row);
  });
  const list = document.getElementById("recommendations");
  list.innerHTML = "";
  (data.recommendations || []).forEach(item => {
    const li = document.createElement("li"); li.textContent = item; list.appendChild(li);
  });
  document.getElementById("disclaimer").textContent = data.disclaimer || "Results are estimates and should not be treated as a diagnosis.";
  results.hidden = false;
  results.scrollIntoView({ behavior: "smooth", block: "start" });
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  formError.textContent = "";
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const payload = {};
  for (const [key, value] of formData.entries()) {
    payload[key] = ["industry", "country", "work_mode"].includes(key) ? value :
      (key === "year" ? Number.parseInt(value, 10) : Number(value));
  }
  submitBtn.disabled = true;
  submitBtn.textContent = "Generating prediction…";
  try {
    const response = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "The API could not generate a prediction.");
    showResults(data);
  } catch (error) {
    formError.textContent = `${error.message} Check that the API is running and that CORS allows this website's domain.`;
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Generate my prediction <span>→</span>';
  }
});
document.getElementById("resetBtn").addEventListener("click", () => {
  results.hidden = true;
  form.scrollIntoView({ behavior: "smooth", block: "start" });
});
loadOptions();
