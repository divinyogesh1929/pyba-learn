window.LESSONS = window.LESSONS || {};
window.LESSONS[12] = {
  id: 12, title: "Customer Churn Analysis", subtitle: "Identify at-risk customers before you lose them",
  phase: 4, phaseLabel: "Projects", phaseColor: "#8B5CF6", duration: "120 min", icon: "🎯",
  businessFramework: {
    problem: "Acquiring a new customer costs 5–7× more than retaining an existing one. Your job is to identify which customers are likely to stop buying, WHY they're at risk, and WHAT to do about it — before the revenue disappears from the books.",
    kpi: "Churn rate, Customer Lifetime Value (CLV), Days since last order, Revenue at risk, Retention rate",
    decision: "Which customers get urgent retention calls, which get discount offers, which are already lost — and how much revenue is recoverable",
  },
  conceptSections: [
    {
      title: "Churn analysis is the most common BA project in B2B",
      content: `In B2B (like distribution, MedTech, SaaS), churn means a customer stops ordering. Unlike B2C, B2B churn is often silent — no cancellation email, the orders just stop. The BA's job is to spot this pattern in transaction data before the account manager notices.`,
      analogy: "💡 Churn signals in data: Last order > 90 days ago = at risk | Revenue declining 3 months in a row = early warning | Order frequency dropping = engagement loss | Single product buyer = fragile relationship",
    },
    {
      title: "The RFM framework — industry standard churn analysis",
      content: "RFM is the most widely used customer segmentation model in business analytics. It scores every customer on three dimensions and maps them to action segments.",
      table: [
        ["Dimension", "Meaning", "What it measures"],
        ["R — Recency", "Days since last order", "How recently did they buy? (lower = better)"],
        ["F — Frequency", "Number of orders", "How often do they buy? (higher = better)"],
        ["M — Monetary", "Total revenue", "How much do they spend? (higher = better)"],
        ["RFM Score", "Combine R+F+M into 1-5 scale", "Champions (5-5-5) vs Lost (1-1-1)"],
        ["Segment action", "Champions / Loyal / At Risk / Lost", "Determines outreach strategy"],
      ],
    },
  ],
  codeExample: {
    title: "Basic RFM calculation",
    code: `import pandas as pd
import numpy as np

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

reference_date = df_clean['order_date'].max() + pd.Timedelta(days=1)

# ── Calculate R, F, M per customer
rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date', lambda x: (reference_date - x.max()).days),
    Frequency=('order_id', 'count'),
    Monetary=('revenue', 'sum')
).round(0)

# ── Score each dimension 1–4 (quartile-based)
rfm['R_score'] = pd.qcut(rfm['Recency'], 4, labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score'] + rfm['F_score'] + rfm['M_score']

print("RFM SCORES — Top 10 Customers")
print(rfm.sort_values('RFM_Score', ascending=False).head(10)[
    ['Recency','Frequency','Monetary','R_score','F_score','M_score','RFM_Score']
])`,
  },
  exercises: [
    {
      id:"d12_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Calculate recency for every customer",
      businessContext:"Recency is the single strongest churn predictor. A customer who ordered yesterday is almost certainly staying. A customer who last ordered 6 months ago is probably gone.",
      problem:`Calculate days since last order for every customer (completed orders only).<br>Classify each:<br>• 0–30 days: Active<br>• 31–90 days: Cooling<br>• 91–180 days: At Risk<br>• 180+ days: Likely Churned<br>Print count per segment.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

ref = df_clean['order_date'].max() + pd.Timedelta(days=1)
last_order = df_clean.groupby('customer_name')['order_date'].max()
recency = (ref - last_order).dt.days.rename('days_since_last_order')

recency_df = recency.reset_index()
recency_df['segment'] = recency_df['days_since_last_order'].apply(
    lambda d: 'Active' if d<=30 else ('Cooling' if d<=90 else ('At Risk' if d<=180 else 'Likely Churned')))

print(recency_df['segment'].value_counts())`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

ref = df_clean['order_date'].max() + pd.Timedelta(days=1)
last_order = df_clean.groupby('customer_name')['order_date'].max()
recency = (ref - last_order).dt.days

rec_df = recency.reset_index()
rec_df.columns = ['Customer','Days']
rec_df['Segment'] = rec_df['Days'].apply(
    lambda d: 'Active' if d<=30 else ('Cooling' if d<=90 else ('At Risk' if d<=180 else 'Likely Churned')))
rec_df = rec_df.sort_values('Days')

seg_counts = rec_df['Segment'].value_counts()
total_custs = len(rec_df)

print("RECENCY SEGMENTATION")
print("="*45)
seg_order = ['Active','Cooling','At Risk','Likely Churned']
icons = {'Active':'✅','Cooling':'🔶','At Risk':'🔴','Likely Churned':'💀'}
for seg in seg_order:
    count = seg_counts.get(seg,0)
    pct = count/total_custs*100
    icon = icons[seg]
    print(f"  {icon} {seg:<16} {count:>3} customers  ({pct:.0f}%)")
print(f"\\n  Total: {total_custs} unique customers")
print()
at_risk = rec_df[rec_df['Segment'].isin(['At Risk','Likely Churned'])]
print(f"  Revenue risk: {len(at_risk)} customers need immediate attention")`,
      hints:["(ref - last_order).dt.days gives integer days as a Series","Apply classification: lambda d: 'Active' if d<=30 else ('Cooling' if d<=90 else ...)","value_counts() counts customers per segment"],
      validation:{type:"contains", values:["Active","At Risk","customers"]},
    },
    {
      id:"d12_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Full RFM scoring",
      businessContext:"RFM scoring is the industry standard for customer health analysis. Companies like Salesforce, SAP CRM, and Medallia all use RFM under the hood. Building it from raw transaction data is a core BA skill.",
      problem:`Calculate RFM for every customer:<br>1. R = days since last order (lower = better)<br>2. F = total number of orders<br>3. M = total revenue<br>Score each 1–4 using quartiles (4 = best).<br>Calculate combined RFM_Score = R+F+M<br>Show top 5 and bottom 5 customers.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date', lambda x: (ref - x.max()).days),
    Frequency=('order_id','count'),
    Monetary=('revenue','sum')
).round(0)

rfm['R_score'] = pd.qcut(rfm['Recency'], 4, labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score'] + rfm['F_score'] + rfm['M_score']

print(rfm.sort_values('RFM_Score', ascending=False).head())`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date', lambda x: (ref - x.max()).days),
    Frequency=('order_id','count'),
    Monetary=('revenue','sum')
).round(0)

rfm['R_score'] = pd.qcut(rfm['Recency'], 4, labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'), 4, labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score'] + rfm['F_score'] + rfm['M_score']
rfm = rfm.sort_values('RFM_Score', ascending=False)

print("RFM CUSTOMER SCORING")
print("="*70)
print(f"  {'Customer':<22} {'Recency':>8} {'Freq':>6} {'Monetary':>12} {'R':>3} {'F':>3} {'M':>3} {'Score':>6}")
print("-"*70)

print("  TOP 5 — Champions (protect these accounts):")
for cust, row in rfm.head(5).iterrows():
    print(f"  ⭐ {cust:<20} {int(row['Recency']):>7}d {int(row['Frequency']):>6} ₹{row['Monetary']:>10,.0f} {int(row['R_score']):>3} {int(row['F_score']):>3} {int(row['M_score']):>3} {int(row['RFM_Score']):>6}")

print("\\n  BOTTOM 5 — Needs immediate attention:")
for cust, row in rfm.tail(5).iterrows():
    print(f"  ⚠  {cust:<20} {int(row['Recency']):>7}d {int(row['Frequency']):>6} ₹{row['Monetary']:>10,.0f} {int(row['R_score']):>3} {int(row['F_score']):>3} {int(row['M_score']):>3} {int(row['RFM_Score']):>6}")`,
      hints:["pd.qcut with labels=[4,3,2,1] for Recency (low days=score 4, high days=score 1)","rank(method='first') handles tied values before qcut","RFM_Score = R_score + F_score + M_score — simple sum, scale is 3–12"],
      validation:{type:"contains", values:["RFM","Score","Champion"]},
    },
    {
      id:"d12_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Segment customers by RFM into action groups",
      businessContext:"Scores without labels are useless to a sales team. Map RFM scores to named segments — Champions, Loyal, At Risk, Lost — and assign an action to each. This is what makes analysis actionable.",
      problem:`From the RFM scores, assign each customer to a segment:<br>• Score 10–12: Champion<br>• Score 7–9: Loyal<br>• Score 4–6: At Risk<br>• Score 3: Lost<br>Count and show revenue at risk for At Risk + Lost segments.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date', lambda x:(ref-x.max()).days),
    Frequency=('order_id','count'), Monetary=('revenue','sum')).round(0)
rfm['R_score'] = pd.qcut(rfm['Recency'],4,labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score']+rfm['F_score']+rfm['M_score']

rfm['Segment'] = rfm['RFM_Score'].apply(
    lambda s: 'Champion' if s>=10 else ('Loyal' if s>=7 else ('At Risk' if s>=4 else 'Lost')))

print(rfm['Segment'].value_counts())`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date',lambda x:(ref-x.max()).days),
    Frequency=('order_id','count'),Monetary=('revenue','sum')).round(0)
rfm['R_score'] = pd.qcut(rfm['Recency'],4,labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score']+rfm['F_score']+rfm['M_score']
rfm['Segment'] = rfm['RFM_Score'].apply(
    lambda s: 'Champion' if s>=10 else ('Loyal' if s>=7 else ('At Risk' if s>=4 else 'Lost')))

total_monetary = rfm['Monetary'].sum()
seg_actions = {'Champion':'Reward & upsell','Loyal':'Retain & grow','At Risk':'Win-back campaign','Lost':'Last-chance offer'}
icons = {'Champion':'🏆','Loyal':'✅','At Risk':'🔶','Lost':'💀'}

print("RFM CUSTOMER SEGMENTS")
print("="*60)
for seg in ['Champion','Loyal','At Risk','Lost']:
    subset = rfm[rfm['Segment']==seg]
    rev = subset['Monetary'].sum()
    print(f"  {icons[seg]} {seg:<12} {len(subset):>3} customers  ₹{rev:>10,.0f}  ({rev/total_monetary*100:.1f}%)")
    print(f"     Action: {seg_actions[seg]}")

at_risk_rev = rfm[rfm['Segment'].isin(['At Risk','Lost'])]['Monetary'].sum()
print(f"\\n  ⚠ Revenue at risk: ₹{at_risk_rev:,.0f} ({at_risk_rev/total_monetary*100:.1f}% of total customer value)")`,
      hints:["Segment with lambda: s>=10 → Champion, s>=7 → Loyal, s>=4 → At Risk, else Lost","groupby('Segment').agg() to summarise per segment","Revenue at risk = filter to At Risk + Lost segments, sum Monetary"],
      validation:{type:"contains", values:["Champion","At Risk","Segment"]},
    },
    {
      id:"d12_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Churn root cause investigation",
      businessContext:"Before calling at-risk customers, the account managers need context: WHY did they go quiet? Was it a specific product? A specific rep? Did they have a bad experience? Data-driven root cause analysis answers this.",
      problem:`For the 'At Risk' and 'Lost' customer segments:<br>1. What product categories did they buy most?<br>2. Which sales reps managed these accounts?<br>3. What was their average discount level?<br>4. Did they have cancelled orders? (possible bad experience)<br>Print findings as a structured root cause report.`,
      starterCode:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date',lambda x:(ref-x.max()).days),
    Frequency=('order_id','count'),Monetary=('revenue','sum')).round(0)
rfm['R_score'] = pd.qcut(rfm['Recency'],4,labels=[4,3,2,1]).astype(int)
rfm['F_score'] = pd.qcut(rfm['Frequency'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['M_score'] = pd.qcut(rfm['Monetary'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['RFM_Score'] = rfm['R_score']+rfm['F_score']+rfm['M_score']
rfm['Segment'] = rfm['RFM_Score'].apply(lambda s:'Champion' if s>=10 else('Loyal' if s>=7 else('At Risk' if s>=4 else 'Lost')))

at_risk_names = rfm[rfm['Segment'].isin(['At Risk','Lost'])].index.tolist()
at_risk_orders = df[df['customer_name'].isin(at_risk_names)]
print(f"At-risk customers: {len(at_risk_names)}")
print(f"Their historical orders: {len(at_risk_orders)}")`,
      solution:`df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max() + pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date',lambda x:(ref-x.max()).days),
    Frequency=('order_id','count'),Monetary=('revenue','sum')).round(0)
rfm['R_score']=pd.qcut(rfm['Recency'],4,labels=[4,3,2,1]).astype(int)
rfm['F_score']=pd.qcut(rfm['Frequency'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['M_score']=pd.qcut(rfm['Monetary'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['RFM_Score']=rfm['R_score']+rfm['F_score']+rfm['M_score']
rfm['Segment']=rfm['RFM_Score'].apply(lambda s:'Champion' if s>=10 else('Loyal' if s>=7 else('At Risk' if s>=4 else 'Lost')))

at_risk_names = rfm[rfm['Segment'].isin(['At Risk','Lost'])].index.tolist()
ar = df[df['customer_name'].isin(at_risk_names)].copy()
ar_comp = ar[ar['status']=='Completed']

print("CHURN ROOT CAUSE ANALYSIS")
print(f"At-risk/Lost customers: {len(at_risk_names)}")
print("="*50)

print("\\n[1] Product categories these customers bought:")
if len(ar_comp):
    cat = ar_comp.groupby('product_category')['revenue'].sum().sort_values(ascending=False)
    for c,v in cat.items(): print(f"  {c}: ₹{v:,.0f}")

print("\\n[2] Sales reps managing at-risk accounts:")
if len(ar_comp):
    reps = ar_comp.groupby('sales_rep')['customer_name'].nunique().sort_values(ascending=False)
    for r,c in reps.items(): print(f"  {r}: {c} at-risk accounts")

print("\\n[3] Avg discount for at-risk vs rest:")
avg_ar = ar_comp['discount_pct'].mean()*100 if len(ar_comp) else 0
avg_all = df_clean['discount_pct'].mean()*100
print(f"  At-risk customers: {avg_ar:.1f}% discount")
print(f"  All customers:     {avg_all:.1f}% discount")

print("\\n[4] Cancellation history:")
canc = ar[ar['status']=='Cancelled']
print(f"  At-risk customers with past cancellations: {canc['customer_name'].nunique()}")
print(f"  Total cancelled orders from these accounts: {len(canc)}")
print("\\n  → Bad order experience may be driving churn. Review with ops team.")`,
      hints:["at_risk_names = rfm[rfm['Segment'].isin(['At Risk','Lost'])].index.tolist() gets the customer names","Filter original df by customer name: df[df['customer_name'].isin(at_risk_names)]","Compare discount averages: at-risk customers vs all customers"],
      validation:{type:"contains", values:["ROOT CAUSE","cancell","rep"]},
    },
    {
      id:"d12_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Full churn management report",
      businessContext:"This is the final deliverable of the entire course — a complete, board-ready churn management report that combines RFM scoring, revenue at risk, root cause analysis, and concrete recommended actions. This is the output that justifies a BA's salary.",
      problem:`Build the complete churn management report with 5 sections:<br>1. Portfolio health summary (segment counts + %)<br>2. Revenue at risk by segment<br>3. Top 5 at-risk customers with their profile<br>4. Root cause findings (2–3 bullet points)<br>5. Recommended actions for each segment<br>This single output should be presentable to a VP.`,
      starterCode:`import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

print("Building churn management report...")
print("Add the full report below.")`,
      solution:`import pandas as pd

df_clean = df[df['status']=='Completed'].copy()
df_clean['revenue'] = df_clean['revenue'].fillna(0)
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
ref = df_clean['order_date'].max()+pd.Timedelta(days=1)

rfm = df_clean.groupby('customer_name').agg(
    Recency=('order_date',lambda x:(ref-x.max()).days),
    Frequency=('order_id','count'),Monetary=('revenue','sum')).round(0)
rfm['R_score']=pd.qcut(rfm['Recency'],4,labels=[4,3,2,1]).astype(int)
rfm['F_score']=pd.qcut(rfm['Frequency'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['M_score']=pd.qcut(rfm['Monetary'].rank(method='first'),4,labels=[1,2,3,4]).astype(int)
rfm['RFM_Score']=rfm['R_score']+rfm['F_score']+rfm['M_score']
rfm['Segment']=rfm['RFM_Score'].apply(lambda s:'Champion' if s>=10 else('Loyal' if s>=7 else('At Risk' if s>=4 else 'Lost')))

W=58
total_rev = rfm['Monetary'].sum()
total_custs = len(rfm)
at_risk_rev = rfm[rfm['Segment'].isin(['At Risk','Lost'])]['Monetary'].sum()
recovery_potential = at_risk_rev * 0.4  # assume 40% win-back rate

print("╔"+"═"*W+"╗")
print("║"+"  CUSTOMER CHURN MANAGEMENT REPORT".center(W)+"║")
print("╠"+"═"*W+"╣")

# 1. Portfolio health
print("║  1. PORTFOLIO HEALTH SUMMARY".ljust(W+1)+"║")
icons = {'Champion':'🏆','Loyal':'✅','At Risk':'🔶','Lost':'💀'}
for seg in ['Champion','Loyal','At Risk','Lost']:
    s = rfm[rfm['Segment']==seg]
    print(f"║  {icons[seg]} {seg:<12} {len(s):>3} customers ({len(s)/total_custs*100:.0f}%)  ₹{s['Monetary'].sum():>10,.0f}".ljust(W+1)+"║")
print("╠"+"═"*W+"╣")

# 2. Revenue at risk
print("║  2. REVENUE AT RISK".ljust(W+1)+"║")
print(f"║  At-risk revenue:    ₹{at_risk_rev:>12,.0f}  ({at_risk_rev/total_rev*100:.1f}% of portfolio)".ljust(W+1)+"║")
print(f"║  Recovery potential: ₹{recovery_potential:>12,.0f}  (at 40% win-back rate)".ljust(W+1)+"║")
print("╠"+"═"*W+"╣")

# 3. Top 5 at-risk customers
print("║  3. TOP AT-RISK ACCOUNTS (by value at stake)".ljust(W+1)+"║")
top_at_risk = rfm[rfm['Segment'].isin(['At Risk','Lost'])].nlargest(5,'Monetary')
for cust, row in top_at_risk.iterrows():
    line = f"║  {cust:<22} ₹{row['Monetary']:>8,.0f}  Last order: {int(row['Recency']):>3}d ago"
    print(line.ljust(W+1)+"║")
print("╠"+"═"*W+"╣")

# 4. Root cause
ar_names = rfm[rfm['Segment'].isin(['At Risk','Lost'])].index.tolist()
ar_orders = df[df['customer_name'].isin(ar_names)]
canc_count = (ar_orders['status']=='Cancelled').sum()
print("║  4. ROOT CAUSE FINDINGS".ljust(W+1)+"║")
print(f"║  • {canc_count} cancelled orders found in at-risk accounts' history".ljust(W+1)+"║")
top_rep = ar_orders[ar_orders['status']=='Completed'].groupby('sales_rep')['customer_name'].nunique().idxmax() if len(ar_orders[ar_orders['status']=='Completed']) else 'N/A'
print(f"║  • Rep '{top_rep}' manages most at-risk accounts — review coverage".ljust(W+1)+"║")
print(f"║  • Recommend exit survey for Lost segment customers".ljust(W+1)+"║")
print("╠"+"═"*W+"╣")

# 5. Actions
print("║  5. RECOMMENDED ACTIONS".ljust(W+1)+"║")
print("║  Champions → Offer loyalty rewards, request referrals".ljust(W+1)+"║")
print("║  Loyal     → Cross-sell new product lines, increase AOV".ljust(W+1)+"║")
print("║  At Risk   → Immediate call, personalised discount offer".ljust(W+1)+"║")
print("║  Lost      → Final win-back email, then archive account".ljust(W+1)+"║")
print("╚"+"═"*W+"╝")
print(f"  Report based on {len(df_clean)} completed orders | {total_custs} unique customers")`,
      hints:["Build RFM fully first, then build the report output separately","Use .ljust(W+1)+'║' to right-pad every line to the same width for clean borders","recovery_potential = at_risk_rev * 0.4 — use a business-realistic assumption"],
      validation:{type:"contains", values:["CHURN","Champion","At Risk","ACTION"]},
    },
  ],
};
