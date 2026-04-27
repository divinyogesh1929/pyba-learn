window.LESSONS = window.LESSONS || {};
window.LESSONS[5] = {
  id: 5, title: "KPI Analysis", subtitle: "Calculate metrics that drive business decisions",
  phase: 2, phaseLabel: "Analysis", phaseColor: "#10B981", duration: "80 min", icon: "📈",
  businessFramework: {
    problem: "Leadership asks: 'Are we growing? Which product is declining? Who are our at-risk customers?' These are KPI questions — and a BA's job is to answer them fast, accurately, and with clear recommendations.",
    kpi: "MoM growth rate, Revenue contribution %, Customer retention flag, Discount impact on margin",
    decision: "Where to focus sales effort, which products need intervention, whether to approve discount requests",
  },
  conceptSections: [
    {
      title: "KPIs a BA calculates every month",
      content: `KPIs aren't just numbers — they're decision triggers. A 15% MoM revenue drop triggers an investigation. A top customer showing zero orders in 60 days triggers a retention call. Your job is to surface these signals before the VP asks.`,
      analogy: "💡 Business signal → Python calculation: Revenue growth = pct_change() | Contribution % = value / total * 100 | Rank = rank(ascending=False) | Running total = cumsum() | Flag condition = np.where()",
    },
    {
      title: "5 KPI formulas every BA needs",
      content: "These formulas cover 90% of KPI requests you'll get from business stakeholders.",
      table: [
        ["KPI", "Formula", "Business Use"],
        ["MoM Growth %", "(current - previous) / previous × 100", "Track momentum — is business accelerating?"],
        ["Revenue Share %", "segment_rev / total_rev × 100", "Which product/region contributes most?"],
        ["Discount Impact", "units × price × discount_pct", "How much revenue are we giving away?"],
        ["Customer Rank", ".rank(method='dense', ascending=False)", "Who are the top 10 accounts?"],
        ["Churn Flag", "days_since_last_order > 90", "Which customers have gone quiet?"],
      ],
    },
  ],
  codeExample: {
    title: "Build a KPI scorecard from scratch",
    code: `import pandas as pd
import numpy as np

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# ── KPI 1: Revenue contribution % by category
total_rev = df_clean['revenue'].sum()
cat_share = df_clean.groupby('product_category')['revenue'].sum()
cat_share_pct = (cat_share / total_rev * 100).round(1)
print("Revenue Share by Category:")
print(cat_share_pct.apply(lambda x: f"{x}%"))

# ── KPI 2: Discount cost analysis
df_clean['discount_cost'] = df_clean['units_sold'] * df_clean['unit_price'] * df_clean['discount_pct']
total_discount = df_clean['discount_cost'].sum()
print(f"\\nTotal Discount Given: ₹{total_discount:,.0f}")
print(f"Discount as % of Gross: {(total_discount / (df_clean['revenue'].sum() + total_discount) * 100):.1f}%")

# ── KPI 3: Customer ranking
cust_rank = df_clean.groupby('customer_name')['revenue'].sum().rank(ascending=False).astype(int)
top5 = cust_rank[cust_rank <= 5].sort_values()
print("\\nTop 5 Customers by Revenue Rank:")
print(top5)`,
  },
  exercises: [
    {
      id:"d5_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Revenue contribution % by region",
      businessContext:"The CFO wants to know what percentage of total revenue each region contributes — to decide where to allocate marketing budget.",
      problem:`Calculate each region's share of total revenue (completed orders only).<br>Show: region name, total revenue, and % contribution.<br>Which single region is underperforming (below 20% share)?`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

total = df_clean['revenue'].sum()
region_rev = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)
region_pct = (region_rev / total * 100).round(1)

print("Revenue Contribution by Region:")
print(region_pct)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

total = df_clean['revenue'].sum()
region_rev = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)
region_pct = (region_rev / total * 100).round(1)

print("=" * 42)
print("  REVENUE CONTRIBUTION BY REGION")
print("=" * 42)
for region in region_rev.index:
    rev = region_rev[region]
    pct = region_pct[region]
    flag = " ⚠ UNDER TARGET" if pct < 20 else ""
    bar = "█" * int(pct / 2)
    print(f"  {region:<6} ₹{rev:>11,.0f}  {pct:>5.1f}%  {bar}{flag}")
print("=" * 42)
print(f"  TOTAL  ₹{total:>11,.0f}  100.0%")`,
      hints:["region_rev / total * 100 gives the percentage","round(1) to one decimal place","Flag with: if pct < 20 else ''"],
      validation:{type:"contains", values:["%","Revenue"]},
    },
    {
      id:"d5_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Discount impact analysis",
      businessContext:"The finance team suspects discounts are being over-approved. You need to calculate exactly how much revenue is being lost to discounts, broken down by sales rep.",
      problem:`1. Calculate <code>discount_cost = units_sold × unit_price × discount_pct</code><br>2. Group by sales_rep to show total discount given<br>3. Calculate discount as % of gross revenue per rep<br>4. Flag reps where discount % exceeds 12%`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['discount_cost'] = df_clean['units_sold'] * df_clean['unit_price'] * df_clean['discount_pct']
df_clean['gross_revenue'] = df_clean['units_sold'] * df_clean['unit_price']

rep_disc = df_clean.groupby('sales_rep').agg(
    Gross_Rev=('gross_revenue','sum'),
    Discount_Given=('discount_cost','sum')
)
rep_disc['Discount_Pct'] = (rep_disc['Discount_Given'] / rep_disc['Gross_Rev'] * 100).round(1)
print(rep_disc.sort_values('Discount_Pct', ascending=False))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['discount_cost'] = df_clean['units_sold'] * df_clean['unit_price'] * df_clean['discount_pct']
df_clean['gross_revenue'] = df_clean['units_sold'] * df_clean['unit_price']

rep_disc = df_clean.groupby('sales_rep').agg(
    Gross_Rev=('gross_revenue','sum'),
    Discount_Given=('discount_cost','sum')
)
rep_disc['Disc_Pct'] = (rep_disc['Discount_Given'] / rep_disc['Gross_Rev'] * 100).round(1)
rep_disc['Flag'] = rep_disc['Disc_Pct'].apply(lambda x: '⚠ OVER LIMIT' if x > 12 else '✓ OK')
rep_disc = rep_disc.sort_values('Disc_Pct', ascending=False)

print("=" * 60)
print("  DISCOUNT ANALYSIS BY SALES REP  (Limit: 12%)")
print("=" * 60)
for rep, row in rep_disc.iterrows():
    print(f"  {rep:<16} Disc: ₹{row['Discount_Given']:>9,.0f}  ({row['Disc_Pct']:.1f}%)  {row['Flag']}")
print("=" * 60)
total_lost = rep_disc['Discount_Given'].sum()
print(f"  Total Revenue Lost to Discounts: ₹{total_lost:,.0f}")`,
      hints:["discount_cost = units_sold × unit_price × discount_pct (NOT revenue × pct)","Discount % = Discount_Given / Gross_Rev × 100","lambda x: '⚠ OVER LIMIT' if x > 12 else '✓ OK'"],
      validation:{type:"contains", values:["Discount","12"]},
    },
    {
      id:"d5_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"MoM revenue growth rate",
      businessContext:"The board review deck needs a slide showing month-over-month revenue growth. Is the business accelerating or decelerating? Which month had the worst drop?",
      problem:`1. Filter completed orders, group by month<br>2. Calculate MoM revenue change in ₹ and %<br>3. Flag months where growth is negative<br>4. Identify the best and worst month`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly = df_clean.groupby('month')['revenue'].sum()
monthly_df = monthly.reset_index()
monthly_df.columns = ['Month','Revenue']
monthly_df['MoM_Change'] = monthly_df['Revenue'].diff()
monthly_df['MoM_Pct'] = monthly_df['Revenue'].pct_change() * 100

print(monthly_df.round(1))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly = df_clean.groupby('month')['revenue'].sum()
m = monthly.reset_index()
m.columns = ['Month','Revenue']
m['MoM_Change'] = m['Revenue'].diff().round(0)
m['MoM_Pct'] = (m['Revenue'].pct_change() * 100).round(1)
m['Trend'] = m['MoM_Pct'].apply(lambda x: '▲' if x > 0 else ('▼' if x < 0 else '—') if not pd.isna(x) else '—')

print("MoM REVENUE GROWTH TRACKER")
print(f"{'Month':<10} {'Revenue':>14} {'Change ₹':>13} {'MoM %':>8} {'Trend':>6}")
print("-"*55)
for _, row in m.iterrows():
    ch = f"₹{row['MoM_Change']:>+,.0f}" if not pd.isna(row['MoM_Change']) else "   —"
    pct = f"{row['MoM_Pct']:>+.1f}%" if not pd.isna(row['MoM_Pct']) else "  —"
    print(f"{str(row['Month']):<10} ₹{row['Revenue']:>12,.0f} {ch:>13} {pct:>8} {row['Trend']:>6}")

best = m.loc[m['MoM_Pct'].idxmax()]
worst = m.loc[m['MoM_Pct'].idxmin()]
print(f"\\n★ Best month:  {best['Month']} ({best['MoM_Pct']:+.1f}%)")
print(f"▼ Worst month: {worst['Month']} ({worst['MoM_Pct']:+.1f}%)")`,
      hints:["diff() gives absolute change; pct_change() gives % change","Both work row-by-row on a Series — first row will be NaN (no previous month)","idxmax() / idxmin() find the row index of max/min values"],
      validation:{type:"contains", values:["MoM","Revenue","2024"]},
    },
    {
      id:"d5_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Customer churn flag",
      businessContext:"The account management team needs to know which customers haven't ordered in 90+ days — these are at-risk accounts. Finding them early means you can intervene before losing the customer.",
      problem:`1. Find the last order date for each customer<br>2. Calculate days since last order (use max date in dataset as 'today')<br>3. Flag customers inactive for 90+ days as 'At Risk'<br>4. Print the at-risk list sorted by days inactive`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

reference_date = df_clean['order_date'].max()

last_order = df_clean.groupby('customer_name')['order_date'].max().reset_index()
last_order.columns = ['Customer','Last_Order']
last_order['Days_Inactive'] = (reference_date - last_order['Last_Order']).dt.days
last_order['Status'] = last_order['Days_Inactive'].apply(lambda d: 'At Risk' if d >= 90 else 'Active')

at_risk = last_order[last_order['Status']=='At Risk'].sort_values('Days_Inactive', ascending=False)
print(f"At-Risk Customers (90+ days inactive): {len(at_risk)}")
print(at_risk.to_string(index=False))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

reference_date = df_clean['order_date'].max()
last_order = df_clean.groupby('customer_name')['order_date'].max().reset_index()
last_order.columns = ['Customer','Last_Order']
last_order['Days_Inactive'] = (reference_date - last_order['Last_Order']).dt.days
last_order['Status'] = last_order['Days_Inactive'].apply(lambda d: 'At Risk' if d >= 90 else 'Active')
last_order['Urgency'] = last_order['Days_Inactive'].apply(
    lambda d: 'CRITICAL (180d+)' if d >= 180 else ('HIGH (90-180d)' if d >= 90 else 'Active'))

at_risk = last_order[last_order['Status']=='At Risk'].sort_values('Days_Inactive', ascending=False)
active = last_order[last_order['Status']=='Active']

print("=" * 55)
print("  CUSTOMER CHURN RISK REPORT")
print(f"  Reference date: {reference_date.date()}")
print("=" * 55)
print(f"  Active customers:   {len(active)}")
print(f"  At-risk customers:  {len(at_risk)}  ← need immediate outreach")
print()
print("  AT-RISK ACCOUNTS:")
for _, row in at_risk.iterrows():
    print(f"  {row['Customer']:<20} {row['Days_Inactive']:>4}d  [{row['Urgency']}]")
print()
print(f"  → Action: Sales team to call all {len(at_risk)} at-risk accounts this week")`,
      hints:["groupby('customer_name')['order_date'].max() gets last order date per customer","(reference_date - last_order['Last_Order']).dt.days gives integer days","Apply churn flag: lambda d: 'At Risk' if d >= 90 else 'Active'"],
      validation:{type:"contains", values:["At Risk","Days"]},
    },
    {
      id:"d5_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Full KPI scorecard",
      businessContext:"Build the monthly one-page KPI scorecard a BA sends to the leadership team. This single output should tell the business story: how are we doing, where are we strong, where do we need to act.",
      problem:`Build a KPI scorecard that shows in one output:<br>1. Total revenue + MoM change %<br>2. Top performing region and category<br>3. Number of at-risk customers (90d+ inactive)<br>4. Total discount cost as % of gross revenue<br>5. Cancellation rate %`,
      starterCode:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')
completed = df_clean[df_clean['status']=='Completed']

# Total revenue
total_rev = completed['revenue'].sum()

# Top region
top_region = completed.groupby('region')['revenue'].sum().idxmax()

# Cancellation rate
cancel_rate = (df_clean['status']=='Cancelled').sum() / len(df_clean) * 100

print(f"Total Revenue: ₹{total_rev:,.0f}")
print(f"Top Region: {top_region}")
print(f"Cancellation Rate: {cancel_rate:.1f}%")`,
      solution:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')
completed = df_clean[df_clean['status']=='Completed']

total_rev = completed['revenue'].sum()
top_region = completed.groupby('region')['revenue'].sum().idxmax()
top_cat = completed.groupby('product_category')['revenue'].sum().idxmax()
cancel_rate = (df_clean['status']=='Cancelled').sum() / len(df_clean) * 100

df_clean['disc_cost'] = df_clean['units_sold'] * df_clean['unit_price'] * df_clean['discount_pct']
df_clean['gross'] = df_clean['units_sold'] * df_clean['unit_price']
disc_pct = completed['disc_cost'].sum() / completed['gross'].sum() * 100 if 'disc_cost' in completed.columns else 0

ref = completed['order_date'].max()
last_ord = completed.groupby('customer_name')['order_date'].max()
at_risk = (ref - last_ord).dt.days
churn_count = (at_risk >= 90).sum()

monthly = completed.groupby('month')['revenue'].sum()
mom = monthly.pct_change().iloc[-1] * 100 if len(monthly) > 1 else 0

print("=" * 45)
print("  MONTHLY KPI SCORECARD")
print("=" * 45)
print(f"  Total Revenue:      ₹{total_rev:>12,.0f}")
print(f"  MoM Growth:         {mom:>+11.1f}%")
print(f"  Top Region:         {top_region:>15}")
print(f"  Top Category:       {top_cat:>15}")
print(f"  At-Risk Customers:  {churn_count:>15}")
print(f"  Discount Cost:      {disc_pct:>14.1f}%")
print(f"  Cancellation Rate:  {cancel_rate:>14.1f}%")
print("=" * 45)
print("  STATUS:", "⚠ REVIEW NEEDED" if churn_count > 5 or cancel_rate > 15 else "✓ ON TRACK")`,
      hints:["Build each KPI separately, then assemble at the end","groupby().sum().idxmax() gets the name of the highest-value group","(at_risk >= 90).sum() counts boolean True values"],
      validation:{type:"contains", values:["Revenue","KPI","SCORECARD"]},
    },
  ],
};
