window.LESSONS = window.LESSONS || {};
window.LESSONS[10] = {
  id: 10, title: "Reporting & Export", subtitle: "Automate the reports that take you 3 hours",
  phase: 3, phaseLabel: "Visualization", phaseColor: "#F59E0B", duration: "80 min", icon: "📋",
  businessFramework: {
    problem: "Every month you spend 3 hours copying numbers into Excel, formatting cells, and building pivot tables by hand. Python can do all of that in 30 seconds — and it will be perfectly consistent every time. This day is about turning analysis into production-ready reports.",
    kpi: "Time-to-report, Report accuracy, Automation coverage",
    decision: "Which recurring reports to automate first (highest time savings), how to structure output for non-technical stakeholders",
  },
  conceptSections: [
    {
      title: "Reporting is where BA value becomes visible",
      content: `Analysis in a notebook that nobody sees is worthless. The final product is always a report, a table, or a file that goes to a decision-maker. Python lets you format, structure, and export data into professional outputs — CSV, Excel, or even formatted console reports that look like printed dashboards.`,
      analogy: "💡 Reporting toolkit: Formatted print = console dashboard | to_csv() = data export | to_excel() with ExcelWriter = multi-sheet report | crosstab() = one-line pivot table | style.background_gradient() = conditional formatting in Python",
    },
    {
      title: "Output formats and when to use each",
      content: "Match your output format to your audience. Technical teams want CSV. Business teams want formatted Excel. Executives want a summary with highlights.",
      table: [
        ["Output Format", "Code", "When to use"],
        ["Console report", "Formatted print statements", "Quick checks, terminal sharing, this app"],
        ["CSV export", "df.to_csv('file.csv', index=False)", "Sharing raw data with other analysts"],
        ["Excel (single sheet)", "df.to_excel('file.xlsx', index=False)", "Business stakeholders who use Excel"],
        ["Excel (multi-sheet)", "pd.ExcelWriter with multiple df.to_excel()", "Full monthly report packages"],
        ["Crosstab", "pd.crosstab(df.region, df.category)", "Fast one-line pivot for any two columns"],
      ],
    },
  ],
  codeExample: {
    title: "Build a formatted monthly KPI report",
    code: `import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# ── Crosstab: one-liner pivot table
ct = pd.crosstab(df_clean['region'], df_clean['product_category'],
                 values=df_clean['revenue'], aggfunc='sum').fillna(0)

print("CROSSTAB — Revenue by Region × Category (₹)")
print("="*55)
print(ct.applymap(lambda x: f"₹{x:,.0f}"))

# ── Export to CSV (works anywhere)
summary = df_clean.groupby('region').agg(
    Revenue=('revenue','sum'), Orders=('order_id','count')).round(0)
csv_string = summary.to_csv()
print("\\nCSV output (paste into Excel):")
print(csv_string)`,
  },
  exercises: [
    {
      id:"d10_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Crosstab pivot in one line",
      businessContext:"A stakeholder needs a quick revenue breakdown by region and status — without waiting for you to build a pivot table in Excel. pd.crosstab() gives you this in one line.",
      problem:`Use <code>pd.crosstab()</code> to build a pivot showing:<br>Rows = Region | Columns = Order Status | Values = count of orders<br>Add row and column totals (margins=True).<br>Which region has the most cancellations?`,
      starterCode:`ct = pd.crosstab(
    df['region'], df['status'],
    margins=True, margins_name='TOTAL'
)
print("Orders by Region × Status:")
print(ct)`,
      solution:`ct = pd.crosstab(df['region'], df['status'], margins=True, margins_name='TOTAL')

print("ORDER COUNT — Region × Status")
print("="*55)
print(ct.to_string())

# Find region with most cancellations
if 'Cancelled' in ct.columns:
    excl_total = ct.drop('TOTAL')['Cancelled']
    worst = excl_total.idxmax()
    print(f"\\nHighest cancellations: {worst} ({excl_total.max()} cancelled orders)")

# Cancellation rate per region
if 'Cancelled' in ct.columns and 'TOTAL' in ct.columns:
    print("\\nCancellation rate by region:")
    for region in ct.index:
        if region == 'TOTAL': continue
        total = ct.loc[region,'TOTAL']
        cancelled = ct.loc[region,'Cancelled'] if 'Cancelled' in ct.columns else 0
        rate = cancelled/total*100
        flag = ' ⚠' if rate > 15 else ''
        print(f"  {region:<8} {rate:.1f}%{flag}")`,
      hints:["pd.crosstab(rows, columns, margins=True) adds row/column totals","margins_name='TOTAL' labels the total row/column","ct['Cancelled'].drop('TOTAL').idxmax() finds region with most cancellations"],
      validation:{type:"contains", values:["Cancelled","TOTAL","region"]},
    },
    {
      id:"d10_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Generate a CSV export string",
      businessContext:"An operations analyst doesn't have Python. They need the cleaned monthly summary exported so they can open it in Excel. You need to produce a clean CSV-ready output.",
      problem:`Build a monthly summary table with these columns:<br>Month, Total_Orders, Completed, Cancelled, Revenue, AOV<br>Export it as a CSV string using .to_csv()<br>Print the CSV output cleanly so it can be copied into Excel.`,
      starterCode:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M').astype(str)

monthly = df_clean.groupby('month').agg(
    Total_Orders=('order_id','count'),
    Revenue=('revenue','sum')
).round(0).reset_index()

print(monthly.to_csv(index=False))`,
      solution:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M').astype(str)

completed = df_clean[df_clean['status']=='Completed']
cancelled = df_clean[df_clean['status']=='Cancelled']

monthly_total = df_clean.groupby('month').size().rename('Total_Orders')
monthly_comp = completed.groupby('month').size().rename('Completed')
monthly_canc = cancelled.groupby('month').size().rename('Cancelled')
monthly_rev = completed.groupby('month')['revenue'].sum().rename('Revenue').round(0)
monthly_aov = completed.groupby('month')['revenue'].mean().rename('AOV').round(0)

monthly = pd.concat([monthly_total, monthly_comp, monthly_canc, monthly_rev, monthly_aov], axis=1).fillna(0)
monthly.index.name = 'Month'
monthly = monthly.reset_index()
monthly['Cancel_Rate_%'] = (monthly['Cancelled']/monthly['Total_Orders']*100).round(1)

print("MONTHLY SUMMARY — CSV EXPORT")
print("(Copy everything below the line into Excel)")
print("-"*50)
print(monthly.to_csv(index=False))
print("-"*50)
print(f"Rows: {len(monthly)} months | Ready to paste into Excel")`,
      hints:["to_csv(index=False) removes the row numbers from the output","pd.concat([series1, series2, ...], axis=1) combines multiple Series into a DataFrame","fillna(0) handles months where some statuses had no orders"],
      validation:{type:"contains", values:["Month","Revenue","Orders"]},
    },
    {
      id:"d10_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Formatted console KPI dashboard",
      businessContext:"Your manager needs a daily KPI summary they can read in the terminal or copy-paste into a Slack message. Build a formatted dashboard that looks professional as plain text.",
      problem:`Build a formatted terminal dashboard showing:<br>1. Header with report date and period<br>2. Revenue KPIs (total, MoM change, top region)<br>3. Operational KPIs (orders, cancellation %, at-risk customers)<br>4. A 3-line action items section<br>Use borders and alignment throughout.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

total_rev = df_clean['revenue'].sum()
total_orders = len(df_clean)
top_region = df_clean.groupby('region')['revenue'].sum().idxmax()

print(f"Total Revenue: ₹{total_rev:,.0f}")
print(f"Total Orders: {total_orders}")
print(f"Top Region: {top_region}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

total_rev = df_clean['revenue'].sum()
total_orders = len(df_clean)
cancel_rate = (df['status']=='Cancelled').sum()/len(df)*100
top_region = df_clean.groupby('region')['revenue'].sum().idxmax()
top_cat = df_clean.groupby('product_category')['revenue'].sum().idxmax()

monthly = df_clean.groupby(df_clean['order_date'].dt.to_period('M'))['revenue'].sum()
mom = monthly.pct_change().iloc[-1]*100 if len(monthly)>1 else 0

ref = df_clean['order_date'].max()
last_ord = df_clean.groupby('customer_name')['order_date'].max()
at_risk = (ref - last_ord).dt.days
churn_count = (at_risk >= 90).sum()

W = 52
print("╔" + "═"*(W-2) + "╗")
print("║" + "  MONTHLY KPI DASHBOARD — AUTO-GENERATED REPORT  ".center(W-2) + "║")
print("║" + f"  Period: {df_clean['order_date'].min().strftime('%d %b')} – {df_clean['order_date'].max().strftime('%d %b %Y')}".ljust(W-2) + "║")
print("╠" + "═"*(W-2) + "╣")
print("║  REVENUE METRICS".ljust(W-1) + "║")
print("║" + f"  Total Revenue   : ₹{total_rev:>16,.0f}".ljust(W-1) + "║")
print("║" + f"  MoM Growth      : {mom:>+18.1f}%".ljust(W-1) + "║")
print("║" + f"  Top Region      : {top_region:>20}".ljust(W-1) + "║")
print("║" + f"  Top Category    : {top_cat:>20}".ljust(W-1) + "║")
print("╠" + "═"*(W-2) + "╣")
print("║  OPERATIONAL METRICS".ljust(W-1) + "║")
print("║" + f"  Completed Orders: {total_orders:>20,}".ljust(W-1) + "║")
print("║" + f"  Cancellation %  : {cancel_rate:>19.1f}%".ljust(W-1) + "║")
print("║" + f"  At-Risk Customers: {churn_count:>19}".ljust(W-1) + "║")
print("╠" + "═"*(W-2) + "╣")
print("║  ACTION ITEMS".ljust(W-1) + "║")
if churn_count > 0:
    print("║" + f"  1. Call {churn_count} at-risk customers this week".ljust(W-1) + "║")
if cancel_rate > 10:
    print("║" + f"  2. Investigate {cancel_rate:.0f}% cancellation rate — above threshold".ljust(W-1) + "║")
print("║" + f"  3. Push {top_region} team to maintain lead position".ljust(W-1) + "║")
print("╚" + "═"*(W-2) + "╝")`,
      hints:["Use string .center(), .ljust(), .rjust() for text alignment inside borders","Build borders with '╔', '═', '╗', '║', '╚', '╝' characters","Calculate all metrics before building the output — separate data from display"],
      validation:{type:"contains", values:["DASHBOARD","Revenue","ACTION"]},
    },
    {
      id:"d10_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Automated weekly sales digest",
      businessContext:"Every Monday, the sales director gets a digest: last week's performance vs previous week, top wins, and the pipeline status. Automate it so it runs in seconds instead of 45 minutes of manual work.",
      problem:`Simulate a weekly digest by:<br>1. Splitting data into last 30 days vs previous 30 days<br>2. Comparing: revenue, orders, AOV, cancellation rate<br>3. Showing top 3 orders from the last 30 days<br>4. Printing the digest in a format suitable for a Slack message or email`,
      starterCode:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

max_date = df_clean['order_date'].max()
last30 = df_clean[df_clean['order_date'] >= max_date - pd.Timedelta(days=30)]
prev30 = df_clean[(df_clean['order_date'] >= max_date - pd.Timedelta(days=60)) &
                  (df_clean['order_date'] < max_date - pd.Timedelta(days=30))]

print(f"Last 30 days: {len(last30)} orders")
print(f"Prev 30 days: {len(prev30)} orders")`,
      solution:`df_clean = df.copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

max_date = df_clean['order_date'].max()
last30 = df_clean[df_clean['order_date'] >= max_date - pd.Timedelta(days=30)]
prev30 = df_clean[(df_clean['order_date'] >= max_date - pd.Timedelta(days=60)) &
                  (df_clean['order_date'] < max_date - pd.Timedelta(days=30))]

def period_kpis(d):
    c = d[d['status']=='Completed']
    return {
        'orders': len(c),
        'revenue': c['revenue'].sum(),
        'aov': c['revenue'].mean() if len(c) else 0,
        'cancel_rate': (d['status']=='Cancelled').sum()/len(d)*100 if len(d) else 0
    }

L = period_kpis(last30)
P = period_kpis(prev30)

def delta(curr, prev, pct=False):
    if prev == 0: return "N/A"
    d = (curr-prev)/prev*100
    arrow = '▲' if d>0 else '▼'
    return f"{arrow} {abs(d):.1f}%"

print("━"*50)
print("  📊 SALES DIGEST — LAST 30 DAYS")
print("━"*50)
print(f"  Revenue : ₹{L['revenue']:>12,.0f}  {delta(L['revenue'],P['revenue'])}")
print(f"  Orders  : {L['orders']:>14,}  {delta(L['orders'],P['orders'])}")
print(f"  AOV     : ₹{L['aov']:>12,.0f}  {delta(L['aov'],P['aov'])}")
print(f"  Cancel% : {L['cancel_rate']:>13.1f}%  {delta(P['cancel_rate'],L['cancel_rate'])}")
print()
top3 = last30[last30['status']=='Completed'].nlargest(3,'revenue')
print("  🏆 TOP 3 DEALS THIS PERIOD:")
for i,(_,row) in enumerate(top3.iterrows(),1):
    print(f"  {i}. {row['customer_name']:<20} ₹{row['revenue']:>10,.0f}  ({row['product_name']})")
print("━"*50)
print(f"  Generated from {len(last30)} orders | {max_date.strftime('%d %b %Y')}")`,
      hints:["pd.Timedelta(days=30) lets you subtract 30 days from a date","Build a helper function period_kpis(df) to avoid repeating code","delta() helper formats the change arrow and percentage for each metric"],
      validation:{type:"contains", values:["DIGEST","Revenue","TOP 3"]},
    },
    {
      id:"d10_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Full month-end report package",
      businessContext:"On the last day of each month, you send leadership a complete report package. Automate the entire thing — executive summary, regional breakdown, product performance, and rep scorecard — in one Python run.",
      problem:`Build a complete month-end report with 4 clearly separated sections:<br>1. Executive Summary (revenue, growth, top/bottom performers)<br>2. Regional Breakdown table<br>3. Product Performance table<br>4. Sales Rep Scorecard<br>End with a 'Report generated' line showing record count and timestamp`,
      starterCode:`import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

total_rev = df_clean['revenue'].sum()
total_orders = len(df_clean)

print("MONTH-END REPORT")
print(f"Revenue: ₹{total_rev:,.0f}")
print(f"Orders: {total_orders}")`,
      solution:`import pandas as pd
from datetime import datetime

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

W = 58

def section(title):
    print("\\n╔" + "═"*(W-2) + "╗")
    print("║  " + title.upper().ljust(W-4) + "  ║")
    print("╚" + "═"*(W-2) + "╝")

# ── 1. Executive Summary
section("1. Executive Summary")
total_rev = df_clean['revenue'].sum()
total_orders = len(df_clean)
cancel_rate = (df['status']=='Cancelled').sum()/len(df)*100
top_region = df_clean.groupby('region')['revenue'].sum().idxmax()
bot_region = df_clean.groupby('region')['revenue'].sum().idxmin()
top_rep = df_clean.groupby('sales_rep')['revenue'].sum().idxmax()
print(f"  Total Revenue   : ₹{total_rev:,.0f}")
print(f"  Total Orders    : {total_orders:,}")
print(f"  Cancellation %  : {cancel_rate:.1f}%")
print(f"  Top Region      : {top_region}  |  Needs Attention: {bot_region}")
print(f"  Top Sales Rep   : {top_rep}")

# ── 2. Regional Breakdown
section("2. Regional Breakdown")
reg = df_clean.groupby('region').agg(Orders=('order_id','count'),Revenue=('revenue','sum'),AOV=('revenue','mean')).round(0)
reg['Share_%'] = (reg['Revenue']/total_rev*100).round(1)
reg = reg.sort_values('Revenue', ascending=False)
print(f"  {'Region':<8} {'Orders':>7} {'Revenue':>14} {'AOV':>12} {'Share':>7}")
print("  " + "-"*(W-4))
for r, row in reg.iterrows():
    print(f"  {r:<8} {int(row['Orders']):>7} ₹{row['Revenue']:>12,.0f} ₹{row['AOV']:>10,.0f} {row['Share_%']:>6.1f}%")

# ── 3. Product Performance
section("3. Product Performance")
prod = df_clean.groupby('product_category').agg(Orders=('order_id','count'),Revenue=('revenue','sum')).round(0)
prod['Share_%'] = (prod['Revenue']/total_rev*100).round(1)
prod = prod.sort_values('Revenue', ascending=False)
print(f"  {'Category':<15} {'Orders':>7} {'Revenue':>14} {'Share':>7}")
print("  " + "-"*(W-4))
for p, row in prod.iterrows():
    print(f"  {p:<15} {int(row['Orders']):>7} ₹{row['Revenue']:>12,.0f} {row['Share_%']:>6.1f}%")

# ── 4. Rep Scorecard
section("4. Sales Rep Scorecard")
reps = df_clean.groupby('sales_rep').agg(Orders=('order_id','count'),Revenue=('revenue','sum'),AOV=('revenue','mean')).round(0)
reps['Rank'] = reps['Revenue'].rank(ascending=False).astype(int)
reps = reps.sort_values('Rank')
print(f"  {'Rank':<5} {'Rep':<16} {'Orders':>7} {'Revenue':>14} {'AOV':>12}")
print("  " + "-"*(W-4))
for rep, row in reps.iterrows():
    medal = ['🥇','🥈','🥉'].pop(0) if int(row['Rank'])<=3 else f"#{int(row['Rank'])} "
    print(f"  {medal:<5} {rep:<16} {int(row['Orders']):>7} ₹{row['Revenue']:>12,.0f} ₹{row['AOV']:>10,.0f}")

print(f"\\n  ─ Report generated: {datetime.now().strftime('%d %b %Y %H:%M')} | {len(df_clean)} records ─")`,
      hints:["Build a section() helper to print formatted headers — avoids repeating code","Round all financial numbers before displaying with :,.0f","The rank column: .rank(ascending=False).astype(int) gives 1=highest"],
      validation:{type:"contains", values:["SUMMARY","Regional","Scorecard"]},
    },
  ],
};
