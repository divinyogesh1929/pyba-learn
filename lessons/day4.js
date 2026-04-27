window.LESSONS = window.LESSONS || {};
window.LESSONS[4] = {
  id: 4, title: "GroupBy & Aggregation", subtitle: "Python's answer to Excel Pivot Tables",
  phase: 2, phaseLabel: "Analysis", phaseColor: "#10B981", duration: "75 min", icon: "📦",
  businessFramework: {
    problem: "The regional sales director wants to see total revenue, average order value, and order count broken down by region and product category — the classic pivot table request every BA gets weekly.",
    kpi: "Revenue by segment, Average Order Value (AOV), Order volume",
    decision: "Which region+category combination to prioritise for Q3 sales push",
  },
  conceptSections: [
    {
      title: "groupby() = Excel Pivot Table, but programmable",
      content: `In Excel, you drag fields into Rows/Values in a Pivot Table. In Python, you use <code>groupby()</code>. The difference: you can automate it, chain it with other operations, and re-run it on next month's data in one second.`,
      analogy: "💡 Excel → Python: Pivot Table Rows = groupby('column') | Values/Sum = .sum() | Values/Average = .mean() | Values/Count = .count() | Multiple rows = groupby(['col1','col2'])",
    },
    {
      title: "The groupby pattern — 3 steps every time",
      content: "Every groupby operation follows the same structure: Split → Apply → Combine. You group the data, apply a calculation, and get a summary back.",
      table: [
        ["Step", "Code", "What it does"],
        ["1. Group", "df.groupby('region')", "Split rows into region buckets"],
        ["2. Select", "['revenue']", "Pick which column to calculate"],
        ["3. Aggregate", ".sum() / .mean() / .count()", "Collapse each bucket to one number"],
        ["Multi-group", "groupby(['region','category'])", "Two-level breakdown (like nested pivot)"],
        ["Custom agg", ".agg({'rev':'sum','units':'mean'})", "Different calc per column"],
      ],
    },
  ],
  codeExample: {
    title: "Revenue breakdown by region and category",
    code: `import pandas as pd

df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean = df_clean[df_clean['status'] == 'Completed']

# ── Single groupby: revenue by region
print("=== Revenue by Region ===")
rev_by_region = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)
print(rev_by_region.apply(lambda x: f"₹{x:,.0f}"))

# ── Multi-column groupby (like nested pivot table)
print("\\n=== Revenue by Region × Category ===")
pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
print(pivot.applymap(lambda x: f"₹{x:,.0f}"))

# ── Multiple aggregations at once
print("\\n=== Full KPI Summary by Region ===")
summary = df_clean.groupby('region').agg(
    Total_Revenue=('revenue', 'sum'),
    Orders=('order_id', 'count'),
    Avg_Order_Value=('revenue', 'mean')
).round(0)
print(summary)`,
  },
  exercises: [
    {
      id:"d4_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Total revenue by product category",
      businessContext:"The product manager wants to know which category drives the most revenue before the budget meeting.",
      problem:`Group completed orders by <code>product_category</code> and calculate total revenue for each.<br>Sort from highest to lowest. Format revenue with ₹ and commas.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rev_by_cat = df_clean.groupby('product_category')['revenue'].sum().sort_values(ascending=False)
print("Revenue by Category:")
print(rev_by_cat)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rev_by_cat = df_clean.groupby('product_category')['revenue'].sum().sort_values(ascending=False)

print("=" * 35)
print("  REVENUE BY PRODUCT CATEGORY")
print("=" * 35)
total = rev_by_cat.sum()
for cat, rev in rev_by_cat.items():
    pct = (rev / total) * 100
    print(f"  {cat:<15} ₹{rev:>12,.0f}  ({pct:.1f}%)")
print("-" * 35)
print(f"  {'TOTAL':<15} ₹{total:>12,.0f}")`,
      hints:["df.groupby('col')['rev'].sum() — group then aggregate","sort_values(ascending=False) puts highest first","f'₹{x:,.0f}' formats with comma separator"],
      validation:{type:"contains", values:["Devices","Consumables","Software"]},
    },
    {
      id:"d4_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Order count and AOV by sales rep",
      businessContext:"HR needs to evaluate sales rep performance: how many orders did each rep close, and what's their average deal size?",
      problem:`For completed orders, calculate per sales rep:<br>1. Number of orders<br>2. Total revenue<br>3. Average Order Value (AOV)<br>Sort by Total Revenue descending.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rep_summary = df_clean.groupby('sales_rep').agg(
    Orders=('order_id','count'),
    Total_Revenue=('revenue','sum'),
    AOV=('revenue','mean')
).sort_values('Total_Revenue', ascending=False).round(0)

print(rep_summary)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rep_summary = df_clean.groupby('sales_rep').agg(
    Orders=('order_id','count'),
    Total_Revenue=('revenue','sum'),
    AOV=('revenue','mean')
).sort_values('Total_Revenue', ascending=False).round(0)

print("=" * 55)
print("  SALES REP PERFORMANCE DASHBOARD")
print("=" * 55)
print(f"  {'Rep':<16} {'Orders':>7} {'Total Rev':>14} {'AOV':>12}")
print("-" * 55)
for rep, row in rep_summary.iterrows():
    print(f"  {rep:<16} {int(row['Orders']):>7} ₹{row['Total_Revenue']:>12,.0f} ₹{row['AOV']:>10,.0f}")
print("=" * 55)
print(f"  Top performer: {rep_summary.index[0]}")`,
      hints:["Use .agg() to compute multiple metrics at once","Named aggregations: Orders=('order_id','count')","Sort by Total_Revenue then .round(0) for clean numbers"],
      validation:{type:"contains", values:["Orders","Revenue"]},
    },
    {
      id:"d4_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Two-level pivot: region × category",
      businessContext:"The VP wants a matrix showing revenue for every Region × Product Category combination — exactly like a pivot table in Excel.",
      problem:`Create a pivot-table style view using <code>groupby</code> + <code>.unstack()</code>:<br>Rows = Region | Columns = Product Category | Values = Total Revenue<br>Fill missing combos with 0.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
print("Revenue Matrix (Region × Category):")
print(pivot)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
pivot['TOTAL'] = pivot.sum(axis=1)
pivot = pivot.sort_values('TOTAL', ascending=False)

print("REVENUE MATRIX — Region × Product Category")
print("=" * 60)
formatted = pivot.applymap(lambda x: f"₹{x:,.0f}")
print(formatted.to_string())
print()
print("Column Totals:")
for col in pivot.columns:
    print(f"  {col}: ₹{pivot[col].sum():,.0f}")`,
      hints:["groupby(['region','product_category']) groups on two columns","unstack() pivots the second level into columns","fill_value=0 replaces NaN with 0 for missing combos"],
      validation:{type:"contains", values:["North","South","Devices"]},
    },
    {
      id:"d4_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Pareto analysis — top 20% customers",
      businessContext:"Classic BA task: identify which customers drive 80% of revenue (the Pareto principle). These are the accounts that need VIP treatment and dedicated account managers.",
      problem:`1. Calculate total revenue per customer (completed orders only)<br>2. Sort descending, calculate cumulative revenue %<br>3. Flag customers in the top 80% as 'Key Account'<br>4. Print how many customers = 80% of revenue`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cust_rev = df_clean.groupby('customer_name')['revenue'].sum().sort_values(ascending=False)

total = cust_rev.sum()
cust_rev_df = cust_rev.reset_index()
cust_rev_df['cum_pct'] = cust_rev_df['revenue'].cumsum() / total * 100
cust_rev_df['segment'] = cust_rev_df['cum_pct'].apply(lambda x: 'Key Account' if x <= 80 else 'Standard')

key = cust_rev_df[cust_rev_df['segment']=='Key Account']
print(f"Key Accounts (80% revenue): {len(key)} of {len(cust_rev_df)} customers")
print(key[['customer_name','revenue','cum_pct']].to_string(index=False))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cust_rev = df_clean.groupby('customer_name')['revenue'].sum().sort_values(ascending=False)
total = cust_rev.sum()

cust_df = cust_rev.reset_index()
cust_df.columns = ['Customer','Revenue']
cust_df['Cum_Pct'] = cust_df['Revenue'].cumsum() / total * 100
cust_df['Segment'] = cust_df['Cum_Pct'].apply(lambda x: 'Key Account' if x <= 80 else 'Standard')

key = cust_df[cust_df['Segment']=='Key Account']
std = cust_df[cust_df['Segment']=='Standard']

print("=" * 50)
print("  PARETO (80/20) CUSTOMER ANALYSIS")
print("=" * 50)
print(f"  Total customers:  {len(cust_df)}")
print(f"  Key Accounts:     {len(key)} ({len(key)/len(cust_df)*100:.0f}% of customers)")
print(f"  Revenue covered:  ~80% of ₹{total:,.0f}")
print()
print("  KEY ACCOUNTS:")
for _, row in key.iterrows():
    print(f"  ★ {row['Customer']:<20} ₹{row['Revenue']:>10,.0f}  ({row['Cum_Pct']:.1f}% cumulative)")
print()
print(f"  → Action: Assign dedicated account managers to these {len(key)} customers")`,
      hints:["groupby('customer_name')['revenue'].sum() totals per customer","cumsum() / total * 100 gives running percentage","lambda x: 'Key Account' if x <= 80 else 'Standard' flags the segment"],
      validation:{type:"contains", values:["Key Account","80"]},
    },
    {
      id:"d4_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Monthly KPI summary table",
      businessContext:"Every month-end, the BA sends a KPI table to leadership: orders, revenue, and AOV by month. Automate this so it takes 5 seconds instead of 2 hours.",
      problem:`1. Convert order_date to datetime and extract month<br>2. Group by month and calculate: total orders, total revenue, AOV<br>3. Calculate MoM revenue change %<br>4. Print as a clean monthly dashboard`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly = df_clean.groupby('month').agg(
    Orders=('order_id','count'),
    Revenue=('revenue','sum'),
    AOV=('revenue','mean')
).round(0)

monthly['MoM_Change'] = monthly['Revenue'].pct_change() * 100
print(monthly)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly = df_clean.groupby('month').agg(
    Orders=('order_id','count'),
    Revenue=('revenue','sum'),
    AOV=('revenue','mean')
).round(0)
monthly['MoM_%'] = monthly['Revenue'].pct_change().mul(100).round(1)

print("=" * 65)
print("  MONTHLY KPI DASHBOARD — FY 2024")
print("=" * 65)
print(f"  {'Month':<10} {'Orders':>7} {'Revenue':>16} {'AOV':>12} {'MoM %':>8}")
print("-" * 65)
for period, row in monthly.iterrows():
    mom = f"{row['MoM_%']:+.1f}%" if not pd.isna(row['MoM_%']) else "  —"
    trend = "▲" if not pd.isna(row['MoM_%']) and row['MoM_%'] > 0 else "▼" if not pd.isna(row['MoM_%']) else " "
    print(f"  {str(period):<10} {int(row['Orders']):>7} ₹{row['Revenue']:>14,.0f} ₹{row['AOV']:>10,.0f} {trend}{mom:>7}")
print("=" * 65)`,
      hints:["pd.to_datetime() then .dt.to_period('M') groups by month","pct_change() calculates change from previous row","mul(100).round(1) converts decimal to readable percentage"],
      validation:{type:"contains", values:["Orders","Revenue","2024"]},
    },
  ],
};
