/* ============================================================
   DAY 3 — Filtering & Sorting
   "Show me only what matters — everything else is noise."
   ============================================================ */
window.LESSONS = window.LESSONS || {};
window.LESSONS[3] = {
  id: 3,
  title: "Filtering & Sorting",
  subtitle: "Slice data like a power Excel user",
  phase: 1,
  phaseLabel: "Foundation",
  phaseColor: "#5B8DF6",
  duration: "60 min",
  icon: "🔍",

  businessFramework: {
    problem: "A regional director asks for 'all completed Devices orders in the North region with revenue above ₹50,000 — sorted by revenue descending.' In Excel this is 4 filter dropdowns. In Python, it's one line.",
    kpi: "Revenue by segment, Order fulfillment rate by region",
    decision: "Which orders to prioritize for collections follow-up, which regions need sales support",
  },

  conceptSections: [
    {
      title: "Filtering = Excel's AutoFilter, but programmable",
      content: `In Excel, you click dropdown arrows to filter. In Python, you write conditions in square brackets. The advantage: you can combine 5 conditions in one line, save it, share it, and run it on next month's data in 1 second.`,
      analogy: "💡 Excel → Python: Filter dropdown = df[condition] | AND filter = df[cond1 & cond2] | OR filter = df[cond1 | cond2] | Sort A→Z = df.sort_values('col')",
    },
    {
      title: "Three ways to filter (pick the right one)",
      content: "Each method has a use case. Don't over-engineer — use the simplest one that works.",
      table: [
        ["Method", "When to use", "Example"],
        ["df[df['col'] > value]", "Simple numeric condition", "Revenue > 50000"],
        ["df[(cond1) & (cond2)]", "Multiple conditions (AND/OR)", "Region='North' AND Status='Completed'"],
        ["df.query('col > val')", "Readable, complex filters", "Query string like SQL WHERE clause"],
        ["df[df['col'].isin([...])]", "Filter by a list of values", "Region in ['North', 'South']"],
      ],
    },
  ],

  codeExample: {
    title: "Filter high-value completed orders",
    code: `import pandas as pd

# Clean data first (from Day 2)
df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['region'] = df_clean['region'].fillna('Unassigned')
df_clean = df_clean.drop_duplicates()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# ── Filter 1: Single condition
north_orders = df_clean[df_clean['region'] == 'North']
print(f"North region orders: {len(north_orders)}")

# ── Filter 2: Multiple conditions (AND)
high_value_completed = df_clean[
    (df_clean['status'] == 'Completed') &
    (df_clean['revenue'] > 50000)
]
print(f"\\nHigh-value completed orders: {len(high_value_completed)}")

# ── Filter 3: Sort by revenue descending
top_orders = high_value_completed.sort_values('revenue', ascending=False)
print("\\nTop 5 orders by revenue:")
print(top_orders[['order_id','customer_name','region','revenue']].head())

# ── Filter 4: Using .query() — reads like English
q4_devices = df_clean.query("product_category == 'Devices' and status == 'Completed'")
print(f"\\nCompleted Devices orders: {len(q4_devices)}")`,
  },

  exercises: [
    {
      id: "d3_e1",
      difficulty: "Easy",
      difficultyColor: "#10B981",
      title: "Filter orders by status",
      businessContext: "The collections team needs a list of all completed orders to chase payment. Cancelled and Pending orders should not be in their list.",
      problem: `Filter the dataset to show only <strong>Completed</strong> orders.<br><br>
Print:<br>
1. Number of completed orders<br>
2. What % of total orders are completed<br>
3. The first 3 completed orders (order_id, customer_name, revenue)`,
      starterCode: `# Filter to Completed orders only
completed = df[df['status'] == 'Completed']

print(f"Completed orders: {len(completed)}")
print(f"Out of total: {len(df)}")`,
      solution: `completed = df[df['status'] == 'Completed']

total = len(df)
comp_count = len(completed)
pct = (comp_count / total) * 100

print(f"Completed orders: {comp_count} out of {total} ({pct:.1f}%)")

print("\\nSample of Completed Orders:")
print(completed[['order_id', 'customer_name', 'revenue']].head(3).to_string(index=False))`,
      hints: [
        "df[df['status'] == 'Completed'] — note the double equals ==",
        "Percentage: len(completed) / len(df) * 100",
        "Select columns: completed[['order_id', 'customer_name', 'revenue']]",
      ],
      validation: { type: "contains", values: ["Completed", "%"] },
    },

    {
      id: "d3_e2",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Multi-condition filter",
      businessContext: "The VP wants a list of high-value Software orders in the South region to review pricing strategy. This is a 3-condition filter — typical in business analysis.",
      problem: `Find all orders that meet ALL of these criteria:<br>
1. Product category = <strong>Software</strong><br>
2. Region = <strong>South</strong><br>
3. Revenue > <strong>₹50,000</strong><br>
4. Status = <strong>Completed</strong><br><br>
Sort results by revenue (highest first) and print the full result.`,
      starterCode: `# Multi-condition filter
# Use & for AND, | for OR
# Always wrap each condition in parentheses!

result = df[
    (df['product_category'] == 'Software') &
    (df['region'] == 'South')
    # Add revenue and status conditions here
]

print(f"Orders found: {len(result)}")
print(result[['order_id', 'product_name', 'revenue', 'status']])`,
      solution: `result = df[
    (df['product_category'] == 'Software') &
    (df['region'] == 'South') &
    (df['revenue'] > 50000) &
    (df['status'] == 'Completed')
]

result_sorted = result.sort_values('revenue', ascending=False)

print(f"High-value Software orders in South: {len(result_sorted)}")
print()
print(result_sorted[['order_id', 'customer_name', 'product_name', 'revenue']].to_string(index=False))

if len(result_sorted) == 0:
    print("No orders found — try relaxing the revenue threshold")
else:
    print(f"\\nTotal value of these orders: ₹{result_sorted['revenue'].sum():,.0f}")`,
      hints: [
        "Each condition needs its own parentheses: (df['col'] == 'val')",
        "Chain with &: (cond1) & (cond2) & (cond3)",
        "sort_values('revenue', ascending=False) sorts highest first",
      ],
      validation: { type: "contains", values: ["Software", "South"] },
    },

    {
      id: "d3_e3",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Filter with .isin() and .query()",
      businessContext: "The North and East zones are being reviewed together as 'Zone A'. You need to filter for multiple regions at once — and then learn the cleaner query() syntax.",
      problem: `1. Use <code>.isin()</code> to filter orders from North OR East regions<br>
2. Then write the same filter using <code>.query()</code> syntax<br>
3. Confirm both give the same row count<br>
4. Sort by order_date (oldest first) and show first 5 rows`,
      starterCode: `# Method 1: isin()
zone_a_isin = df[df['region'].isin(['North', 'East'])]
print(f"Using isin(): {len(zone_a_isin)} orders")

# Method 2: query() — write it like a sentence
zone_a_query = df.query("region in ['North', 'East']")
print(f"Using query(): {len(zone_a_query)} orders")

# Confirm they match
print(f"\\nSame result: {len(zone_a_isin) == len(zone_a_query)}")`,
      solution: `# Method 1: isin()
zone_a_isin = df[df['region'].isin(['North', 'East'])]
print(f"Method 1 (isin):  {len(zone_a_isin)} orders")

# Method 2: query()
zone_a_query = df.query("region in ['North', 'East']")
print(f"Method 2 (query): {len(zone_a_query)} orders")

print(f"Both methods match: {len(zone_a_isin) == len(zone_a_query)}")

# Sort by date oldest first
zone_a_sorted = zone_a_isin.sort_values('order_date')

print(f"\\nOldest 5 Zone-A orders:")
print(zone_a_sorted[['order_id', 'order_date', 'region', 'customer_name', 'revenue']].head().to_string(index=False))`,
      hints: [
        ".isin(['val1', 'val2']) is like 'OR' — matches any value in the list",
        ".query(\"region in ['North', 'East']\") is the cleaner SQL-like alternative",
        "sort_values('order_date') sorts dates chronologically (oldest first by default)",
      ],
      validation: { type: "contains", values: ["North", "East", "match"] },
    },

    {
      id: "d3_e4",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Identify at-risk cancelled orders",
      businessContext: "Finance wants to review all cancelled high-value orders — they suspect some were incorrectly cancelled and revenue is being lost. Your job is to surface them.",
      problem: `Create a report of <strong>cancelled orders</strong> that had potential revenue > ₹20,000:<br><br>
1. Filter: status = 'Cancelled' AND unit_price × units_sold > 20,000 (potential revenue)<br>
2. Create a new column: <code>potential_revenue = units_sold × unit_price</code><br>
3. Sort by potential_revenue descending<br>
4. Show: order_id, customer_name, product_name, sales_rep, potential_revenue<br>
5. Print total potential revenue lost`,
      starterCode: `df_analysis = df.copy()

# Create potential revenue column
df_analysis['potential_revenue'] = df_analysis['units_sold'] * df_analysis['unit_price']

# Filter: cancelled + high potential
at_risk = df_analysis[
    (df_analysis['status'] == 'Cancelled') &
    (df_analysis['potential_revenue'] > 20000)
]

print(f"At-risk cancelled orders: {len(at_risk)}")`,
      solution: `df_analysis = df.copy()

# Step 1: Calculate potential revenue (before any discount or cancellation)
df_analysis['potential_revenue'] = df_analysis['units_sold'] * df_analysis['unit_price']

# Step 2: Filter high-value cancelled orders
at_risk = df_analysis[
    (df_analysis['status'] == 'Cancelled') &
    (df_analysis['potential_revenue'] > 20000)
].sort_values('potential_revenue', ascending=False)

print("=" * 50)
print("  CANCELLED HIGH-VALUE ORDERS — RECOVERY REPORT")
print("=" * 50)
print(f"  Orders identified: {len(at_risk)}")
print(f"  Revenue at risk:   ₹{at_risk['potential_revenue'].sum():,.0f}")
print()

cols = ['order_id', 'customer_name', 'product_name', 'sales_rep', 'potential_revenue']
print(at_risk[cols].to_string(index=False))

print()
print("→ Recommended action: Sales team to contact these customers")
print("  and investigate if cancellation can be reversed.")`,
      hints: [
        "Create the column first: df_analysis['potential_revenue'] = df_analysis['units_sold'] * df_analysis['unit_price']",
        "Filter after creating the column so you can use it in the condition",
        ".to_string(index=False) prints the table without the row index numbers",
      ],
      validation: { type: "contains", values: ["Cancelled", "potential_revenue"] },
    },

    {
      id: "d3_e5",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Top 10 orders for executive review",
      businessContext: "Every month, the CEO receives a 'Top 10 Orders' slide. Your job is to generate this list from raw data — clean, sorted, and formatted.",
      problem: `Generate the <strong>Top 10 completed orders by revenue</strong>:<br><br>
1. Filter to completed orders only<br>
2. Sort by revenue descending<br>
3. Take the top 10<br>
4. Add a rank column (1 = highest)<br>
5. Format revenue as ₹X,XX,XXX<br>
6. Print as a clean table (no Python index numbers)<br>
<em>This should look like something you'd paste into a PowerPoint</em>`,
      starterCode: `# Executive Top 10 Orders Report

completed = df[df['status'] == 'Completed']
top10 = completed.sort_values('revenue', ascending=False).head(10)

# Add rank
top10 = top10.copy()
top10['rank'] = range(1, 11)

print("TOP 10 ORDERS — Executive Summary")
print(top10[['rank', 'customer_name', 'product_name', 'region', 'revenue']].to_string(index=False))`,
      solution: `completed = df[df['status'] == 'Completed'].copy()
completed = completed[completed['revenue'].notna()]

top10 = completed.sort_values('revenue', ascending=False).head(10).copy()
top10['Rank'] = range(1, 11)
top10['Revenue (₹)'] = top10['revenue'].apply(lambda x: f"₹{x:,.0f}")

print("=" * 65)
print("  TOP 10 ORDERS — EXECUTIVE SUMMARY")
print("=" * 65)

display_cols = ['Rank', 'customer_name', 'product_name', 'region', 'Revenue (₹)']
renamed = top10[display_cols].rename(columns={
    'customer_name': 'Customer',
    'product_name': 'Product',
    'region': 'Region'
})
print(renamed.to_string(index=False))

total = top10['revenue'].sum()
all_rev = completed['revenue'].sum()
pct = (total / all_rev) * 100

print("=" * 65)
print(f"  Top 10 Revenue:  ₹{total:,.0f}")
print(f"  % of All Revenue: {pct:.1f}%  (Pareto check)")`,
      hints: [
        "Filter completed, sort descending, take .head(10) — in that order",
        "top10['Rank'] = range(1, 11) adds sequential numbers 1-10",
        "lambda x: f'₹{x:,.0f}' formats numbers with commas and no decimal",
      ],
      validation: { type: "contains", values: ["TOP 10", "Revenue"] },
    },
  ],
};
