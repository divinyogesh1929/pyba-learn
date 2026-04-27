window.LESSONS = window.LESSONS || {};
window.LESSONS[9] = {
  id: 9, title: "Seaborn & Heatmaps", subtitle: "Advanced visuals for deeper insights",
  phase: 3, phaseLabel: "Visualization", phaseColor: "#F59E0B", duration: "75 min", icon: "🗺️",
  businessFramework: {
    problem: "Your manager asks: 'Which product-region combinations are underperforming? Are discounts correlated with higher revenue? Where is our biggest opportunity?' These questions need visuals that show patterns across two or more dimensions simultaneously — that's where Seaborn heatmaps and correlation charts shine.",
    kpi: "Revenue density by segment matrix, Discount-to-revenue correlation, Performance distribution by rep",
    decision: "Which combinations to invest in, whether discounts actually drive volume, which reps have inconsistent performance",
  },
  conceptSections: [
    {
      title: "When Matplotlib isn't enough",
      content: `Matplotlib draws charts. Seaborn draws <em>statistical visuals</em>. The difference: Seaborn understands your data structure. Pass it a DataFrame and it handles grouping, color scaling, and annotations automatically. For BAs, the two most useful Seaborn charts are heatmaps (two-dimensional comparison) and box plots (distribution and outlier detection).`,
      analogy: "💡 Use case guide: Heatmap = which cell in a grid is hot/cold? | Box plot = where are the outliers? | Countplot = how many in each category? | Pairplot = do any two columns correlate? | Violinplot = how is data distributed?",
    },
    {
      title: "Key Seaborn charts for BAs",
      content: "Focus on these four. They cover matrix analysis, distribution, frequency, and correlation — the four most common visual analysis requests.",
      table: [
        ["Chart", "Seaborn Code", "Business Question It Answers"],
        ["Heatmap", "sns.heatmap(pivot_table)", "Which region×category cell has lowest revenue?"],
        ["Box plot", "sns.boxplot(x='rep', y='revenue')", "Which sales rep has the most inconsistent deals?"],
        ["Countplot", "sns.countplot(x='region')", "Which region has the most orders?"],
        ["Correlation", "sns.heatmap(df.corr())", "Does discount_pct correlate with units_sold?"],
      ],
    },
  ],
  codeExample: {
    title: "Revenue heatmap: Region × Category",
    code: `import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# ── Build pivot table (the data behind a heatmap)
pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
pivot['TOTAL'] = pivot.sum(axis=1)

# ── Text heatmap (works in this app)
print("REVENUE HEATMAP — Region × Category")
print("(Higher = hotter cell)")
print()
cats = [c for c in pivot.columns if c != 'TOTAL']
header = f"  {'Region':<8}" + "".join(f"{c[:10]:>14}" for c in cats) + f"{'TOTAL':>14}"
print(header)
print("-"*len(header))

max_val = pivot[cats].max().max()
for region, row in pivot.iterrows():
    line = f"  {region:<8}"
    for cat in cats:
        val = row[cat]
        heat = '●●●' if val > max_val*0.66 else ('●●' if val > max_val*0.33 else '●')
        line += f"  {heat} ₹{val/1000:.0f}K"
    line += f"  ₹{row['TOTAL']/1000:.0f}K"
    print(line)

print()
print("Seaborn heatmap (Jupyter):")
print("""
  import seaborn as sns, matplotlib.pyplot as plt
  fig, ax = plt.subplots(figsize=(9,5))
  sns.heatmap(pivot[cats]/1000, annot=True, fmt='.0f', cmap='YlOrRd',
              linewidths=0.5, ax=ax, cbar_kws={'label':'Revenue (₹K)'})
  ax.set_title('Revenue Heatmap — Region × Category')
  plt.tight_layout(); plt.show()
""")`,
  },
  exercises: [
    {
      id:"d9_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Build a correlation matrix",
      businessContext:"The analytics team wants to know if there's a relationship between discount percentage, units sold, and revenue — do bigger discounts actually drive more volume?",
      problem:`1. Select numeric columns: units_sold, unit_price, discount_pct, revenue<br>2. Calculate the correlation matrix using .corr()<br>3. Display it as a formatted table<br>4. Identify the strongest positive and negative correlation pairs`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

numeric_cols = ['units_sold','unit_price','discount_pct','revenue']
corr = df_clean[numeric_cols].corr().round(2)
print("Correlation Matrix:")
print(corr)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

cols = ['units_sold','unit_price','discount_pct','revenue']
corr = df_clean[cols].corr().round(2)

print("CORRELATION MATRIX")
print("(1.0=perfect positive, -1.0=perfect negative, 0=no relation)")
print("="*55)
print(f"  {'':>14}" + "".join(f"{c[:10]:>12}" for c in cols))
for row_name, row in corr.iterrows():
    line = f"  {row_name:<14}"
    for col in cols:
        val = row[col]
        marker = '▲' if val > 0.5 and col != row_name else ('▼' if val < -0.3 else ' ')
        line += f"  {val:>+6.2f} {marker}  "
    print(line)

import numpy as np
upper = corr.where(np.triu(np.ones(corr.shape), k=1).astype(bool))
stack = upper.stack()
strongest_pos = stack.idxmax()
strongest_neg = stack.idxmin()

print(f"\\nStrongest positive: {strongest_pos[0]} ↔ {strongest_pos[1]} ({stack.max():+.2f})")
print(f"Strongest negative: {strongest_neg[0]} ↔ {strongest_neg[1]} ({stack.min():+.2f})")
print("\\nBusiness insight: Does discount_pct correlate with units_sold?")
disc_units = corr.loc['discount_pct','units_sold']
print(f"  discount_pct vs units_sold: {disc_units:+.2f}")
print(f"  → {'Discounts DO drive volume' if disc_units > 0.2 else 'Discounts show weak/no effect on volume'}")`,
      hints:["df[cols].corr() computes pairwise correlations","np.triu with k=1 masks the lower triangle so you don't double-count pairs","stack.idxmax() returns the (col1, col2) pair with highest correlation"],
      validation:{type:"contains", values:["Correlation","discount","units_sold"]},
    },
    {
      id:"d9_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Revenue heatmap: rep × category",
      businessContext:"Sales leadership wants to see if each rep is strong across all categories or just one. A rep who only sells one product line is a retention risk — if that line is cut, they become ineffective.",
      problem:`Build a pivot heatmap showing revenue for each Sales Rep × Product Category combination.<br>Flag reps with zero revenue in any category.<br>Identify the most 'balanced' rep (highest minimum across categories).`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

pivot = df_clean.groupby(['sales_rep','product_category'])['revenue'].sum().unstack(fill_value=0)
print("Revenue: Rep × Category")
print(pivot.applymap(lambda x: f"₹{x/1000:.0f}K"))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

pivot = df_clean.groupby(['sales_rep','product_category'])['revenue'].sum().unstack(fill_value=0)
cats = pivot.columns.tolist()

print("REVENUE HEATMAP — Sales Rep × Product Category")
print("="*60)
header = f"  {'Rep':<16}" + "".join(f"{c[:12]:>14}" for c in cats) + f"  {'ZERO CATS':>10}"
print(header)
print("-"*60)

max_val = pivot.max().max()
for rep, row in pivot.iterrows():
    line = f"  {rep:<16}"
    zeros = 0
    for cat in cats:
        val = row[cat]
        if val == 0: zeros += 1
        heat = '🔥' if val > max_val*0.6 else ('●' if val > max_val*0.2 else '·')
        line += f"  {heat}₹{val/1000:>5.0f}K  "
    line += f"  {zeros} zero(s)"
    print(line)

pivot['min_cat'] = pivot[cats].min(axis=1)
most_balanced = pivot['min_cat'].idxmax()
print(f"\\n★ Most balanced rep: {most_balanced}")
print(f"  (highest minimum revenue across all categories)")
print("""
Seaborn (Jupyter):
  fig, ax = plt.subplots(figsize=(9,6))
  sns.heatmap(pivot[cats]/1000, annot=True, fmt='.0f', cmap='Blues',
              linewidths=0.5, ax=ax)
  ax.set_title('Revenue: Rep × Category (₹K)')
  plt.tight_layout(); plt.show()
""")`,
      hints:["groupby(['sales_rep','product_category']).sum().unstack() builds the matrix","pivot[cats].min(axis=1) gets minimum across columns for each row","idxmax() on the min column finds the most balanced rep"],
      validation:{type:"contains", values:["Rep","Category","balanced"]},
    },
    {
      id:"d9_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Box plot: revenue distribution per sales rep",
      businessContext:"A consistent rep closes deals of similar size. A rep with huge variance might be getting lucky with one big deal but losing many small ones — that's a coaching opportunity.",
      problem:`Calculate revenue distribution statistics per sales rep:<br>Min, Q1, Median, Q3, Max, and IQR (Q3-Q1).<br>Flag reps with high variance (IQR > ₹50,000).<br>This is the data behind a box plot.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rep_stats = df_clean.groupby('sales_rep')['revenue'].describe()
rep_stats['IQR'] = rep_stats['75%'] - rep_stats['25%']
print(rep_stats[['min','25%','50%','75%','max','IQR']].round(0))`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

rep_stats = df_clean.groupby('sales_rep')['revenue'].describe()
rep_stats['IQR'] = rep_stats['75%'] - rep_stats['25%']
rep_stats = rep_stats.sort_values('IQR', ascending=False)

print("DEAL SIZE DISTRIBUTION BY SALES REP")
print("(IQR = spread between typical deals — lower = more consistent)")
print("="*70)
print(f"  {'Rep':<16} {'Min':>9} {'Median':>11} {'Max':>11} {'IQR':>11}  {'Flag'}")
print("-"*70)
for rep, row in rep_stats.iterrows():
    flag = '⚠ HIGH VARIANCE' if row['IQR'] > 50000 else '✓ Consistent'
    print(f"  {rep:<16} ₹{row['min']:>7,.0f} ₹{row['50%']:>9,.0f} ₹{row['max']:>9,.0f} ₹{row['IQR']:>9,.0f}  {flag}")

print()
most_consistent = rep_stats['IQR'].idxmin()
most_variable = rep_stats['IQR'].idxmax()
print(f"Most consistent: {most_consistent} (IQR ₹{rep_stats.loc[most_consistent,'IQR']:,.0f})")
print(f"Most variable:   {most_variable} (IQR ₹{rep_stats.loc[most_variable,'IQR']:,.0f})")
print("""
Seaborn (Jupyter):
  fig, ax = plt.subplots(figsize=(10,5))
  sns.boxplot(data=df_clean, x='sales_rep', y='revenue', palette='Set2', ax=ax)
  ax.set_title('Revenue Distribution per Sales Rep')
  ax.set_ylabel('Revenue (₹)'); ax.set_xlabel('')
  plt.xticks(rotation=15); plt.tight_layout(); plt.show()
""")`,
      hints:["describe() gives count, mean, std, min, 25%, 50%, 75%, max all at once","IQR = 75th percentile minus 25th percentile","sort_values('IQR', ascending=False) puts most variable rep first"],
      validation:{type:"contains", values:["IQR","Median","Rep"]},
    },
    {
      id:"d9_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Discount vs volume scatter analysis",
      businessContext:"The pricing committee wants evidence: do higher discounts actually result in more units sold? This is a classic correlation question that either justifies or challenges the current discount policy.",
      problem:`1. For each completed order, plot discount_pct vs units_sold<br>2. Calculate correlation between them<br>3. Group into discount bands (0%, 1-10%, 11-20%, 21%+) and show avg units per band<br>4. Write a 3-line business conclusion on whether discounts drive volume`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# Correlation
corr = df_clean['discount_pct'].corr(df_clean['units_sold'])
print(f"Discount vs Units Sold correlation: {corr:.3f}")

# Discount bands
df_clean['disc_band'] = pd.cut(df_clean['discount_pct'],
    bins=[-0.01, 0.001, 0.10, 0.20, 1.0],
    labels=['0%','1-10%','11-20%','21%+'])

band_avg = df_clean.groupby('disc_band')['units_sold'].mean().round(1)
print("\\nAvg Units Sold by Discount Band:")
print(band_avg)`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

corr = df_clean['discount_pct'].corr(df_clean['units_sold'])
df_clean['disc_band'] = pd.cut(df_clean['discount_pct'],
    bins=[-0.01,0.001,0.10,0.20,1.0], labels=['0%','1-10%','11-20%','21%+'])

band_stats = df_clean.groupby('disc_band').agg(
    Avg_Units=('units_sold','mean'),
    Avg_Revenue=('revenue','mean'),
    Order_Count=('order_id','count')
).round(1)

print("DISCOUNT VS VOLUME ANALYSIS")
print(f"Overall correlation: {corr:+.3f}")
print("="*50)
print(f"  {'Band':<10} {'Avg Units':>10} {'Avg Rev':>13} {'Orders':>8}")
print("-"*50)
for band, row in band_stats.iterrows():
    print(f"  {str(band):<10} {row['Avg_Units']:>10.1f} ₹{row['Avg_Revenue']:>11,.0f} {int(row['Order_Count']):>8}")

print()
print("BUSINESS CONCLUSION:")
if corr > 0.3:
    print("  ✓ Strong positive correlation — discounts do drive volume.")
    print("  Recommendation: Targeted discounting justified for volume-sensitive products.")
elif corr > 0.1:
    print("  ~ Weak positive correlation — discounts have marginal volume impact.")
    print("  Recommendation: Review discount policy; benefit may not justify margin loss.")
else:
    print("  ✗ No meaningful correlation — discounts are NOT driving more units.")
    print("  Recommendation: Stop blanket discounting; protect margin instead.")
print(f"  Data: {len(df_clean)} completed orders analysed.")`,
      hints:["df['col1'].corr(df['col2']) computes pairwise correlation","pd.cut() with bins creates discount bands","groupby('disc_band').agg() shows stats per band"],
      validation:{type:"contains", values:["correlation","discount","CONCLUSION"]},
    },
    {
      id:"d9_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Full visual analysis report",
      businessContext:"Build a complete data story using multiple visual outputs: heatmap summary, distribution stats, and correlation findings — the kind of analysis you'd present in a 15-minute business review.",
      problem:`Combine everything from Day 9 into one cohesive analysis output:<br>1. Region × Category revenue heatmap (text)<br>2. Rep consistency ranking (IQR-based)<br>3. Discount effectiveness verdict<br>4. One 'Key Finding' per section<br>End with a 3-point executive summary`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# Section 1: Heatmap
pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
best_cell = pivot.stack().idxmax()
print(f"Section 1 — Best performing cell: {best_cell[0]} × {best_cell[1]}")

# Section 2: Rep consistency
rep_iqr = df_clean.groupby('sales_rep')['revenue'].apply(lambda x: x.quantile(0.75)-x.quantile(0.25))
most_consistent = rep_iqr.idxmin()
print(f"Section 2 — Most consistent rep: {most_consistent}")

# Section 3: Discount correlation
disc_corr = df_clean['discount_pct'].corr(df_clean['units_sold'])
print(f"Section 3 — Discount correlation: {disc_corr:.2f}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)

print("═"*55)
print("  VISUAL ANALYSIS REPORT — BUSINESS REVIEW")
print("═"*55)

# Section 1: Revenue Heatmap
pivot = df_clean.groupby(['region','product_category'])['revenue'].sum().unstack(fill_value=0)
cats = pivot.columns.tolist()
max_val = pivot.max().max()
min_cell = pivot.stack().idxmin()
max_cell = pivot.stack().idxmax()

print("\\n[1] REVENUE HEATMAP — Region × Category")
print(f"  {'Region':<8}" + "".join(f"{c[:11]:>13}" for c in cats))
for region, row in pivot.iterrows():
    line = f"  {region:<8}"
    for cat in cats:
        heat = '🔥' if row[cat]>max_val*0.6 else ('●' if row[cat]>0 else '·')
        line += f"  {heat} ₹{row[cat]/1000:>4.0f}K  "
    print(line)
print(f"  ★ KEY FINDING: '{max_cell[0]} × {max_cell[1]}' is the top cell")
print(f"  ⚠ GAP: '{min_cell[0]} × {min_cell[1]}' is the weakest — investigate")

# Section 2: Rep Consistency
rep_iqr = df_clean.groupby('sales_rep')['revenue'].apply(lambda x: x.quantile(0.75)-x.quantile(0.25)).sort_values()
print("\\n[2] REP CONSISTENCY (lower IQR = more consistent)")
for rep, iqr in rep_iqr.items():
    bar = '▓'*int(iqr/rep_iqr.max()*20)
    print(f"  {rep:<16} IQR: ₹{iqr:>9,.0f}  {bar}")
print(f"  ★ KEY FINDING: {rep_iqr.idxmin()} most consistent; {rep_iqr.idxmax()} needs coaching")

# Section 3: Discount Effectiveness
disc_corr = df_clean['discount_pct'].corr(df_clean['units_sold'])
print(f"\\n[3] DISCOUNT EFFECTIVENESS — correlation: {disc_corr:+.3f}")
verdict = "discounts drive volume ✓" if disc_corr>0.2 else "discounts do NOT drive volume ✗"
print(f"  ★ KEY FINDING: {verdict}")

# Executive Summary
print("\\n═"*28)
print("  EXECUTIVE SUMMARY (3 points)")
print("═"*55)
print(f"  1. Revenue concentrated: {max_cell[0]} + {max_cell[1]} is the growth engine")
print(f"  2. Rep coaching priority: {rep_iqr.idxmax()} — high deal-size variance")
print(f"  3. Discount policy: {'maintain if targeting volume' if disc_corr>0.2 else 'review — not driving results'}") `,
      hints:["pivot.stack().idxmax() returns (region, category) tuple for the max cell","groupby().apply(lambda x: x.quantile(0.75)-x.quantile(0.25)) calculates IQR per group","Build each section separately then assemble into the report"],
      validation:{type:"contains", values:["HEATMAP","FINDING","SUMMARY"]},
    },
  ],
};
