// For different versions of today's plan
let planVariant = JSON.parse(localStorage.getItem("planVariant") || "{}");

// Helper to get variant key (per day + goal)
function getVariantKey(date, goalKey) {
  return `${date}|${goalKey}`;
}

function saveVariantState() {
  localStorage.setItem("planVariant", JSON.stringify(planVariant));
}

let userProfile = JSON.parse(localStorage.getItem("userProfile") || "{}");

function calculateTDEE(weight, height, age, gender, activity) {
  // BMR
  let bmr = gender === "male"
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

  // TDEE = BMR × Activity Factor
  return Math.round(bmr * activity);
}

const goalSelect = document.getElementById("goalSelect");
const generateBtn = document.getElementById("generateBtn");
const mealOutput = document.getElementById("mealOutput");

let currentMeals = {};
let currentGoalKey = null;

generateBtn.addEventListener("click", () => {
  const goal = goalSelect.value;

  if (!goal) {
    alert("Select goal first");
    return;
  }

  if (!userProfile.tdee) {
    alert("Please save your profile first!");
    return;
  }

  currentGoalKey = goal;

  let diet =
    goal === "bulking" ? bulkingDiet :
    goal === "cutting" ? cuttingDiet :
    muscleGainDiet;

  const today = new Date().toISOString().split("T")[0];

  // ensure variant entry exists
  const vKey = getVariantKey(today, goal);
  if (planVariant[vKey] === undefined) {
    planVariant[vKey] = 0; // first version
    saveVariantState();
  }

  currentMeals = pickMealsForToday(diet, today, goal);

  const totals = calculateTotals(currentMeals);

  let remaining = userProfile.tdee - totals.tCalories;

  mealOutput.innerHTML = `
    ${buildMealPlanUI(currentMeals, totals)}
    <p style="margin-top:1rem; font-weight:bold;">
      Target: ${userProfile.tdee} kcal | Today Total: ${totals.tCalories} kcal
      <br>
      Remaining: ${
        remaining >= 0
          ? remaining + " kcal"
          : Math.abs(remaining) + " kcal over"
      }
    </p>
  `;

  saveTodayToHistory(today, currentMeals);

  // enable regenerate button now
  document.getElementById("regenBtn").disabled = false;
});

const regenBtn = document.getElementById("regenBtn");

regenBtn.addEventListener("click", () => {
  if (!currentGoalKey) {
    alert("Generate a plan first.");
    return;
  }

  if (!userProfile.tdee) {
    alert("Please save your profile first!");
    return;
  }

  const goal = currentGoalKey;

  let diet =
    goal === "bulking" ? bulkingDiet :
    goal === "cutting" ? cuttingDiet :
    muscleGainDiet;

  const today = new Date().toISOString().split("T")[0];
  const vKey = getVariantKey(today, goal);

  // increase variant for today+goal
  planVariant[vKey] = (planVariant[vKey] || 0) + 1;
  saveVariantState();

  // new combo
  currentMeals = pickMealsForToday(diet, today, goal);

  const totals = calculateTotals(currentMeals);
  let remaining = userProfile.tdee - totals.tCalories;

  mealOutput.innerHTML = `
    ${buildMealPlanUI(currentMeals, totals)}
    <p style="margin-top:1rem; font-weight:bold;">
      Target: ${userProfile.tdee} kcal | Today Total: ${totals.tCalories} kcal
      <br>
      Remaining: ${
        remaining >= 0
          ? remaining + " kcal"
          : Math.abs(remaining) + " kcal over"
      }
    </p>
  `;

  saveTodayToHistory(today, currentMeals);
});


const bulkingDiet = {
  breakfast: [
    {
      meal: "Oats + Peanut Butter + Banana",
      calories: 450,
      protein: 20,
      carbs: 60,
      fats: 12,
      alternatives: [
        "Paneer Sandwich (350 cal)",
        "Omelette + 2 Roti (400 cal)",
        "Oats + Milk + Dry Fruits (420 cal)"
      ]
    },
    {
      meal: "Banana Peanut Shake",
      calories: 500,
      protein: 18,
      carbs: 70,
      fats: 15,
      alternatives: [
        "Mango Shake (450 cal)",
        "Chocolate Whey Shake (380 cal)"
      ]
    }
  ],

  lunch: [
    {
      meal: "Rice + Dal + Paneer + Salad",
      calories: 650,
      protein: 30,
      carbs: 90,
      fats: 15,
      alternatives: [
        "Rajma Chawal (550 cal)",
        "Chole Chawal (600 cal)"
      ]
    },
    {
      meal: "Chicken + Rice Bowl",
      calories: 700,
      protein: 40,
      carbs: 85,
      fats: 18,
      alternatives: [
        "Paneer Fried Rice (550 cal)",
        "Soya Rice Bowl (520 cal)"
      ]
    }
  ],

  snacks: [
    {
      meal: "Banana Shake + Dry Fruits",
      calories: 400,
      protein: 12,
      carbs: 60,
      fats: 10,
      alternatives: [
        "Peanut Butter Sandwich (350 cal)",
        "Protein Bar (300 cal)"
      ]
    },
    {
      meal: "Whey Protein + Oats Cookies",
      calories: 350,
      protein: 24,
      carbs: 40,
      fats: 7,
      alternatives: [
        "Milk + Banana (250 cal)"
      ]
    }
  ],

  dinner: [
    {
      meal: "Roti + Paneer + Veggies",
      calories: 500,
      protein: 28,
      carbs: 55,
      fats: 12,
      alternatives: [
        "Soya Curry + Roti (400 cal)",
        "Egg Curry + Roti (450 cal)"
      ]
    },
    {
      meal: "Chicken Curry + Roti",
      calories: 550,
      protein: 35,
      carbs: 50,
      fats: 15,
      alternatives: [
        "Paneer Tikka + Roti (450 cal)"
      ]
    }
  ]
};

const cuttingDiet = {
  breakfast: [
    {
      meal: "Sprouts + Eggs / Paneer",
      calories: 250,
      protein: 18,
      carbs: 20,
      fats: 5,
      alternatives: [
        "Oats + Whey (300 cal)",
        "Boiled Eggs + Fruit (220 cal)"
      ]
    },
    {
      meal: "Oats + Water + Apple",
      calories: 220,
      protein: 8,
      carbs: 38,
      fats: 2,
      alternatives: [
        "Green Smoothie (200 cal)"
      ]
    }
  ],

  lunch: [
    {
      meal: "2 Roti + Sabzi + Paneer",
      calories: 350,
      protein: 18,
      carbs: 40,
      fats: 8,
      alternatives: [
        "Quinoa + Dal (300 cal)",
        "Brown Rice + Paneer (320 cal)"
      ]
    },
    {
      meal: "Grilled Chicken + Salad",
      calories: 300,
      protein: 32,
      carbs: 10,
      fats: 6,
      alternatives: [
        "Tofu Salad (250 cal)"
      ]
    }
  ],

  snacks: [
    {
      meal: "Green Tea + Chana",
      calories: 150,
      protein: 8,
      carbs: 20,
      fats: 2,
      alternatives: [
        "Fruit Bowl (120 cal)",
        "Cucumber + Carrot (80 cal)"
      ]
    },
    {
      meal: "Whey Shake (Water)",
      calories: 130,
      protein: 24,
      carbs: 3,
      fats: 1,
      alternatives: [
        "Black Coffee + Nuts (100 cal)"
      ]
    }
  ],

  dinner: [
    {
      meal: "Roti(1–2) + Paneer + Veggies",
      calories: 320,
      protein: 20,
      carbs: 35,
      fats: 7,
      alternatives: [
        "Tofu Curry (250 cal)",
        "Veg Soup + Roti (200 cal)"
      ]
    },
    {
      meal: "Chicken Breast + Veggies",
      calories: 280,
      protein: 32,
      carbs: 12,
      fats: 4,
      alternatives: [
        "Paneer Bhurji (240 cal)"
      ]
    }
  ]
};

const muscleGainDiet = {
  breakfast: [
    {
      meal: "Oats + Milk + Whey",
      calories: 350,
      protein: 30,
      carbs: 45,
      fats: 6,
      alternatives: [
        "Paneer Paratha (380 cal)",
        "Oats Smoothie (360 cal)"
      ]
    },
    {
      meal: "Paneer Sandwich + Eggs",
      calories: 420,
      protein: 26,
      carbs: 48,
      fats: 12,
      alternatives: [
        "Tofu Sandwich (350 cal)"
      ]
    }
  ],

  lunch: [
    {
      meal: "Rice + Dal + Paneer + Veggies",
      calories: 520,
      protein: 28,
      carbs: 70,
      fats: 10,
      alternatives: [
        "Soya Fried Rice (450 cal)",
        "Paneer Bowl (480 cal)"
      ]
    },
    {
      meal: "Chicken + Roti + Salad",
      calories: 500,
      protein: 35,
      carbs: 45,
      fats: 8,
      alternatives: [
        "Egg Curry + Roti (450 cal)"
      ]
    }
  ],

  snacks: [
    {
      meal: "Whey Protein + Peanut Butter",
      calories: 300,
      protein: 32,
      carbs: 12,
      fats: 10,
      alternatives: [
        "Fruit Yogurt (250 cal)",
        "Protein Bar (280 cal)"
      ]
    },
    {
      meal: "Banana + Nuts",
      calories: 270,
      protein: 6,
      carbs: 35,
      fats: 9,
      alternatives: [
        "Dry Fruits Mix (220 cal)"
      ]
    }
  ],

  dinner: [
    {
      meal: "Roti + Paneer + Veggies",
      calories: 420,
      protein: 25,
      carbs: 45,
      fats: 9,
      alternatives: [
        "Grilled Tofu + Roti (380 cal)"
      ]
    },
    {
      meal: "Chicken + Dal + Veggies",
      calories: 480,
      protein: 38,
      carbs: 42,
      fats: 8,
      alternatives: [
        "Egg Curry + Rice (430 cal)"
      ]
    }
  ]
};

// Gives repeatable random number using date
function getDailyRandomIndex(max, date, goalKey, slot) {
  // base from date
  const base = parseInt(date.split("-").join("")); // 20251201 -> 20251201

  // goal hash (just to make patterns different)
  const goalHash =
    goalKey === "bulking" ? 31 :
    goalKey === "cutting" ? 73 :
    97; // muscle-gain

  // slot hash
  const slotHash =
    slot === "breakfast" ? 3 :
    slot === "lunch" ? 5 :
    slot === "snacks" ? 7 :
    11; // dinner

  const variantKey = getVariantKey(date, goalKey);
  const variant = planVariant[variantKey] || 0;

  let num = base + goalHash + slotHash + variant * 101;

  // simple pseudo-random
  num = (num * 9301 + 49297) % 233280;
  return num % max;
}


function pickMealsForToday(diet, date, goalKey) {
  return {
    breakfast: diet.breakfast[
      getDailyRandomIndex(diet.breakfast.length, date, goalKey, "breakfast")
    ],
    lunch: diet.lunch[
      getDailyRandomIndex(diet.lunch.length, date, goalKey, "lunch")
    ],
    snacks: diet.snacks[
      getDailyRandomIndex(diet.snacks.length, date, goalKey, "snacks")
    ],
    dinner: diet.dinner[
      getDailyRandomIndex(diet.dinner.length, date, goalKey, "dinner")
    ]
  };
}


function calculateTotals(meals) {
  let tCalories = 0, tProtein = 0, tCarbs = 0, tFats = 0;

  for (let key in meals) {
    tCalories += meals[key].calories;
    tProtein += meals[key].protein;
    tCarbs += meals[key].carbs;
    tFats += meals[key].fats;
  }

  return { tCalories, tProtein, tCarbs, tFats };
}

function buildMealPlanUI(meals, totals) {
  return `
    <h2>Your Meal Plan (Today)</h2>

    ${createMealCard("Breakfast", meals.breakfast, "breakfast")}
    ${createMealCard("Lunch", meals.lunch, "lunch")}
    ${createMealCard("Snacks", meals.snacks, "snacks")}
    ${createMealCard("Dinner", meals.dinner, "dinner")}

    <div class="summary-card">
      <h2>Total Summary</h2>
      <p><strong>${totals.tCalories}</strong> kcal</p>
      <p>Protein: ${totals.tProtein} g</p>
      <p>Carbs: ${totals.tCarbs} g</p>
      <p>Fats: ${totals.tFats} g</p>
    </div>
  `;
}

let history = JSON.parse(localStorage.getItem("mealHistory") || "{}");

function saveTodayToHistory(date, meals) {
  history[date] = meals;
  localStorage.setItem("mealHistory", JSON.stringify(history));
}

//
function createMealCard(title, meal, type) {
  const altHtml = meal.alternatives
    .map(a => `<div class="alt-item" onclick="replaceMeal('${type}', '${a}')">${a}</div>`)
    .join("");

  return `
    <div class="meal-card">
      <h3>${title}</h3>
      <p><strong>${meal.meal}</strong></p>
      <p>${meal.calories} kcal | P: ${meal.protein}g</p>

      <button class="alt-btn" onclick="toggleAlt('${type}')">Show Alternatives</button>

      <div id="alt-${type}" class="alt-box">${altHtml}</div>
    </div>
  `;
}

function toggleAlt(type) {
  const box = document.getElementById("alt-" + type);
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function replaceMeal(type, text) {
  alert("Selected Alternative: " + text);

  // Simple replace: just change name (Phase 5: full nutrition replace)
  currentMeals[type].meal = text;

  const totals = calculateTotals(currentMeals);
  mealOutput.innerHTML = buildMealPlanUI(currentMeals, totals);
}

//

document.getElementById("viewHistoryBtn").addEventListener("click", () => {
  const area = document.getElementById("historySection");
  const list = document.getElementById("historyList");

  area.style.display = area.style.display === "none" ? "block" : "none";

  list.innerHTML = Object.keys(history).map(date => {
    return `
      <div class="history-card">
        <h3>${date}</h3>
        <p>Breakfast: ${history[date].breakfast.meal}</p>
        <p>Lunch: ${history[date].lunch.meal}</p>
        <p>Snacks: ${history[date].snacks.meal}</p>
        <p>Dinner: ${history[date].dinner.meal}</p>
      </div>
    `;
  }).join("");
});

document.getElementById("saveProfileBtn").addEventListener("click", () => {
  const weight = parseInt(document.getElementById("weightInput").value);
  const height = parseInt(document.getElementById("heightInput").value);
  const age = parseInt(document.getElementById("ageInput").value);
  const gender = document.getElementById("genderInput").value;
  const activity = parseFloat(document.getElementById("activityInput").value);

  if (!weight || !height || !age) {
    alert("Please fill all fields");
    return;
  }

  const tdee = calculateTDEE(weight, height, age, gender, activity);

  userProfile = { weight, height, age, gender, activity, tdee };

  localStorage.setItem("userProfile", JSON.stringify(userProfile));

  document.getElementById("calorieResult").innerText =
    `Your Daily Calorie Target: ${tdee} kcal`;
});