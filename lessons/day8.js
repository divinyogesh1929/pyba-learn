window.LESSONS = window.LESSONS || {};
window.LESSONS[8] = {
  id: 8, title: "Matplotlib Basics", subtitle: "Build charts that tell a business story",
  phase: 3, phaseLabel: "Visualization", phaseColor: "#F59E0B", duration: "80 min", icon: "📊",
  businessFramework: {
    problem: "A table of numbers tells you what happened. A chart tells you the story. Leadership doesn't read tables — they look at charts and ask 'so what?'. Your job is to build visuals that make the insight obvious in 5 seconds.",
    kpi: "Any KPI becomes more impactful when visualized — revenue trend, category share, rep performance",
    decision: "Chart type choice IS a business decision: bar for comparison, line for trend, pie for share, scatter for correlation",
  },
  conceptSections: [
    {
      title: "Chart types and when to use them",
      content: `Picking the wrong chart is like using a hammer as a screwdriver — it technically works, but the result is ugly and misleading. Match chart type to the question being answered.`,
      analogy: "💡 Business question → Chart type: 'Who is biggest?' = Bar chart | 'How did we grow?' = Line chart | 'What % share?' = Pie/Donut | 'How do two things relate?' = Scatter | 'Where are we losing?' = Waterfall",
    },
    {
      title: "The 4 Matplotlib commands every BA uses",
      content: "You don't need to be an artist. Master these 4 patterns and you can build 90% of business charts.",
      table: [
        ["Chart", "Code", "When to use"],
        ["Bar chart", "plt.bar(x, y) or df.plot.bar()", "Compare categories — region revenue, rep performance"],
        ["Line chart", "plt.plot(x, y) or df.plot.line()", "Show trends over time — monthly revenue, MoM growth"],
        ["Pie chart", "plt.pie(values, labels=...)", "Show composition/share — category % of total"],
        ["Horizontal bar", "plt.barh(y, x)", "Rankings — top 10 customers by revenue"],
      ],
    },
    {
      title: "Note on chart output in this app",
      content: `In this browser environment, matplotlib charts save to files rather than displaying inline. The exercises here show you the <strong>exact code</strong> to use — and include a text-based preview so you can verify your data logic is correct. In Jupyter Notebook or your local Python, the same code will display full charts.`,
      analogy: "💡 Pro tip: Run this exact code in Jupyter or Google Colab to see the actual charts. The business logic and data preparation here are identical.",
    },
  ],
  codeExample: {
    title: "Bar chart: Revenue by region",
    code: `import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# ── Data preparation (identical for any chart)
region_rev = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)

# ── Text preview (works in this app)
print("REVENUE BY REGION — Bar Chart Data")
print("="*45)
max_val = region_rev.max()
for region, rev in region_rev.items():
    bar = '█' * int(rev/max_val * 30)
    print(f"  {region:<6} ₹{rev:>12,.0f}  {bar}")

# ── Full Matplotlib code (paste into Jupyter/Colab for actual chart)
print()
print("--- Matplotlib code (for Jupyter/Colab) ---")
print("""
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(9, 5))
ax.bar(region_rev.index, region_rev.values, color=['#5B8DF6','#10B981','#F59E0B','#EF4444'])
ax.set_title('Revenue by Region — FY 2024', fontsize=14, fontweight='bold')
ax.set_xlabel('Region')
ax.set_ylabel('Revenue (₹)')
ax.yaxis.set_major_formatter(plt.FuncFormatter(lambda x, _: f'₹{x/1e6:.1f}M'))
plt.tight_layout()
plt.savefig('region_revenue.png', dpi=150)
plt.show()
""")`,
  },
  exercises: [
    {
      id:"d8_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Bar chart data: revenue by category",
      businessContext:"The product team wants a bar chart for their slide deck showing which category drives most revenue. Your job is to prepare the data AND write the chart code.",
      problem:`1. Prepare: group completed orders by product_category → sum revenue<br>2. Display a text-based bar chart in the output<br>3. Write the matplotlib bar chart code (as a printed string)<br>4. Identify which category should be highlighted (tallest bar)`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cat_rev = df_clean.groupby('product_category')['revenue'].sum().sort_values(ascending=False)

print("CATEGORY REVENUE — Bar Chart")
max_val = cat_rev.max()
for cat, rev in cat_rev.items():
    bar = '█' * int(rev/max_val * 25)
    print(f"  {cat:<15} ₹{rev:>12,.0f}  {bar}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cat_rev = df_clean.groupby('product_category')['revenue'].sum().sort_values(ascending=False)
total = cat_rev.sum()

print("CATEGORY REVENUE — Bar Chart Preview")
print("="*55)
max_val = cat_rev.max()
colors = ['#5B8DF6','#10B981','#F59E0B']
for i, (cat, rev) in enumerate(cat_rev.items()):
    bar = '█' * int(rev/max_val * 28)
    pct = rev/total*100
    print(f"  {cat:<15} ₹{rev:>12,.0f}  {pct:.1f}%  {bar}")

top_cat = cat_rev.idxmax()
print(f"\\n★ Highlight '{top_cat}' bar — it drives {cat_rev.max()/total*100:.0f}% of revenue")

print("""
Matplotlib code (paste in Jupyter):
  fig, ax = plt.subplots(figsize=(8,5))
  ax.bar(cat_rev.index, cat_rev.values, color=['#5B8DF6','#10B981','#F59E0B'])
  ax.set_title('Revenue by Product Category', fontsize=14, fontweight='bold')
  ax.set_ylabel('Revenue (₹)')
  plt.tight_layout(); plt.show()
""")`,
      hints:["groupby then sort_values(ascending=False) before charting","bar = '█' * int(value/max_value * 30) creates a scaled bar","cat_rev.idxmax() gets the category name with highest revenue"],
      validation:{type:"contains", values:["Revenue","Category","₹"]},
    },
    {
      id:"d8_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Line chart data: monthly revenue trend",
      businessContext:"The CFO wants a line chart showing the revenue trend for the full year. She wants to see if the business is growing, flat, or declining — and where the inflection points are.",
      problem:`1. Resample to monthly revenue (completed orders)<br>2. Print a text-based line trend (use ▲▼ based on MoM direction)<br>3. Mark the peak and trough months<br>4. Write the matplotlib line chart code`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

monthly = df_clean.resample('M', on='order_date')['revenue'].sum()
monthly_df = monthly.reset_index()
monthly_df.columns = ['Month','Revenue']
monthly_df['MoM'] = monthly_df['Revenue'].pct_change()
monthly_df['Trend'] = monthly_df['MoM'].apply(lambda x: '▲' if x > 0 else ('▼' if x < 0 else '—') if not pd.isna(x) else '—')

for _, row in monthly_df.iterrows():
    print(f"  {row['Month'].strftime('%b %Y')}  ₹{row['Revenue']:>10,.0f}  {row['Trend']}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

monthly = df_clean.resample('M', on='order_date')['revenue'].sum().reset_index()
monthly.columns = ['Month','Revenue']
monthly['MoM'] = monthly['Revenue'].pct_change()
monthly['Rolling'] = monthly['Revenue'].rolling(3).mean()

peak_idx = monthly['Revenue'].idxmax()
trough_idx = monthly['Revenue'].idxmin()

print("MONTHLY REVENUE TREND — Line Chart Data")
print("="*55)
max_r = monthly['Revenue'].max()
for _, row in monthly.iterrows():
    trend = '▲' if not pd.isna(row['MoM']) and row['MoM']>0 else ('▼' if not pd.isna(row['MoM']) else '—')
    bar = '─'*int(row['Revenue']/max_r*25)
    label = ' ★ PEAK' if _.item()==peak_idx else (' ▼ LOW' if _.item()==trough_idx else '')
    print(f"  {row['Month'].strftime('%b')}  ₹{row['Revenue']:>10,.0f}  {trend} {bar}{label}")

print(f"\\nPeak:   {monthly.loc[peak_idx,'Month'].strftime('%B')} (₹{monthly.loc[peak_idx,'Revenue']:,.0f})")
print(f"Trough: {monthly.loc[trough_idx,'Month'].strftime('%B')} (₹{monthly.loc[trough_idx,'Revenue']:,.0f})")
print("""
Matplotlib (Jupyter):
  fig, ax = plt.subplots(figsize=(11,5))
  ax.plot(monthly['Month'], monthly['Revenue'], marker='o', color='#5B8DF6', linewidth=2)
  ax.plot(monthly['Month'], monthly['Rolling'], '--', color='#F59E0B', label='3M Avg')
  ax.set_title('Monthly Revenue Trend — FY 2024')
  plt.legend(); plt.tight_layout(); plt.show()
""")`,
      hints:["resample('M', on='order_date')['revenue'].sum() aggregates monthly","rolling(3).mean() adds the smoothed trend line","idxmax()/idxmin() find peak and trough row indices"],
      validation:{type:"contains", values:["Peak","Revenue","Month"]},
    },
    {
      id:"d8_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Pie chart: order status breakdown",
      businessContext:"The operations head wants to see the order status mix — what % are Completed vs Cancelled vs Pending — to assess pipeline health and operational efficiency.",
      problem:`1. Count orders by status<br>2. Calculate % for each status<br>3. Display a text-based pie breakdown<br>4. Flag if Cancellation rate exceeds 15%<br>5. Write the matplotlib pie chart code`,
      starterCode:`status_counts = df['status'].value_counts()
total = len(df)

print("ORDER STATUS BREAKDOWN — Pie Chart Data")
for status, count in status_counts.items():
    pct = count/total*100
    print(f"  {status:<12} {count:>4} orders  ({pct:.1f}%)")`,
      solution:`status_counts = df['status'].value_counts()
total = len(df)
cancel_pct = (df['status']=='Cancelled').sum()/total*100

print("ORDER STATUS BREAKDOWN — Pie Chart Data")
print("="*45)
colors_map = {'Completed':'✅','Cancelled':'❌','Pending':'⏳'}
for status, count in status_counts.items():
    pct = count/total*100
    icon = colors_map.get(status,'●')
    wedge = '█'*int(pct/3)
    print(f"  {icon} {status:<12} {count:>4}  {pct:>5.1f}%  {wedge}")
print(f"\\nTotal orders: {total}")

if cancel_pct > 15:
    print(f"\\n⚠ ALERT: Cancellation rate {cancel_pct:.1f}% exceeds 15% threshold!")
else:
    print(f"\\n✓ Cancellation rate {cancel_pct:.1f}% is within acceptable range")

print("""
Matplotlib (Jupyter):
  colors = ['#10B981','#EF4444','#F59E0B']
  fig, ax = plt.subplots(figsize=(7,7))
  ax.pie(status_counts.values, labels=status_counts.index, autopct='%1.1f%%',
         colors=colors, startangle=90, pctdistance=0.75)
  ax.set_title('Order Status Distribution', fontsize=14, fontweight='bold')
  plt.tight_layout(); plt.show()
""")`,
      hints:["value_counts() gives counts per category","pct = count/total*100 calculates percentage","cancel_pct > 15 is the threshold check"],
      validation:{type:"contains", values:["Completed","Cancelled","%"]},
    },
    {
      id:"d8_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Top 10 customers horizontal bar chart",
      businessContext:"The account management team needs a slide with the top 10 customers by revenue — a horizontal bar chart makes names readable. This is one of the most common executive report charts.",
      problem:`1. Calculate revenue per customer (completed orders)<br>2. Take top 10<br>3. Display as a horizontal text bar chart (highest at top)<br>4. Add rank numbers and % of total revenue<br>5. Write matplotlib barh() code`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cust_rev = df_clean.groupby('customer_name')['revenue'].sum().sort_values(ascending=False).head(10)
total = df_clean['revenue'].sum()

print("TOP 10 CUSTOMERS — Horizontal Bar Chart")
for i, (cust, rev) in enumerate(cust_rev.items(), 1):
    bar = '█' * int(rev/cust_rev.max()*30)
    print(f"  #{i:<2} {cust:<20} ₹{rev:>10,.0f}  {bar}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cust_rev = df_clean.groupby('customer_name')['revenue'].sum().sort_values(ascending=False).head(10)
total = df_clean['revenue'].sum()
top10_total = cust_rev.sum()

print("TOP 10 CUSTOMERS — Horizontal Bar Chart")
print(f"(These customers = {top10_total/total*100:.1f}% of total revenue)")
print("="*58)
for i, (cust, rev) in enumerate(cust_rev.items(), 1):
    pct = rev/total*100
    bar = '█'*int(rev/cust_rev.max()*25)
    print(f"  #{i:<2} {cust:<20} ₹{rev:>10,.0f}  {pct:.1f}%  {bar}")
print("="*58)
print(f"  Subtotal (Top 10):    ₹{top10_total:>10,.0f}")

print("""
Matplotlib barh (Jupyter):
  fig, ax = plt.subplots(figsize=(10,6))
  ax.barh(cust_rev.index[::-1], cust_rev.values[::-1], color='#5B8DF6')
  ax.set_title('Top 10 Customers by Revenue', fontsize=14, fontweight='bold')
  ax.set_xlabel('Revenue (₹)')
  ax.xaxis.set_major_formatter(plt.FuncFormatter(lambda x,_: f'₹{x/1e3:.0f}K'))
  plt.tight_layout(); plt.show()
""")`,
      hints:["sort_values(ascending=False).head(10) gets top 10","cust_rev.max() is the benchmark for bar scaling","[::-1] reverses the list so rank 1 appears at top in barh()"],
      validation:{type:"contains", values:["TOP 10","Revenue","#1"]},
    },
    {
      id:"d8_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Multi-chart dashboard layout",
      businessContext:"The monthly business review deck needs 4 charts on one slide: revenue by region (bar), monthly trend (line), category share (pie), and top reps (horizontal bar). Design the data layer for all 4.",
      problem:`Prepare data for all 4 charts and display a combined text dashboard.<br>Each section should clearly label what chart type it maps to and why that chart was chosen.<br>End with a 'Chart selection rationale' section explaining the business reason for each choice.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# 1. Bar: Region revenue
region_rev = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)

# 2. Line: Monthly trend
monthly = df_clean.resample('M', on='order_date')['revenue'].sum()

# 3. Pie: Category share
cat_rev = df_clean.groupby('product_category')['revenue'].sum()

# 4. Horizontal bar: Top 5 reps
rep_rev = df_clean.groupby('sales_rep')['revenue'].sum().sort_values(ascending=False).head(5)

print("Dashboard data prepared — add your formatted output below")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

region_rev = df_clean.groupby('region')['revenue'].sum().sort_values(ascending=False)
monthly = df_clean.resample('M', on='order_date')['revenue'].sum()
cat_rev = df_clean.groupby('product_category')['revenue'].sum()
rep_rev = df_clean.groupby('sales_rep')['revenue'].sum().sort_values(ascending=False).head(5)
total = df_clean['revenue'].sum()

print("═"*55)
print("  MONTHLY BUSINESS REVIEW — DASHBOARD")
print("═"*55)

print("\\n[BAR CHART] Revenue by Region (Comparison)")
for r, v in region_rev.items():
    print(f"  {r:<6} {'█'*int(v/region_rev.max()*20)}  ₹{v:,.0f}")

print("\\n[LINE CHART] Monthly Revenue Trend (Trend over time)")
prev = None
for month, rev in monthly.items():
    trend = '▲' if prev and rev>prev else ('▼' if prev and rev<prev else '—')
    print(f"  {month.strftime('%b')}  ₹{rev:>9,.0f}  {trend}")
    prev = rev

print("\\n[PIE CHART] Category Share (Part-to-whole composition)")
for cat, rev in cat_rev.sort_values(ascending=False).items():
    print(f"  {cat:<15} {rev/total*100:.1f}%")

print("\\n[HORIZ BAR] Top 5 Sales Reps (Ranking)")
for i,(rep,rev) in enumerate(rep_rev.items(),1):
    print(f"  #{i} {rep:<16} ₹{rev:,.0f}")

print("\\n─ CHART SELECTION RATIONALE ─")
print("  Bar (Region):  Comparing discrete categories → bar is clearest")
print("  Line (Monthly):Showing change over time → line shows direction")
print("  Pie (Category):Showing part-of-whole shares → pie is intuitive")
print("  HBar (Reps):   Ranking with long labels → horizontal keeps names readable")`,
      hints:["Prepare all 4 datasets before printing — keep data prep separate from display","Use consistent formatting so each section looks like a dashboard panel","The chart type rationale is a BA communication skill — not just coding"],
      validation:{type:"contains", values:["BAR","LINE","PIE","CHART"]},
    },
  ],
};
