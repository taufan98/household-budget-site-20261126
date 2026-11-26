// HomeLedger seed data — the Rivera family's household budget.
// All figures are realistic sample data for a family of four, in USD.
// This file only seeds localStorage on first load; the app itself
// reads and writes the live copy under the key HOMELEDGER_KEY.
window.HOMELEDGER_SEED = {
  household: {
    name: "The Rivera Family",
    members: ["Daniel Rivera", "Maya Rivera", "Sofia Rivera", "Leo Rivera"],
    currency: "USD",
    monthIncomeTarget: 6200,
    started: "2026-09-01"
  },
  categories: [
    { id: "housing", name: "Housing", color: "#2563eb", icon: "⌂" },
    { id: "groceries", name: "Groceries", color: "#16a34a", icon: "◍" },
    { id: "transport", name: "Transport", color: "#d97706", icon: "➤" },
    { id: "utilities", name: "Utilities", color: "#0891b2", icon: "⚡" },
    { id: "dining", name: "Dining Out", color: "#dc2626", icon: "🍽" },
    { id: "entertainment", name: "Entertainment", color: "#7c3aed", icon: "♪" },
    { id: "health", name: "Health", color: "#db2777", icon: "+" },
    { id: "education", name: "Education", color: "#4f46e5", icon: "✎" },
    { id: "shopping", name: "Shopping", color: "#059669", icon: "▣" },
    { id: "savings", name: "Savings", color: "#65a30d", icon: "⬢" },
    { id: "other", name: "Other", color: "#64748b", icon: "•" }
  ],
  budgets: {
    "2026-11": {
      housing: 1450, groceries: 720, transport: 310, utilities: 265,
      dining: 220, entertainment: 150, health: 180, education: 240,
      shopping: 200, savings: 600, other: 120
    },
    "2026-10": {
      housing: 1450, groceries: 700, transport: 300, utilities: 250,
      dining: 200, entertainment: 150, health: 150, education: 220,
      shopping: 180, savings: 600, other: 100
    },
    "2026-09": {
      housing: 1450, groceries: 680, transport: 300, utilities: 240,
      dining: 200, entertainment: 120, health: 150, education: 200,
      shopping: 150, savings: 500, other: 100
    }
  },
  goals: [
    { id: "g1", name: "Emergency Fund", target: 10000, saved: 6250, deadline: "2027-06-30", note: "Six months of essential expenses, kept in a high-yield savings account." },
    { id: "g2", name: "Family Vacation — Oregon Coast", target: 3000, saved: 1850, deadline: "2027-07-15", note: "A week at the coast next summer: cabin, gas, food and a whale-watching tour." },
    { id: "g3", name: "New Car Down Payment", target: 8000, saved: 2400, deadline: "2027-12-31", note: "Replacing the 2012 sedan before it needs another major repair." },
    { id: "g4", name: "Kids' College Fund", target: 5000, saved: 900, deadline: "2028-08-01", note: "Monthly top-ups split evenly between Sofia and Leo." }
  ],
  transactions: [
    // November 2026 — income
    { id: "t-nov-01", date: "2026-11-02", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay, first half of November" },
    { id: "t-nov-02", date: "2026-11-06", type: "income", category: "other", payee: "Maya — Freelance Design (Bloom Studio)", amount: 1150, note: "Brand refresh invoice #114" },
    { id: "t-nov-03", date: "2026-11-16", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay, second half of November" },
    { id: "t-nov-04", date: "2026-11-20", type: "income", category: "other", payee: "Maya — Freelance Design (Fern & Co.)", amount: 640, note: "Menu design project" },
    // November 2026 — expenses
    { id: "t-nov-05", date: "2026-11-01", type: "expense", category: "housing", payee: "Maple Court Rent", amount: 1450, note: "Monthly rent, 2-bed apartment" },
    { id: "t-nov-06", date: "2026-11-02", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 186.40, note: "Weekly shop: produce, dairy, pantry" },
    { id: "t-nov-07", date: "2026-11-03", type: "expense", category: "transport", payee: "City Fuel Station", amount: 52.30, note: "Unleaded, 14.2 gal" },
    { id: "t-nov-08", date: "2026-11-04", type: "expense", category: "utilities", payee: "BrightPower Electric", amount: 118.75, note: "October usage billed in November" },
    { id: "t-nov-09", date: "2026-11-05", type: "expense", category: "dining", payee: "Luigi's Trattoria", amount: 64.20, note: "Family dinner out, Friday treat" },
    { id: "t-nov-10", date: "2026-11-07", type: "expense", category: "entertainment", payee: "StreamFlix + GamePass", amount: 32.98, note: "Monthly streaming subscriptions" },
    { id: "t-nov-11", date: "2026-11-08", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 142.85, note: "Weekly shop + Thanksgiving prep" },
    { id: "t-nov-12", date: "2026-11-09", type: "expense", category: "education", payee: "Bright Minds Tutoring", amount: 120, note: "Sofia — maths tutoring, 4 sessions" },
    { id: "t-nov-13", date: "2026-11-10", type: "expense", category: "health", payee: "City Pharmacy", amount: 38.50, note: "Leo's prescription refill" },
    { id: "t-nov-14", date: "2026-11-11", type: "expense", category: "transport", payee: "Metro Transit Pass", amount: 96, note: "Maya's monthly bus pass" },
    { id: "t-nov-15", date: "2026-11-12", type: "expense", category: "shopping", payee: "Target — Winter Coats", amount: 128.40, note: "Coats for Sofia and Leo" },
    { id: "t-nov-16", date: "2026-11-13", type: "expense", category: "groceries", payee: "Farmers Market", amount: 54.60, note: "Vegetables, eggs, honey" },
    { id: "t-nov-17", date: "2026-11-14", type: "expense", category: "dining", payee: "Noodle House", amount: 42.75, note: "Takeout after soccer practice" },
    { id: "t-nov-18", date: "2026-11-15", type: "expense", category: "utilities", payee: "ClearWater Utility", amount: 64.20, note: "Water + sewer" },
    { id: "t-nov-19", date: "2026-11-16", type: "expense", category: "transport", payee: "City Fuel Station", amount: 48.90, note: "Unleaded, 13.1 gal" },
    { id: "t-nov-20", date: "2026-11-17", type: "expense", category: "health", payee: "SmileCare Dental", amount: 85, note: "Leo's check-up copay" },
    { id: "t-nov-21", date: "2026-11-18", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 168.30, note: "Weekly shop" },
    { id: "t-nov-22", date: "2026-11-19", type: "expense", category: "entertainment", payee: "Riverside Cinema", amount: 46, note: "Family movie night, 4 tickets" },
    { id: "t-nov-23", date: "2026-11-20", type: "expense", category: "education", payee: "Piano Lessons — Mrs. Alvarez", amount: 100, note: "Sofia, November lessons" },
    { id: "t-nov-24", date: "2026-11-21", type: "expense", category: "shopping", payee: "BookNook", amount: 36.75, note: "Three paperbacks for Sofia" },
    { id: "t-nov-25", date: "2026-11-22", type: "expense", category: "dining", payee: "Burger Barn", amount: 38.60, note: "Lunch after Leo's game" },
    { id: "t-nov-26", date: "2026-11-23", type: "expense", category: "utilities", payee: "NorthNet Internet", amount: 79.99, note: "Monthly broadband" },
    { id: "t-nov-27", date: "2026-11-24", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 154.10, note: "Weekly shop + baking supplies" },
    { id: "t-nov-28", date: "2026-11-25", type: "expense", category: "savings", payee: "Transfer to Emergency Fund", amount: 600, note: "Automatic monthly transfer" },
    { id: "t-nov-29", date: "2026-11-26", type: "expense", category: "other", payee: "PetCare Vet", amount: 72, note: "Milo's annual check-up" },
    // October 2026
    { id: "t-oct-01", date: "2026-10-02", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay" },
    { id: "t-oct-02", date: "2026-10-09", type: "income", category: "other", payee: "Maya — Freelance Design (Bloom Studio)", amount: 980, note: "Social media kit invoice #109" },
    { id: "t-oct-03", date: "2026-10-16", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay" },
    { id: "t-oct-04", date: "2026-10-23", type: "income", category: "other", payee: "Maya — Freelance Design (Fern & Co.)", amount: 720, note: "Logo refresh project" },
    { id: "t-oct-05", date: "2026-10-01", type: "expense", category: "housing", payee: "Maple Court Rent", amount: 1450, note: "Monthly rent" },
    { id: "t-oct-06", date: "2026-10-03", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 172.55, note: "Weekly shop" },
    { id: "t-oct-07", date: "2026-10-05", type: "expense", category: "transport", payee: "City Fuel Station", amount: 55.10, note: "Unleaded" },
    { id: "t-oct-08", date: "2026-10-06", type: "expense", category: "utilities", payee: "BrightPower Electric", amount: 109.40, note: "September usage" },
    { id: "t-oct-09", date: "2026-10-10", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 158.90, note: "Weekly shop" },
    { id: "t-oct-10", date: "2026-10-12", type: "expense", category: "dining", payee: "Luigi's Trattoria", amount: 58.40, note: "Birthday dinner for Maya" },
    { id: "t-oct-11", date: "2026-10-14", type: "expense", category: "health", payee: "City Pharmacy", amount: 44.20, note: "Allergy medicine" },
    { id: "t-oct-12", date: "2026-10-17", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 164.75, note: "Weekly shop" },
    { id: "t-oct-13", date: "2026-10-19", type: "expense", category: "transport", payee: "Metro Transit Pass", amount: 96, note: "Maya's monthly bus pass" },
    { id: "t-oct-14", date: "2026-10-21", type: "expense", category: "education", payee: "Bright Minds Tutoring", amount: 120, note: "Sofia — maths tutoring" },
    { id: "t-oct-15", date: "2026-10-24", type: "expense", category: "groceries", payee: "Farmers Market", amount: 61.30, note: "Vegetables, eggs" },
    { id: "t-oct-16", date: "2026-10-25", type: "expense", category: "savings", payee: "Transfer to Emergency Fund", amount: 600, note: "Automatic monthly transfer" },
    { id: "t-oct-17", date: "2026-10-27", type: "expense", category: "entertainment", payee: "StreamFlix + GamePass", amount: 32.98, note: "Monthly streaming" },
    { id: "t-oct-18", date: "2026-10-29", type: "expense", category: "utilities", payee: "ClearWater Utility", amount: 61.80, note: "Water + sewer" },
    { id: "t-oct-19", date: "2026-10-30", type: "expense", category: "shopping", payee: "Halloween Costumes", amount: 74.50, note: "Costumes for Sofia and Leo" },
    { id: "t-oct-20", date: "2026-10-31", type: "expense", category: "dining", payee: "Taco Truck", amount: 28.90, note: "Halloween dinner" },
    // September 2026
    { id: "t-sep-01", date: "2026-09-02", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay" },
    { id: "t-sep-02", date: "2026-09-11", type: "income", category: "other", payee: "Maya — Freelance Design (Bloom Studio)", amount: 860, note: "Flyer design invoice #104" },
    { id: "t-sep-03", date: "2026-09-16", type: "income", category: "other", payee: "Daniel — Salary (Northwind Logistics)", amount: 4800, note: "Bi-weekly pay" },
    { id: "t-sep-04", date: "2026-09-25", type: "income", category: "other", payee: "Maya — Freelance Design (Fern & Co.)", amount: 540, note: "Poster project" },
    { id: "t-sep-05", date: "2026-09-01", type: "expense", category: "housing", payee: "Maple Court Rent", amount: 1450, note: "Monthly rent" },
    { id: "t-sep-06", date: "2026-09-04", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 169.20, note: "Weekly shop" },
    { id: "t-sep-07", date: "2026-09-07", type: "expense", category: "transport", payee: "City Fuel Station", amount: 49.80, note: "Unleaded" },
    { id: "t-sep-08", date: "2026-09-08", type: "expense", category: "utilities", payee: "BrightPower Electric", amount: 102.15, note: "August usage" },
    { id: "t-sep-09", date: "2026-09-11", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 155.45, note: "Weekly shop" },
    { id: "t-sep-10", date: "2026-09-13", type: "expense", category: "education", payee: "School Supplies — Staples", amount: 132.60, note: "Back-to-school supplies" },
    { id: "t-sep-11", date: "2026-09-15", type: "expense", category: "dining", payee: "Luigi's Trattoria", amount: 52.30, note: "Family dinner" },
    { id: "t-sep-12", date: "2026-09-18", type: "expense", category: "groceries", payee: "GreenMart Supermarket", amount: 171.80, note: "Weekly shop" },
    { id: "t-sep-13", date: "2026-09-20", type: "expense", category: "health", payee: "City Pharmacy", amount: 29.90, note: "Vitamins" },
    { id: "t-sep-14", date: "2026-09-22", type: "expense", category: "transport", payee: "Metro Transit Pass", amount: 96, note: "Maya's monthly bus pass" },
    { id: "t-sep-15", date: "2026-09-25", type: "expense", category: "groceries", payee: "Farmers Market", amount: 58.40, note: "Vegetables, eggs" },
    { id: "t-sep-16", date: "2026-09-26", type: "expense", category: "savings", payee: "Transfer to Emergency Fund", amount: 500, note: "Automatic monthly transfer" },
    { id: "t-sep-17", date: "2026-09-28", type: "expense", category: "entertainment", payee: "StreamFlix + GamePass", amount: 32.98, note: "Monthly streaming" },
    { id: "t-sep-18", date: "2026-09-29", type: "expense", category: "utilities", payee: "ClearWater Utility", amount: 59.40, note: "Water + sewer" }
  ]
};
