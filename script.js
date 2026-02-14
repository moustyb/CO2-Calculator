const form = document.getElementById("calcForm");
const resultsSection = document.getElementById("results");
const outputList = document.getElementById("outputList");
const congratsDiv = document.getElementById("congrats");
const formMessage = document.getElementById("formMessage");

// Constants
const GRAMS_PER_KG = 1000;
const KG_PER_GALLON_GAS = 8.89; // ~2.31 kg/L × 3.785 L/gal
const AVG_DAILY_MILES_US = 30; // National avg car miles/day
const DAYS_PER_WEEK = 7;
const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;

function formatNumber(value, digits = 2) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function setMessage(message, type = "info") {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const miles = parseFloat(document.getElementById("miles").value);
  const gPerMile = parseFloat(document.getElementById("vehicle").value);
  const fuelCost = parseFloat(document.getElementById("fuel").value);
  const daysPerWeek = parseInt(document.getElementById("days").value, 10);

  if (
    Number.isNaN(miles) ||
    miles <= 0 ||
    Number.isNaN(fuelCost) ||
    fuelCost <= 0 ||
    Number.isNaN(daysPerWeek) ||
    daysPerWeek < 1 ||
    daysPerWeek > 7
  ) {
    setMessage("Please enter valid values (miles/fuel > 0 and days between 1 and 7).", "error");
    resultsSection.classList.add("hidden");
    return;
  }

  const rideShare = daysPerWeek / DAYS_PER_WEEK;

  // CO₂ avoided in active biking days (kg)
  const co2PerRideDayKg = (miles * gPerMile) / GRAMS_PER_KG;
  const co2PerWeekKg = co2PerRideDayKg * daysPerWeek;

  // Gas saved
  const gasPerWeekGal = co2PerWeekKg / KG_PER_GALLON_GAS;

  // Money saved
  const moneyPerWeek = gasPerWeekGal * fuelCost;

  const savings = {
    weekly: {
      co2: co2PerWeekKg,
      money: moneyPerWeek,
    },
    monthly: {
      co2: (co2PerWeekKg * WEEKS_PER_YEAR) / MONTHS_PER_YEAR,
      money: (moneyPerWeek * WEEKS_PER_YEAR) / MONTHS_PER_YEAR,
    },
    yearly: {
      co2: co2PerWeekKg * WEEKS_PER_YEAR,
      money: moneyPerWeek * WEEKS_PER_YEAR,
    },
  };

  // Determine medal vs. average rider adjusted by riding frequency
  let medal = "bronze";
  let emoji = "🥉";
  const userAnnualMiles = miles * daysPerWeek * WEEKS_PER_YEAR;
  const baselineAnnualMiles = AVG_DAILY_MILES_US * DAYS_PER_WEEK * WEEKS_PER_YEAR * rideShare;

  if (userAnnualMiles >= baselineAnnualMiles * 1.5) {
    medal = "gold";
    emoji = "🥇";
  } else if (userAnnualMiles >= baselineAnnualMiles) {
    medal = "silver";
    emoji = "🥈";
  }

  // Show medal
  congratsDiv.className = `medal ${medal}`;
  congratsDiv.innerHTML = `${emoji} You're a ${medal.charAt(0).toUpperCase() + medal.slice(1)} Eco-Warrior!`;

  // Build results
  outputList.innerHTML = "";
  const periodLabels = { weekly: "📅 Weekly", monthly: "📆 Monthly", yearly: "🗓️ Yearly" };
  const icons = { weekly: "🌱", monthly: "💰", yearly: "🏆" };

  for (const period of ["weekly", "monthly", "yearly"]) {
    const li = document.createElement("li");
    li.className = period;
    li.innerHTML = `
      <span>${periodLabels[period]} ${icons[period]}</span>
      <span class="value">
        ${formatNumber(savings[period].co2)} kg CO₂<br>
        $${formatNumber(savings[period].money)}
      </span>
    `;
    outputList.appendChild(li);
  }

  setMessage(`Great work! Calculated with ${daysPerWeek} biking day(s) per week.`, "success");
  resultsSection.classList.remove("hidden");
});
