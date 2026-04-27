/* ============================================================
   SALES DATASET  —  PyBA Learn
   B2B Medical Devices Distributor Data (Fictional)
   102 rows × 13 columns  |  FY 2024
   ============================================================ */
(function () {
  function seededRng(seed) {
    let s = seed;
    return function () {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }
  const rng = seededRng(42);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const randInt = (lo, hi) => Math.floor(rng() * (hi - lo + 1)) + lo;

  const REGIONS = ["North", "South", "East", "West"];
  const CATEGORIES = ["Devices", "Consumables", "Software"];
  const PRODUCTS = {
    Devices: ["Cardiac Monitor", "Infusion Pump", "Pulse Oximeter"],
    Consumables: ["Surgical Gloves", "IV Sets", "Wound Dressings"],
    Software: ["DMS Pro", "Analytics Suite", "CRM Module"],
  };
  const UNIT_PRICES = {
    "Cardiac Monitor": 25000, "Infusion Pump": 45000, "Pulse Oximeter": 5000,
    "Surgical Gloves": 800, "IV Sets": 1500, "Wound Dressings": 3000,
    "DMS Pro": 120000, "Analytics Suite": 80000, "CRM Module": 45000,
  };
  const REPS = ["Arjun Mehta", "Priya Nair", "Rahul Sharma", "Sneha Iyer", "Vikram Das"];
  const DISCOUNTS = [0, 0, 0, 0, 0.05, 0.05, 0.10, 0.10, 0.15, 0.20];
  const STATUSES = ["Completed","Completed","Completed","Completed","Completed","Completed","Completed","Cancelled","Pending","Completed"];

  const CUSTOMERS = Array.from({ length: 28 }, (_, i) => ({
    id: `CUST-${100 + i}`, name: `Distributor ${i + 1}`,
  }));

  function dateStr(offset) {
    const d = new Date("2024-01-01");
    d.setDate(d.getDate() + offset);
    return d.toISOString().split("T")[0];
  }

  const data = [];
  for (let i = 0; i < 100; i++) {
    const r = rng();
    const cat = r < 0.40 ? "Devices" : r < 0.75 ? "Consumables" : "Software";
    const product = pick(PRODUCTS[cat]);
    const customer = pick(CUSTOMERS);
    const units = randInt(1, 50);
    const unitPrice = UNIT_PRICES[product];
    const discount = pick(DISCOUNTS);
    const status = pick(STATUSES);
    const revenue = status === "Cancelled" ? 0 : Math.round(units * unitPrice * (1 - discount) * 100) / 100;

    data.push({
      order_id: `ORD-${1001 + i}`,
      order_date: dateStr(randInt(0, 364)),
      customer_id: customer.id,
      customer_name: customer.name,
      region: pick(REGIONS),
      product_category: cat,
      product_name: product,
      units_sold: units,
      unit_price: unitPrice,
      discount_pct: discount,
      sales_rep: pick(REPS),
      status: status,
      revenue: revenue,
    });
  }

  // ── Intentional data quality issues (for Day 2 cleaning exercises) ──
  [5, 12, 23, 45, 67, 78, 89, 95, 33, 55].forEach((i) => { data[i].revenue = null; });
  [8, 19, 37, 62, 84].forEach((i) => { data[i].region = null; });

  // ── Duplicate rows (for drop_duplicates exercise) ──
  data.push({ ...data[10] });   // exact duplicate
  data.push({ ...data[31] });   // exact duplicate

  window.SALES_DATA = data;

  // ── CSV string (injected into Pyodide as StringIO) ──
  const headers = Object.keys(data[0]);
  const rows = [headers.join(",")];
  data.forEach((row) => {
    rows.push(headers.map((h) => (row[h] === null || row[h] === undefined ? "" : row[h])).join(","));
  });
  window.SALES_DATA_CSV = rows.join("\n");
})();
