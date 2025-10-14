const form = document.getElementById("calcForm");
const resultsSection = document.getElementById("results");
const outputList = document.getElementById("outputList");
const congratsDiv = document.getElementById("congrats");

// Constants
const GRAMS_PER_KG = 1000;
const KG_PER_GALLON_GAS = 8.89; // ~2.31 kg/L × 3.785 L/gal
const AVG_DAILY_MILES_US = 30; // National avg car miles/day

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const miles = parseFloat(document.getElementById("miles").value);
  const gPerMile = parseFloat(document.getElementById("vehicle").value);
  const fuelCost = parseFloat(document.getElementById("fuel").value);

  if (isNaN(miles) || miles <= 0 || isNaN(fuelCost) || fuelCost <= 0) {
    alert("Please enter valid numbers!");
    return;
  }

  // CO₂ avoided per day (kg)
  const co2PerDayKg = (miles * gPerMile) / GRAMS_PER_KG;

  // Gas saved per day (gallons)
  const gasPerDayGal = co2PerDayKg / KG_PER_GALLON_GAS;

  // Money saved per day
  const moneyPerDay = gasPerDayGal * fuelCost;

  // Weekly / Monthly / Yearly
  const periods = {
    weekly: 7,
    monthly: 30,
    yearly: 365
  };

  const savings = {};
  for (const [period, days] of Object.entries(periods)) {
    savings[period] = {
      co2: (co2PerDayKg * days).toFixed(2),
      money: (moneyPerDay * days).toFixed(2)
    };
  }

  // Determine medal vs. average rider
  let medal = "bronze", emoji = "🥉";
  const userAnnualMiles = miles * 365;
  if (userAnnualMiles >= AVG_DAILY_MILES_US * 365 * 1.5) {
    medal = "gold"; emoji = "🥇";
  } else if (userAnnualMiles >= AVG_DAILY_MILES_US * 365) {
    medal = "silver"; emoji = "🥈";
  }

  // Show medal
  congratsDiv.className = `medal ${medal} hidden`;
  congratsDiv.innerHTML = `${emoji} You're a ${medal.charAt(0).toUpperCase() + medal.slice(1)} Eco-Warrior!`;
  congratsDiv.classList.remove("hidden");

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
        ${savings[period].co2} kg CO₂<br>
        $${savings[period].money}
      </span>
    `;
    outputList.appendChild(li);
  }

  resultsSection.classList.remove("hidden");
});
