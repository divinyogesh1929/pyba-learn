window.LESSONS = window.LESSONS || {};
window.LESSONS[6] = {
  id: 6, title: "Merging & Joining", subtitle: "Combine datasets like SQL JOINs",
  phase: 2, phaseLabel: "Analysis", phaseColor: "#10B981", duration: "70 min", icon: "🔗",
  businessFramework: {
    problem: "Your sales data lives in one table, customer master data in another, and product prices in a third. Real business analysis always requires combining multiple data sources — this is where most junior BAs get stuck.",
    kpi: "Customer Lifetime Value, Product profitability with cost data, Rep-to-territory mapping accuracy",
    decision: "Data completeness before merging, handling orphan records, enriching transaction data with master data",
  },
  conceptSections: [
    {
      title: "merge() = SQL JOIN in Python",
      content: `Almost every real-world analysis requires combining two datasets. Customer IDs in transactions need to match customer names in the master. Order data needs product cost to calculate profit. <code>merge()</code> is how you do it.`,
      analogy: "💡 SQL → Python: INNER JOIN = merge(how='inner') | LEFT JOIN = merge(how='left') | RIGHT JOIN = merge(how='right') | FULL OUTER = merge(how='outer')",
    },
    {
      title: "Which JOIN type to use and when",
      content: "The wrong join silently drops or duplicates rows. Choosing correctly is a BA judgment call.",
      table: [
        ["Join Type", "how=", "Keeps", "Use when"],
        ["Inner Join", "'inner'", "Only matching rows from both tables", "You only want records that exist in both datasets"],
        ["Left Join", "'left'", "All rows from left + matched right", "Keep all transactions, add info where available"],
        ["Right Join", "'right'", "All rows from right + matched left", "Keep all master records, show which have transactions"],
        ["Outer Join", "'outer'", "All rows from both tables", "Find unmatched records (orphans) in either direction"],
      ],
    },
  ],
  codeExample: {
    title: "Enrich sales data with customer tier and product cost",
    code: `import pandas as pd

# ── Simulate a customer master table
customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'account_manager': ['Arun K']*9 + ['Deepa R']*9 + ['Suresh M']*9,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru',
             'Pune','Kolkata','Ahmedabad','Jaipur','Surat',
             'Lucknow','Kochi','Nagpur','Indore','Bhopal',
             'Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik',
             'Faridabad','Meerut','Rajkot','Varanasi','Srinagar',
             'Aurangabad','Amritsar']
})

# ── Left join: add tier info to every transaction
df_enriched = df.merge(customer_master, on='customer_id', how='left')

print(f"Original rows: {len(df)} | After merge: {len(df_enriched)}")
print(f"Matched: {df_enriched['tier'].notna().sum()} | Unmatched: {df_enriched['tier'].isna().sum()}")

# ── Revenue by customer tier
completed = df_enriched[df_enriched['status']=='Completed']
print("\\nRevenue by Customer Tier:")
print(completed.groupby('tier')['revenue'].sum().apply(lambda x: f"₹{x:,.0f}"))`,
  },
  exercises: [
    {
      id:"d6_e1", difficulty:"Easy", difficultyColor:"#10B981",
      title:"Build and join a customer master",
      businessContext:"The CRM team maintains a customer master with tier and city. You need to enrich the sales data with this context before any segmentation analysis.",
      problem:`Create the customer master DataFrame shown in the example.<br>Perform a LEFT JOIN to add tier and city to the sales data.<br>Print: total rows before and after, and how many rows have a matched tier.`,
      starterCode:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru',
             'Pune','Kolkata','Ahmedabad','Jaipur','Surat',
             'Lucknow','Kochi','Nagpur','Indore','Bhopal',
             'Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik',
             'Faridabad','Meerut','Rajkot','Varanasi','Srinagar',
             'Aurangabad','Amritsar']
})

enriched = df.merge(customer_master, on='customer_id', how='left')
print(f"Rows before: {len(df)} | Rows after: {len(enriched)}")
print(f"Tier matched: {enriched['tier'].notna().sum()}")`,
      solution:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru',
             'Pune','Kolkata','Ahmedabad','Jaipur','Surat',
             'Lucknow','Kochi','Nagpur','Indore','Bhopal',
             'Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik',
             'Faridabad','Meerut','Rajkot','Varanasi','Srinagar',
             'Aurangabad','Amritsar']
})

enriched = df.merge(customer_master, on='customer_id', how='left')
matched = enriched['tier'].notna().sum()
unmatched = enriched['tier'].isna().sum()

print("=" * 40)
print("  MERGE QUALITY CHECK")
print("=" * 40)
print(f"  Rows before merge: {len(df)}")
print(f"  Rows after merge:  {len(enriched)}")
print(f"  Matched records:   {matched}")
print(f"  Unmatched (NaN):   {unmatched}")
print(f"  Match rate:        {matched/len(enriched)*100:.1f}%")
print()
print("  Tier distribution:")
print(enriched['tier'].value_counts().to_string())`,
      hints:["df.merge(other_df, on='customer_id', how='left')","After merge, check enriched['tier'].notna().sum() for matches","Left join keeps ALL rows from df even if no match in customer_master"],
      validation:{type:"contains", values:["Rows","Matched","Gold"]},
    },
    {
      id:"d6_e2", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Revenue by customer tier",
      businessContext:"Gold tier customers should drive premium revenue. Verify this assumption — and if Bronze tier customers show high revenue, that's a data quality issue worth flagging.",
      problem:`After enriching with the customer master (from E1):<br>1. Filter to completed orders<br>2. Group by customer tier → total revenue and order count<br>3. Calculate revenue per order per tier<br>4. Flag if Bronze revenue/order exceeds Gold (data anomaly)`,
      starterCode:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru','Pune','Kolkata','Ahmedabad','Jaipur','Surat','Lucknow','Kochi','Nagpur','Indore','Bhopal','Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik','Faridabad','Meerut','Rajkot','Varanasi','Srinagar','Aurangabad','Amritsar']
})
enriched = df.merge(customer_master, on='customer_id', how='left')
completed = enriched[(enriched['status']=='Completed') & enriched['revenue'].notna()]

tier_summary = completed.groupby('tier').agg(
    Revenue=('revenue','sum'),
    Orders=('order_id','count')
)
tier_summary['Rev_per_Order'] = (tier_summary['Revenue'] / tier_summary['Orders']).round(0)
print(tier_summary)`,
      solution:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru','Pune','Kolkata','Ahmedabad','Jaipur','Surat','Lucknow','Kochi','Nagpur','Indore','Bhopal','Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik','Faridabad','Meerut','Rajkot','Varanasi','Srinagar','Aurangabad','Amritsar']
})
enriched = df.merge(customer_master, on='customer_id', how='left')
completed = enriched[(enriched['status']=='Completed') & enriched['revenue'].notna()]

tier_summary = completed.groupby('tier').agg(
    Revenue=('revenue','sum'), Orders=('order_id','count')
).sort_values('Revenue', ascending=False)
tier_summary['Rev_per_Order'] = (tier_summary['Revenue'] / tier_summary['Orders']).round(0)

print("REVENUE BY CUSTOMER TIER")
print("="*50)
for tier, row in tier_summary.iterrows():
    print(f"  {tier:<8} Rev: ₹{row['Revenue']:>12,.0f}  Orders: {int(row['Orders']):>4}  Avg: ₹{row['Rev_per_Order']:>10,.0f}")

gold_aov = tier_summary.loc['Gold','Rev_per_Order'] if 'Gold' in tier_summary.index else 0
bronze_aov = tier_summary.loc['Bronze','Rev_per_Order'] if 'Bronze' in tier_summary.index else 0
if bronze_aov > gold_aov:
    print("\\n⚠ ANOMALY: Bronze AOV exceeds Gold — investigate customer tiering logic")
else:
    print("\\n✓ Tier hierarchy looks correct: Gold > Silver > Bronze")`,
      hints:["Chain the merge then filter: enriched[enriched['status']=='Completed']","agg() with Revenue=('revenue','sum') and Orders=('order_id','count')","Compare tier_summary.loc['Gold','Rev_per_Order'] vs Bronze"],
      validation:{type:"contains", values:["Gold","Silver","Bronze"]},
    },
    {
      id:"d6_e3", difficulty:"Medium", difficultyColor:"#F59E0B",
      title:"Find orphan orders (no customer master match)",
      businessContext:"An outer join reveals records that exist in transactions but NOT in the customer master — these are data integrity issues that must be reported to the MDM team.",
      problem:`Using an OUTER JOIN between sales data and customer master:<br>1. Identify customer_ids in sales data but NOT in customer master<br>2. Identify customer_ids in customer master with no transactions<br>3. Print counts of each "orphan" type<br>4. Show the orphan order rows`,
      starterCode:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru','Pune','Kolkata','Ahmedabad','Jaipur','Surat','Lucknow','Kochi','Nagpur','Indore','Bhopal','Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik','Faridabad','Meerut','Rajkot','Varanasi','Srinagar','Aurangabad','Amritsar']
})

outer = df.merge(customer_master, on='customer_id', how='outer', indicator=True)
print(outer['_merge'].value_counts())`,
      solution:`import pandas as pd

customer_master = pd.DataFrame({
    'customer_id': [f'CUST-{i}' for i in range(100, 128)],
    'tier': ['Gold']*8 + ['Silver']*10 + ['Bronze']*10,
    'city': ['Mumbai','Delhi','Chennai','Hyderabad','Bengaluru','Pune','Kolkata','Ahmedabad','Jaipur','Surat','Lucknow','Kochi','Nagpur','Indore','Bhopal','Visakhapatnam','Vadodara','Ludhiana','Agra','Nashik','Faridabad','Meerut','Rajkot','Varanasi','Srinagar','Aurangabad','Amritsar']
})

outer = df.merge(customer_master, on='customer_id', how='outer', indicator=True)

in_both = outer[outer['_merge']=='both']
left_only = outer[outer['_merge']=='left_only']   # orders with no master record
right_only = outer[outer['_merge']=='right_only']  # master records with no orders

print("="*45)
print("  DATA INTEGRITY — ORPHAN ANALYSIS")
print("="*45)
print(f"  Matched records:              {len(in_both)}")
print(f"  Orders without master record: {len(left_only)}")
print(f"  Master records with no orders:{len(right_only)}")
print()
if len(left_only) > 0:
    print("  Orders missing from master (MDM gap):")
    print(left_only[['order_id','customer_id','revenue']].head().to_string(index=False))
if len(right_only) > 0:
    print(f"\\n  {len(right_only)} customers in master with zero orders (inactive accounts)")
print("\\n  → Action: Share left_only list with MDM team for master data fix")`,
      hints:["outer join + indicator=True adds a '_merge' column with 'left_only','right_only','both'","left_only = rows in sales but NOT in customer master","right_only = rows in customer master but NOT in sales"],
      validation:{type:"contains", values:["Matched","orphan","master"]},
    },
    {
      id:"d6_e4", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Enrich with product cost to calculate profit",
      businessContext:"Revenue is vanity; profit is sanity. The finance team needs a margin analysis — but the sales data only has revenue, not cost. You need to join a product cost table to calculate gross profit per order.",
      problem:`Create a product cost table (cost = 60% of unit_price for Devices, 40% for Consumables, 20% for Software).<br>Join it to the sales data.<br>Calculate gross profit per order and gross margin %.<br>Show profit by category.`,
      starterCode:`import pandas as pd

# Build product cost reference table
products = df[['product_name','product_category','unit_price']].drop_duplicates()
cost_multiplier = {'Devices': 0.60, 'Consumables': 0.40, 'Software': 0.20}
products = products.copy()
products['cost_per_unit'] = products.apply(
    lambda r: r['unit_price'] * cost_multiplier[r['product_category']], axis=1)

print("Product Cost Table:")
print(products[['product_name','unit_price','cost_per_unit']].to_string(index=False))`,
      solution:`import pandas as pd

products = df[['product_name','product_category','unit_price']].drop_duplicates().copy()
cost_multiplier = {'Devices':0.60,'Consumables':0.40,'Software':0.20}
products['cost_per_unit'] = products.apply(lambda r: r['unit_price']*cost_multiplier[r['product_category']], axis=1)

enriched = df.merge(products[['product_name','cost_per_unit']], on='product_name', how='left')
completed = enriched[(enriched['status']=='Completed') & enriched['revenue'].notna()].copy()
completed['total_cost'] = completed['units_sold'] * completed['cost_per_unit']
completed['gross_profit'] = completed['revenue'] - completed['total_cost']
completed['margin_pct'] = (completed['gross_profit'] / completed['revenue'] * 100).round(1)

cat_profit = completed.groupby('product_category').agg(
    Revenue=('revenue','sum'), Cost=('total_cost','sum'), Profit=('gross_profit','sum')
)
cat_profit['Margin_%'] = (cat_profit['Profit']/cat_profit['Revenue']*100).round(1)
cat_profit = cat_profit.sort_values('Profit', ascending=False)

print("GROSS PROFIT BY CATEGORY")
print("="*60)
for cat, row in cat_profit.iterrows():
    print(f"  {cat:<15} Rev: ₹{row['Revenue']:>10,.0f}  Profit: ₹{row['Profit']:>10,.0f}  Margin: {row['Margin_%']:.1f}%")
print()
print(f"  Best margin category: {cat_profit['Margin_%'].idxmax()} ({cat_profit['Margin_%'].max():.1f}%)")
print(f"  → Software has highest margin (low COGS) despite lower revenue")`,
      hints:["Build products table with drop_duplicates() first","apply(lambda r: r['unit_price'] * multiplier[r['category']], axis=1)","gross_profit = revenue - total_cost | margin_pct = profit/revenue*100"],
      validation:{type:"contains", values:["Profit","Margin","Revenue"]},
    },
    {
      id:"d6_e5", difficulty:"Business", difficultyColor:"#8B5CF6",
      title:"Territory-to-rep performance cross-check",
      businessContext:"Sales leadership suspects some territories are assigned to the wrong reps — a rep in the North region is closing too many South orders. Use a merge to build the territory-rep matrix.",
      problem:`1. Build a rep_territory table: each rep's primary region (where they have most orders)<br>2. Join back to the sales data<br>3. Flag orders where the rep is selling OUTSIDE their primary territory<br>4. Calculate % of out-of-territory orders per rep`,
      starterCode:`import pandas as pd

completed = df[df['status']=='Completed'].copy()

# Find each rep's primary territory (region with most orders)
rep_region_count = completed.groupby(['sales_rep','region']).size().reset_index(name='order_count')
primary_territory = rep_region_count.sort_values('order_count', ascending=False).drop_duplicates('sales_rep')
primary_territory = primary_territory[['sales_rep','region']].rename(columns={'region':'primary_region'})

print("Primary Territory per Rep:")
print(primary_territory.to_string(index=False))`,
      solution:`import pandas as pd

completed = df[df['status']=='Completed'].copy()
rep_region_count = completed.groupby(['sales_rep','region']).size().reset_index(name='cnt')
primary = rep_region_count.sort_values('cnt',ascending=False).drop_duplicates('sales_rep')[['sales_rep','region']].rename(columns={'region':'primary_region'})

enriched = completed.merge(primary, on='sales_rep', how='left')
enriched['out_of_territory'] = enriched['region'] != enriched['primary_region']

out_summary = enriched.groupby('sales_rep').agg(
    Total_Orders=('order_id','count'),
    Out_of_Territory=('out_of_territory','sum')
)
out_summary['OOT_Pct'] = (out_summary['Out_of_Territory']/out_summary['Total_Orders']*100).round(1)
out_summary = out_summary.sort_values('OOT_Pct', ascending=False)

print("TERRITORY COMPLIANCE REPORT")
print("="*55)
print(f"  {'Rep':<16} {'Total':>7} {'OOT Orders':>12} {'OOT %':>8}")
print("-"*55)
for rep, row in out_summary.iterrows():
    flag = ' ⚠' if row['OOT_Pct'] > 30 else ''
    print(f"  {rep:<16} {int(row['Total_Orders']):>7} {int(row['Out_of_Territory']):>12} {row['OOT_Pct']:>7.1f}%{flag}")
print()
print("  ⚠ = Rep selling >30% outside primary territory (review assignment)")`,
      hints:["groupby(['sales_rep','region']).size() counts orders per rep-region combo","drop_duplicates('sales_rep') keeps only the top row per rep after sorting","enriched['region'] != enriched['primary_region'] creates a boolean flag column"],
      validation:{type:"contains", values:["Territory","Rep","Orders"]},
    },
  ],
};
