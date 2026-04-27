window.LESSONS = window.LESSONS || {};
window.LESSONS[11] = {
  id: 11, title: "Sales Performance Dashboard", subtitle: "End-to-end project: raw data → executive report",
  phase: 4, phaseLabel: "Projects", phaseColor: "#8B5CF6", duration: "120 min", icon: "🏆",
  businessFramework: {
    problem: "You've been asked to build the monthly sales performance dashboard from scratch. No template. Raw CSV in, professional report out. This is Day 1–10 combined into a single workflow — exactly what a BA does in the real world.",
    kpi: "All of them: Revenue, Growth, AOV, Cancellation Rate, At-Risk Customers, Rep Performance, Product Mix",
    decision: "Where to invest in Q4, which reps need coaching, which customers need retention calls, whether the business is on track for annual target",
  },
  conceptSections: [
    {
      title: "The BA workflow: raw → clean → analyse → report",
      content: `Every business analytics project follows the same pipeline. In this project you'll build it end-to-end: ingest the raw data, clean it, run all your KPI calculations, and output a professional report. The code you write here is a template you can reuse every month.`,
      analogy: "💡 Real-world parallel: This is exactly the report a BA at a company like Medtronic, Genpact, or Capgemini would build for their APAC distribution review. Raw distributor data in → clean KPI dashboard out.",
    },
    {
      title: "Project structure — 5 phases",
      content: "Break any large BA project into these 5 phases. Each phase is an exercise below.",
      table: [
        ["Phase", "What you build", "Skills used"],
        ["1. Ingest & Audit", "Data quality report", "Day 1–2: shape, nulls, duplicates"],
        ["2. Clean & Prepare", "Production-ready DataFrame", "Day 2–3: fillna, drop_duplicates, datetime"],
        ["3. KPI Engine", "All metrics in one function", "Day 4–5: groupby, agg, pct_change"],
        ["4. Segment Analysis", "Region, product, rep breakdown", "Day 4–6: multi-level groupby, merge"],
        ["5. Report Output", "Formatted executive dashboard", "Day 8–10: formatted print, crosstab, export"],
      ],
    },
  ],
  codeExample: {
    title: "Complete pipeline template",
    code: `import pandas as pd

# ── PHASE 1: Audit
print("PHASE 1 — DATA AUDIT")
print(f"Shape: {df.shape}")
print(f"Nulls: {df.isnull().sum().sum()}")
print(f"Dupes: {df.duplicated().sum()}")

# ── PHASE 2: Clean
df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['region'] = df_clean['region'].fillna('Unassigned')
df_clean = df_clean.drop_duplicates()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
completed = df_clean[df_clean['status']=='Completed']
print(f"\\nAfter cleaning: {len(df_clean)} rows, {completed['revenue'].isnull().sum()} revenue nulls")

# ── PHASE 3: KPIs
total_rev = completed['revenue'].sum()
total_orders = len(completed)
aov = completed['revenue'].mean()
cancel_rate = (df_clean['status']=='Cancelled').sum()/len(df_clean)*100
print(f"\\nKPIs: ₹{total_rev:,.0f} revenue | {total_orders} orders | AOV ₹{aov:,.0f} | {cancel_rate:.1f}% cancellation")`,
  },
  exercises: [
    {
      id:"d11_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Phase 1 — Full data audit",
      businessContext:"Before touching the data for analysis, document its current state. This becomes your 'data quality certificate' that you attach to any report.",
      problem:`Build a complete audit report showing:<br>1. Dataset dimensions and date range<br>2. Every column with its data type and null count<br>3. Duplicate row count<br>4. Unique values count for categorical columns<br>5. A PASS/FAIL readiness assessment`,
      starterCode:`print("DATA AUDIT REPORT")
print("="*45)
print(f"Shape: {df.shape}")
print(f"Date range: {df['order_date'].min()} to {df['order_date'].max()}")
print("\\nColumn Summary:")
for col in df.columns:
    nulls = df[col].isnull().sum()
    dtype = df[col].dtype
    print(f"  {col:<20} {str(dtype):<12} {nulls} nulls")`,
      solution:`print("╔" + "═"*50 + "╗")
print("║  DATA AUDIT REPORT — SALES DATASET" + " "*15 + "║")
print("╚" + "═"*50 + "╝")
print(f"\\n  Rows: {len(df):,}  |  Columns: {len(df.columns)}")
print(f"  Date range: {df['order_date'].min()} → {df['order_date'].max()}")
print(f"  Duplicates: {df.duplicated().sum()}")
print()
print(f"  {'Column':<22} {'Type':<12} {'Nulls':>6} {'Unique':>8}")
print("  " + "-"*52)
for col in df.columns:
    nulls = df[col].isnull().sum()
    dtype = str(df[col].dtype)
    uniq = df[col].nunique()
    flag = ' ⚠' if nulls > 0 else ''
    print(f"  {col:<22} {dtype:<12} {nulls:>6}{flag}  {uniq:>8}")

total_issues = df.isnull().sum().sum() + df.duplicated().sum()
print()
print(f"  Total issues found: {total_issues}")
print(f"  Readiness: {'✓ PASS — clean enough to proceed' if total_issues < 20 else '⚠ FAIL — clean before analysis'}")`,
      hints:["df.nunique() gives count of unique values per column","df.duplicated().sum() counts exact duplicate rows","Use a for loop over df.columns to build the column summary"],
      validation:{type:"contains", values:["Audit","Nulls","PASS"]},
    },
    {
      id:"d11_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Phase 2 — Production cleaning pipeline",
      businessContext:"Build the reusable cleaning function that runs at the start of every monthly report. It should handle every known data quality issue and report on what it fixed.",
      problem:`Write a <code>clean_data(raw_df)</code> function that:<br>1. Fills nulls (revenue→0, region→'Unassigned')<br>2. Removes duplicates<br>3. Converts order_date to datetime<br>4. Adds helper columns: month, quarter, year<br>5. Returns cleaned df AND a summary dict of what was fixed`,
      starterCode:`def clean_data(raw_df):
    df_c = raw_df.copy()
    issues_fixed = {}

    # Track and fix nulls
    null_rev = df_c['revenue'].isnull().sum()
    df_c['revenue'] = df_c['revenue'].fillna(0)
    issues_fixed['revenue_nulls_filled'] = null_rev

    # Remove duplicates
    before = len(df_c)
    df_c = df_c.drop_duplicates()
    issues_fixed['duplicates_removed'] = before - len(df_c)

    # Fix date
    df_c['order_date'] = pd.to_datetime(df_c['order_date'])

    print("Cleaning complete:", issues_fixed)
    return df_c

df_ready = clean_data(df)`,
      solution:`def clean_data(raw_df):
    df_c = raw_df.copy()
    issues_fixed = {}

    null_rev = df_c['revenue'].isnull().sum()
    df_c['revenue'] = df_c['revenue'].fillna(0)
    issues_fixed['revenue_nulls'] = null_rev

    null_reg = df_c['region'].isnull().sum()
    df_c['region'] = df_c['region'].fillna('Unassigned')
    issues_fixed['region_nulls'] = null_reg

    before = len(df_c)
    df_c = df_c.drop_duplicates()
    issues_fixed['duplicates'] = before - len(df_c)

    df_c['order_date'] = pd.to_datetime(df_c['order_date'])
    df_c['month'] = df_c['order_date'].dt.to_period('M')
    df_c['quarter'] = 'Q' + df_c['order_date'].dt.quarter.astype(str)
    df_c['year'] = df_c['order_date'].dt.year

    remaining = df_c.isnull().sum().sum()

    print("╔" + "═"*40 + "╗")
    print("║  CLEANING PIPELINE — RESULTS" + " "*11 + "║")
    print("╠" + "═"*40 + "╣")
    for k, v in issues_fixed.items():
        print(f"║  Fixed {k:<22}: {v:>3}  ║")
    print("╠" + "═"*40 + "╣")
    print(f"║  Remaining nulls          : {remaining:>3}  ║")
    print(f"║  Output rows              : {len(df_c):>3}  ║")
    print(f"║  Status: {'✓ CLEAN' if remaining==0 else '⚠ CHECK':<22}      ║")
    print("╚" + "═"*40 + "╝")
    return df_c

df_ready = clean_data(df)`,
      hints:["Count nulls BEFORE filling: null_rev = df_c['revenue'].isnull().sum()","dt.to_period('M') gives period objects; 'Q'+dt.quarter.astype(str) makes 'Q1'","Return both the cleaned df and the issues dict for the audit trail"],
      validation:{type:"contains", values:["CLEANING","CLEAN","Fixed"]},
    },
    {
      id:"d11_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Phase 3 — KPI engine",
      businessContext:"Build a single function that calculates all headline KPIs from clean data. This becomes the core of your automated report — call it once, get all the numbers.",
      problem:`Write a <code>calculate_kpis(df_clean)</code> function that returns a dictionary with:<br>total_revenue, total_orders, aov, cancel_rate, top_region, top_rep, top_category, at_risk_customers, mom_growth<br>Then print all KPIs in a formatted summary.`,
      starterCode:`def calculate_kpis(df_c):
    completed = df_c[df_c['status']=='Completed']
    kpis = {}

    kpis['total_revenue'] = completed['revenue'].sum()
    kpis['total_orders'] = len(completed)
    kpis['aov'] = completed['revenue'].mean()
    kpis['cancel_rate'] = (df_c['status']=='Cancelled').sum()/len(df_c)*100
    kpis['top_region'] = completed.groupby('region')['revenue'].sum().idxmax()

    return kpis

df_ready = df.copy()
df_ready['revenue'] = df_ready['revenue'].fillna(0)
df_ready['order_date'] = pd.to_datetime(df_ready['order_date'])
kpis = calculate_kpis(df_ready)
for k,v in kpis.items():
    print(f"  {k}: {v}")`,
      solution:`def calculate_kpis(df_c):
    completed = df_c[df_c['status']=='Completed'].copy()
    kpis = {}
    kpis['total_revenue'] = completed['revenue'].sum()
    kpis['total_orders'] = len(completed)
    kpis['aov'] = completed['revenue'].mean()
    kpis['cancel_rate'] = (df_c['status']=='Cancelled').sum()/len(df_c)*100
    kpis['top_region'] = completed.groupby('region')['revenue'].sum().idxmax()
    kpis['top_category'] = completed.groupby('product_category')['revenue'].sum().idxmax()
    kpis['top_rep'] = completed.groupby('sales_rep')['revenue'].sum().idxmax()

    ref = completed['order_date'].max()
    last_ord = completed.groupby('customer_name')['order_date'].max()
    kpis['at_risk_customers'] = int(((ref - last_ord).dt.days >= 90).sum())

    if 'month' in df_c.columns:
        monthly = completed.groupby('month')['revenue'].sum()
        kpis['mom_growth'] = float(monthly.pct_change().iloc[-1]*100) if len(monthly)>1 else 0.0
    else:
        kpis['mom_growth'] = 0.0
    return kpis

df_ready = df.copy()
df_ready['revenue'] = df_ready['revenue'].fillna(0)
df_ready['order_date'] = pd.to_datetime(df_ready['order_date'])
df_ready['region'] = df_ready['region'].fillna('Unassigned')
df_ready['month'] = df_ready['order_date'].dt.to_period('M')

kpis = calculate_kpis(df_ready)
print("KPI ENGINE OUTPUT")
print("="*42)
print(f"  Total Revenue      : ₹{kpis['total_revenue']:>12,.0f}")
print(f"  Total Orders       : {kpis['total_orders']:>15,}")
print(f"  Avg Order Value    : ₹{kpis['aov']:>12,.0f}")
print(f"  MoM Growth         : {kpis['mom_growth']:>+14.1f}%")
print(f"  Cancellation Rate  : {kpis['cancel_rate']:>14.1f}%")
print(f"  Top Region         : {kpis['top_region']:>15}")
print(f"  Top Category       : {kpis['top_category']:>15}")
print(f"  Top Sales Rep      : {kpis['top_rep']:>15}")
print(f"  At-Risk Customers  : {kpis['at_risk_customers']:>15}")`,
      hints:["Return a dictionary — kpis['key'] = value — so it's easy to access each metric","completed = df_c[df_c['status']=='Completed'] — always filter to completed first","Call the function, then format the output separately"],
      validation:{type:"contains", values:["Revenue","KPI","top_region"]},
    },
    {
      id:"d11_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Phase 4 — Segment analysis",
      businessContext:"The KPI summary tells you the headline. The segment analysis tells you the story behind the headline — which part of the business is driving growth and which part is dragging.",
      problem:`Build a segment analysis with 3 breakdowns:<br>1. Revenue by region with share % and rank<br>2. Product category performance with MoM trend flag<br>3. Sales rep scorecard (revenue, orders, AOV, rank)<br>All in one clean output.`,
      starterCode:`df_ready = df.copy()
df_ready['revenue'] = df_ready['revenue'].fillna(0)
df_ready['region'] = df_ready['region'].fillna('Unassigned')
df_ready['order_date'] = pd.to_datetime(df_ready['order_date'])
completed = df_ready[df_ready['status']=='Completed']
total = completed['revenue'].sum()

# Region breakdown
region = completed.groupby('region')['revenue'].sum().sort_values(ascending=False)
for r, rev in region.items():
    print(f"  {r}: ₹{rev:,.0f} ({rev/total*100:.1f}%)")`,
      solution:`df_ready = df.copy()
df_ready['revenue'] = df_ready['revenue'].fillna(0)
df_ready['region'] = df_ready['region'].fillna('Unassigned')
df_ready['order_date'] = pd.to_datetime(df_ready['order_date'])
df_ready['month'] = df_ready['order_date'].dt.to_period('M')
completed = df_ready[df_ready['status']=='Completed']
total = completed['revenue'].sum()

print("━"*55)
print("  SEGMENT ANALYSIS REPORT")
print("━"*55)

# Section 1: Regional breakdown
print("\\n[1] REVENUE BY REGION")
region = completed.groupby('region').agg(Revenue=('revenue','sum'),Orders=('order_id','count')).sort_values('Revenue',ascending=False)
region['Rank'] = range(1,len(region)+1)
for r, row in region.iterrows():
    bar = '█'*int(row['Revenue']/region['Revenue'].max()*20)
    print(f"  #{int(row['Rank'])} {r:<10} ₹{row['Revenue']:>10,.0f}  {row['Revenue']/total*100:.1f}%  {bar}")

# Section 2: Product category
print("\\n[2] PRODUCT CATEGORY PERFORMANCE")
cat = completed.groupby(['month','product_category'])['revenue'].sum().unstack(fill_value=0)
cat_total = cat.sum().sort_values(ascending=False)
for c, rev in cat_total.items():
    trend = '▲' if cat[c].pct_change().iloc[-1] > 0 else '▼'
    print(f"  {trend} {c:<15} ₹{rev:>10,.0f}  ({rev/total*100:.1f}%)")

# Section 3: Rep scorecard
print("\\n[3] SALES REP SCORECARD")
reps = completed.groupby('sales_rep').agg(Revenue=('revenue','sum'),Orders=('order_id','count'),AOV=('revenue','mean')).round(0)
reps['Rank'] = reps['Revenue'].rank(ascending=False).astype(int)
reps = reps.sort_values('Rank')
medals = {1:'🥇',2:'🥈',3:'🥉'}
for rep, row in reps.iterrows():
    m = medals.get(int(row['Rank']), f"  #{int(row['Rank'])}")
    print(f"  {m} {rep:<16} ₹{row['Revenue']:>10,.0f}  {int(row['Orders']):>3} orders  AOV ₹{row['AOV']:>8,.0f}")`,
      hints:["Build each section separately with clear print headers","pct_change().iloc[-1] gets the most recent MoM change","medals dict maps rank to emoji; .get(rank, fallback) handles ranks > 3"],
      validation:{type:"contains", values:["REGION","CATEGORY","SCORECARD"]},
    },
    {
      id:"d11_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Phase 5 — Full executive dashboard",
      businessContext:"Combine all 4 phases into the final output. This is the complete end-to-end sales performance dashboard — the deliverable a BA produces for the monthly business review meeting.",
      problem:`Run the complete pipeline and produce the full executive dashboard:<br>Phase 1 → Audit | Phase 2 → Clean | Phase 3 → KPIs | Phase 4 → Segments | Phase 5 → Executive output<br>The final print should be a single, professional, complete report that could be shared with a VP.`,
      starterCode:`import pandas as pd

# ── Run all phases in sequence
print("Running full pipeline...")

# Phase 1: Quick audit
print(f"Audit: {df.shape[0]} rows, {df.isnull().sum().sum()} nulls, {df.duplicated().sum()} dupes")

# Phase 2: Clean
df_c = df.copy()
df_c['revenue'] = df_c['revenue'].fillna(0)
df_c['region'] = df_c['region'].fillna('Unassigned')
df_c = df_c.drop_duplicates()
df_c['order_date'] = pd.to_datetime(df_c['order_date'])
df_c['month'] = df_c['order_date'].dt.to_period('M')
completed = df_c[df_c['status']=='Completed']

print(f"After cleaning: {len(df_c)} rows")
print("Build the full report below...")`,
      solution:`import pandas as pd
from datetime import datetime

df_c = df.copy()
df_c['revenue'] = df_c['revenue'].fillna(0)
df_c['region'] = df_c['region'].fillna('Unassigned')
df_c = df_c.drop_duplicates()
df_c['order_date'] = pd.to_datetime(df_c['order_date'])
df_c['month'] = df_c['order_date'].dt.to_period('M')
completed = df_c[df_c['status']=='Completed']

W=58
def hline(c='═'): print("  " + c*W)
def row(label, value): print(f"  │  {label:<28} {str(value):>24}  │")

print()
print("  ╔" + "═"*W + "╗")
print("  ║" + "  MONTHLY SALES PERFORMANCE DASHBOARD".center(W) + "║")
print("  ║" + f"  Generated: {datetime.now().strftime('%d %b %Y %H:%M')}".ljust(W) + "║")
print("  ╠" + "═"*W + "╣")

# KPIs
total = completed['revenue'].sum()
cancel_rate = (df_c['status']=='Cancelled').sum()/len(df_c)*100
aov = completed['revenue'].mean()
monthly = completed.groupby('month')['revenue'].sum()
mom = monthly.pct_change().iloc[-1]*100 if len(monthly)>1 else 0
ref = completed['order_date'].max()
churn = int(((ref - completed.groupby('customer_name')['order_date'].max()).dt.days >= 90).sum())

print("  ║" + "  KEY METRICS".ljust(W) + "║")
row("Total Revenue", f"₹{total:,.0f}")
row("MoM Growth", f"{mom:+.1f}%")
row("Total Orders (Completed)", f"{len(completed):,}")
row("Average Order Value", f"₹{aov:,.0f}")
row("Cancellation Rate", f"{cancel_rate:.1f}%")
row("At-Risk Customers (90d+)", str(churn))

print("  ╠" + "═"*W + "╣")
print("  ║" + "  TOP PERFORMERS".ljust(W) + "║")
row("Top Region", completed.groupby('region')['revenue'].sum().idxmax())
row("Top Category", completed.groupby('product_category')['revenue'].sum().idxmax())
row("Top Sales Rep", completed.groupby('sales_rep')['revenue'].sum().idxmax())

print("  ╠" + "═"*W + "╣")
print("  ║" + "  REGIONAL REVENUE SPLIT".ljust(W) + "║")
for reg, rev in completed.groupby('region')['revenue'].sum().sort_values(ascending=False).items():
    row(reg, f"₹{rev:,.0f}  ({rev/total*100:.1f}%)")

print("  ╠" + "═"*W + "╣")
status_flag = "⚠ NEEDS ATTENTION" if cancel_rate>12 or churn>5 else "✓ ON TRACK"
print("  ║" + f"  OVERALL STATUS: {status_flag}".ljust(W) + "║")
print("  ╚" + "═"*W + "╝")`,
      hints:["Define helper functions hline() and row() to avoid repeating border code","Calculate ALL metrics before the print section — keep data logic separate","Test each section prints correctly before combining into the full report"],
      validation:{type:"contains", values:["DASHBOARD","Revenue","STATUS"]},
    },
  ],
};
