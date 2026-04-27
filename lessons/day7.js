window.LESSONS = window.LESSONS || {};
window.LESSONS[7] = {
  id: 7, title: "Time Series Analysis", subtitle: "Spot trends, seasonality, and drops",
  phase: 2, phaseLabel: "Analysis", phaseColor: "#10B981", duration: "75 min", icon: "📅",
  businessFramework: {
    problem: "Sales dropped 20% in August. Was it a trend, a seasonal dip, or a one-time anomaly? Time series analysis lets you answer this with data — not gut feel. Every board deck needs a trend chart backed by solid numbers.",
    kpi: "MoM growth, QoQ comparison, Rolling 3-month average, Seasonality index",
    decision: "Whether to trigger a sales intervention, forecast next quarter, or report that August was an expected seasonal dip",
  },
  conceptSections: [
    {
      title: "Time is just another dimension to group by",
      content: `Once your date column is a proper datetime, Pandas unlocks a whole toolkit: extract month/quarter/year, resample to any frequency, calculate rolling windows, and flag trends. Think of it as a super-powered version of Excel's date grouping.`,
      analogy: "💡 Excel → Python: Group by month = resample('M') or dt.to_period('M') | Rolling average = rolling(3).mean() | Quarter = dt.quarter | Year = dt.year | Day of week = dt.dayofweek",
    },
    {
      title: "Key time series operations for BAs",
      content: "These 5 operations cover every time-based analysis request you'll get from a business stakeholder.",
      table: [
        ["Operation", "Code", "Business Use"],
        ["Extract month/year", "df['date'].dt.month, .dt.year", "Group by calendar period"],
        ["Resample to monthly", "df.resample('M', on='date')['rev'].sum()", "Aggregate to monthly KPIs"],
        ["Rolling average", ".rolling(3).mean()", "Smooth out weekly noise, show trend line"],
        ["Period-over-period", ".pct_change()", "MoM or QoQ growth rate"],
        ["Cumulative sum", ".cumsum()", "Year-to-date (YTD) running total"],
      ],
    },
  ],
  codeExample: {
    title: "Monthly trend analysis with rolling average",
    code: `import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# ── Monthly aggregation
monthly = df_clean.resample('M', on='order_date')['revenue'].sum().reset_index()
monthly.columns = ['Month','Revenue']

# ── Rolling 3-month average (smooths out noise)
monthly['Rolling_3M'] = monthly['Revenue'].rolling(3).mean().round(0)

# ── MoM growth
monthly['MoM_Pct'] = (monthly['Revenue'].pct_change() * 100).round(1)

# ── YTD cumulative
monthly['YTD'] = monthly['Revenue'].cumsum()

print(monthly[['Month','Revenue','Rolling_3M','MoM_Pct','YTD']].to_string(index=False))`,
  },
  exercises: [
    {
      id:"d7_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Extract date components",
      businessContext:"Before any time-based analysis, you need to create calendar columns — month, quarter, year — that let you group and slice the data easily.",
      problem:`From the order_date column, extract:<br>1. Month number (1–12)<br>2. Month name (January, February…)<br>3. Quarter (Q1–Q4)<br>4. Day of week name<br>Show the first 5 rows with these new columns.`,
      starterCode:`df_dates = df.copy()
df_dates['order_date'] = pd.to_datetime(df_dates['order_date'])

df_dates['month_num'] = df_dates['order_date'].dt.month
df_dates['month_name'] = df_dates['order_date'].dt.month_name()
df_dates['quarter'] = df_dates['order_date'].dt.quarter
df_dates['day_of_week'] = df_dates['order_date'].dt.day_name()

print(df_dates[['order_date','month_num','month_name','quarter','day_of_week']].head())`,
      solution:`df_dates = df.copy()
df_dates['order_date'] = pd.to_datetime(df_dates['order_date'])
df_dates['month_num']  = df_dates['order_date'].dt.month
df_dates['month_name'] = df_dates['order_date'].dt.month_name()
df_dates['quarter']    = 'Q' + df_dates['order_date'].dt.quarter.astype(str)
df_dates['day_of_week']= df_dates['order_date'].dt.day_name()
df_dates['week_num']   = df_dates['order_date'].dt.isocalendar().week

print("DATE COMPONENTS EXTRACTED")
print("="*65)
print(df_dates[['order_id','order_date','month_name','quarter','day_of_week']].head(5).to_string(index=False))
print()
print("Orders by Quarter:")
print(df_dates.groupby('quarter').size().to_string())
print()
print("Orders by Day of Week:")
print(df_dates.groupby('day_of_week').size().sort_values(ascending=False).to_string())`,
      hints:["df['date'].dt.month gives month number; .dt.month_name() gives 'January'","Quarter: df['date'].dt.quarter returns 1,2,3,4 — prepend 'Q' with string concat","day_name() gives 'Monday','Tuesday' etc."],
      validation:{type:"contains", values:["quarter","month","Quarter"]},
    },
    {
      id:"d7_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Monthly revenue with rolling average",
      businessContext:"The analytics team wants a trend report that smooths out month-to-month noise using a 3-month rolling average — standard practice in business reporting.",
      problem:`1. Resample orders to monthly revenue (completed only)<br>2. Calculate 3-month rolling average<br>3. Calculate MoM % change<br>4. Identify which 3 months had the highest revenue`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

monthly = df_clean.resample('M', on='order_date')['revenue'].sum().reset_index()
monthly.columns = ['Month','Revenue']
monthly['Rolling_3M_Avg'] = monthly['Revenue'].rolling(3).mean().round(0)
monthly['MoM_Pct'] = (monthly['Revenue'].pct_change() * 100).round(1)

print(monthly.to_string(index=False))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

monthly = df_clean.resample('M', on='order_date')['revenue'].sum().reset_index()
monthly.columns = ['Month','Revenue']
monthly['Rolling_3M'] = monthly['Revenue'].rolling(3).mean().round(0)
monthly['MoM_Pct'] = (monthly['Revenue'].pct_change()*100).round(1)
monthly['Month_Str'] = monthly['Month'].dt.strftime('%b %Y')

print("MONTHLY REVENUE TREND")
print("="*60)
print(f"  {'Month':<10} {'Revenue':>14} {'3M Avg':>12} {'MoM%':>8}")
print("-"*60)
for _, row in monthly.iterrows():
    avg = f"₹{row['Rolling_3M']:>10,.0f}" if not pd.isna(row['Rolling_3M']) else "         —"
    mom = f"{row['MoM_Pct']:>+.1f}%" if not pd.isna(row['MoM_Pct']) else "  —"
    print(f"  {row['Month_Str']:<10} ₹{row['Revenue']:>12,.0f} {avg} {mom:>8}")

top3 = monthly.nlargest(3,'Revenue')[['Month_Str','Revenue']]
print()
print("Top 3 Months:")
for _, row in top3.iterrows():
    print(f"  ★ {row['Month_Str']}: ₹{row['Revenue']:,.0f}")`,
      hints:["resample('M', on='order_date')['revenue'].sum() — aggregate to monthly","rolling(3).mean() — first 2 values will be NaN (need 3 months to average)","nlargest(3,'Revenue') picks top 3 rows"],
      validation:{type:"contains", values:["Month","Rolling","Revenue"]},
    },
    {
      id:"d7_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Quarterly comparison YoY",
      businessContext:"The board wants to compare Q1 2024 vs Q2 2024 vs Q3 2024 performance. Quarterly comparison is one of the most common business reporting patterns.",
      problem:`1. Extract quarter from order_date<br>2. Group by quarter → total revenue, order count, AOV<br>3. Calculate QoQ revenue growth %<br>4. Show YTD cumulative revenue by quarter end`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['quarter'] = df_clean['order_date'].dt.to_period('Q')

quarterly = df_clean.groupby('quarter').agg(
    Revenue=('revenue','sum'),
    Orders=('order_id','count'),
    AOV=('revenue','mean')
).round(0)
quarterly['QoQ_Pct'] = (quarterly['Revenue'].pct_change()*100).round(1)
quarterly['YTD'] = quarterly['Revenue'].cumsum()
print(quarterly)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['quarter'] = df_clean['order_date'].dt.to_period('Q')

q = df_clean.groupby('quarter').agg(
    Revenue=('revenue','sum'), Orders=('order_id','count'), AOV=('revenue','mean')).round(0)
q['QoQ_Pct'] = (q['Revenue'].pct_change()*100).round(1)
q['YTD_Revenue'] = q['Revenue'].cumsum()

print("QUARTERLY PERFORMANCE REPORT — FY 2024")
print("="*65)
print(f"  {'Quarter':<10} {'Revenue':>14} {'Orders':>8} {'AOV':>12} {'QoQ%':>8} {'YTD':>14}")
print("-"*65)
for period, row in q.iterrows():
    qoq = f"{row['QoQ_Pct']:>+.1f}%" if not pd.isna(row['QoQ_Pct']) else "  —"
    print(f"  {str(period):<10} ₹{row['Revenue']:>12,.0f} {int(row['Orders']):>8} ₹{row['AOV']:>10,.0f} {qoq:>8} ₹{row['YTD_Revenue']:>12,.0f}")
print()
best_q = q['Revenue'].idxmax()
print(f"  Best quarter: {best_q} (₹{q.loc[best_q,'Revenue']:,.0f})")`,
      hints:["dt.to_period('Q') creates periods like '2024Q1','2024Q2'","cumsum() on the Revenue column gives running YTD total","pct_change() compares each quarter to the previous one"],
      validation:{type:"contains", values:["Quarter","Revenue","YTD"]},
    },
    {
      id:"d7_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Seasonality analysis — which months peak?",
      businessContext:"Operations needs to plan inventory and staffing. They want to know if there's a recurring seasonal pattern — do orders spike in Q4? Is there a mid-year slump? Data should drive resource planning.",
      problem:`1. Group orders by month number (1–12) across the full year<br>2. Calculate average revenue per month number<br>3. Flag months above the annual average as 'Peak Season'<br>4. Flag months below 80% of average as 'Off Season'<br>5. Print a seasonality calendar`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month_num'] = df_clean['order_date'].dt.month
df_clean['month_name'] = df_clean['order_date'].dt.month_name()

monthly_avg = df_clean.groupby(['month_num','month_name'])['revenue'].sum().reset_index()
monthly_avg = monthly_avg.sort_values('month_num')
overall_avg = monthly_avg['revenue'].mean()

monthly_avg['vs_avg_pct'] = ((monthly_avg['revenue'] - overall_avg) / overall_avg * 100).round(1)
monthly_avg['season'] = monthly_avg['revenue'].apply(
    lambda x: 'Peak' if x > overall_avg else ('Off Season' if x < overall_avg*0.8 else 'Normal'))

print(monthly_avg[['month_name','revenue','vs_avg_pct','season']].to_string(index=False))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month_num'] = df_clean['order_date'].dt.month
df_clean['month_name'] = df_clean['order_date'].dt.month_name()

m = df_clean.groupby(['month_num','month_name'])['revenue'].sum().reset_index().sort_values('month_num')
avg = m['revenue'].mean()
m['vs_avg'] = ((m['revenue'] - avg) / avg * 100).round(1)
m['season'] = m['revenue'].apply(lambda x: 'PEAK' if x > avg else ('OFF' if x < avg*0.8 else 'Normal'))

print("SEASONALITY CALENDAR — Annual Revenue Pattern")
print(f"Annual Monthly Average: ₹{avg:,.0f}")
print("="*55)
for _, row in m.iterrows():
    bar_len = max(0, int(row['revenue']/avg*15))
    bar = '█'*bar_len
    flag = ' ★' if row['season']=='PEAK' else (' ▼' if row['season']=='OFF' else '')
    print(f"  {row['month_name'][:3]:<4} ₹{row['revenue']:>10,.0f}  {row['vs_avg']:>+6.1f}%  {bar}{flag}")
print()
peak_months = m[m['season']=='PEAK']['month_name'].tolist()
off_months = m[m['season']=='OFF']['month_name'].tolist()
print(f"Peak months:      {', '.join(peak_months) if peak_months else 'None'}")
print(f"Off-season months:{', '.join(off_months) if off_months else 'None'}")
print("→ Use this to plan inventory, staffing, and marketing campaigns")`,
      hints:["Group by month_num to get same-month aggregation across all years","overall_avg = monthly_avg['revenue'].mean() is the benchmark","vs_avg_pct = (actual - avg) / avg * 100 — shows % above/below average"],
      validation:{type:"contains", values:["Season","Average","month"]},
    },
    {
      id:"d7_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Revenue drop investigation",
      businessContext:"The VP calls you: 'Our revenue dropped significantly in one month — I need to know WHY before the investor call in 2 hours.' This is a real BA emergency drill — diagnose the drop by category, region, and rep.",
      problem:`1. Find the month with the largest MoM revenue drop<br>2. For that month vs previous month, compare revenue by: region, product_category, sales_rep<br>3. Identify which specific segment drove most of the drop<br>4. Print a root cause summary`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly_rev = df_clean.groupby('month')['revenue'].sum()
monthly_change = monthly_rev.pct_change()
worst_month = monthly_change.idxmin()
prev_month = worst_month - 1

print(f"Worst drop month: {worst_month}")
print(f"Previous month: {prev_month}")
print(f"MoM drop: {monthly_change[worst_month]*100:.1f}%")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
df_clean['month'] = df_clean['order_date'].dt.to_period('M')

monthly_rev = df_clean.groupby('month')['revenue'].sum()
monthly_change = monthly_rev.pct_change()
worst_month = monthly_change.idxmin()
prev_month = worst_month - 1

drop_pct = monthly_change[worst_month]*100
rev_worst = monthly_rev[worst_month]
rev_prev = monthly_rev[prev_month]

print(f"REVENUE DROP INVESTIGATION")
print(f"Comparing: {prev_month} → {worst_month}")
print(f"Drop: ₹{rev_prev:,.0f} → ₹{rev_worst:,.0f} ({drop_pct:+.1f}%)")
print()

worst_data = df_clean[df_clean['month']==worst_month]
prev_data  = df_clean[df_clean['month']==prev_month]

for dim in ['region','product_category','sales_rep']:
    w = worst_data.groupby(dim)['revenue'].sum()
    p = prev_data.groupby(dim)['revenue'].sum()
    comp = pd.DataFrame({'Prev':p,'Worst':w}).fillna(0)
    comp['Drop'] = comp['Worst'] - comp['Prev']
    worst_seg = comp['Drop'].idxmin()
    print(f"  {dim.upper()} — Biggest drop: {worst_seg} (₹{comp.loc[worst_seg,'Drop']:,.0f})")

print()
print("→ ROOT CAUSE SUMMARY: Focus investigation on the segment(s) above.")
print("  Check: any lost contracts, rep absence, product availability issues?")`,
      hints:["pct_change().idxmin() finds the period with worst % drop","worst_month - 1 gets the previous period (works with Period objects)","Compare groupby for each dimension between the two months"],
      validation:{type:"contains", values:["DROP","month","region"]},
    },
  ],
};
