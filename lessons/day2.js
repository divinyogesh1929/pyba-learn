/* ============================================================
   DAY 2 — Data Cleaning
   "Garbage in → Garbage out. Fix it before analysis."
   ============================================================ */
window.LESSONS = window.LESSONS || {};
window.LESSONS[2] = {
  id: 2,
  title: "Data Cleaning",
  subtitle: "Fix messy data before analysis",
  phase: 1,
  phaseLabel: "Foundation",
  phaseColor: "#5B8DF6",
  duration: "75 min",
  icon: "🧹",

  businessFramework: {
    problem: "The sales dataset has missing regions and null revenue values. If you calculate KPIs on this dirty data, you'll present wrong numbers to leadership — a career-limiting move.",
    kpi: "Data accuracy (target: ≥98%), Reporting reliability",
    decision: "How to handle missing data before the monthly KPI dashboard is sent to the VP",
  },

  conceptSections: [
    {
      title: "Why data cleaning is 60% of a BA's job",
      content: `Real-world data is always dirty — missing fields, wrong formats, duplicate entries. Before any analysis, you must fix the data. As a BA, you're the <strong>last line of defense</strong> before wrong numbers reach leadership.`,
      analogy: "💡 Business cost of dirty data: If 10% of revenue rows are null and you don't handle them, your 'total revenue' figure is understated. A ₹10 Cr business looks like ₹9 Cr. That's a wrong decision waiting to happen.",
    },
    {
      title: "The 4 data cleaning operations",
      content: "These 4 operations cover 90% of real-world data cleaning scenarios you'll encounter as a BA.",
      table: [
        ["Problem", "Pandas Fix", "Business Decision"],
        ["Missing values", "fillna() or dropna()", "Fill with 0/mean OR exclude from report?"],
        ["Duplicate rows", "drop_duplicates()", "Remove — duplicates inflate counts & revenue"],
        ["Wrong data type", "astype() or pd.to_datetime()", "Dates stored as text = can't sort/filter"],
        ["Inconsistent naming", "str.strip() / str.title()", "'north' vs 'North' breaks groupby"],
      ],
    },
  ],

  codeExample: {
    title: "Clean the sales dataset step by step",
    code: `import pandas as pd

# Always work on a copy — never destroy the original
df_clean = df.copy()

# Step 1: Check the damage
print("=== Before Cleaning ===")
print(f"Shape: {df_clean.shape}")
print(f"Missing values:\\n{df_clean.isnull().sum()[df_clean.isnull().sum() > 0]}")
print(f"Duplicates: {df_clean.duplicated().sum()}")

# Step 2: Handle missing revenue
# Business decision: replace null revenue with 0 (order exists, just no value)
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# Step 3: Handle missing region
# Business decision: label as 'Unknown' so we don't lose the order
df_clean['region'] = df_clean['region'].fillna('Unknown')

# Step 4: Remove exact duplicates
df_clean = df_clean.drop_duplicates()

# Step 5: Fix date type
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

print("\\n=== After Cleaning ===")
print(f"Shape: {df_clean.shape}")
print(f"Missing values: {df_clean.isnull().sum().sum()}")
print("✓ Dataset is clean and ready for analysis")`,
  },

  exercises: [
    {
      id: "d2_e1",
      difficulty: "Easy",
      difficultyColor: "#10B981",
      title: "Count the dirty data",
      businessContext: "Before cleaning, always audit the damage. This goes into your data quality report to justify the time spent cleaning.",
      problem: `Run a complete missing value audit on the dataset:<br><br>
1. Show only columns that have missing values (not all columns)<br>
2. Show both count and percentage for each<br>
3. Show total duplicate rows`,
      starterCode: `# Audit missing data

# Missing values (only columns with nulls)
missing = df.isnull().sum()
missing_only = missing[missing > 0]
print("Columns with missing values:")
print(missing_only)

# Duplicates
print(f"\\nDuplicate rows: {df.duplicated().sum()}")`,
      solution: `print("=== DATA AUDIT REPORT ===\\n")

missing = df.isnull().sum()
missing_only = missing[missing > 0]

print("Columns with Missing Values:")
for col, count in missing_only.items():
    pct = (count / len(df)) * 100
    print(f"  {col:20s}: {count:3d} missing  ({pct:.1f}%)")

dupes = df.duplicated().sum()
print(f"\\nDuplicate Rows: {dupes}")
print(f"Total Issues Found: {missing_only.sum() + dupes}")`,
      hints: [
        "df.isnull().sum() gives count per column; filter with [missing > 0]",
        "Percentage = count / len(df) * 100",
        "df.duplicated().sum() counts exact duplicate rows",
      ],
      validation: { type: "contains", values: ["revenue", "region"] },
    },

    {
      id: "d2_e2",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Fill missing values with business logic",
      businessContext: "Your manager says: 'Don't drop orders with missing revenue — mark them as 0 and flag them separately for investigation.' This is a business decision, not just a technical one.",
      problem: `Apply business-appropriate fills to the dataset copy (<code>df_clean</code>):<br><br>
1. Fill missing <code>revenue</code> with <strong>0</strong> (order exists but no payment recorded)<br>
2. Fill missing <code>region</code> with <strong>'Unassigned'</strong> (territory not yet mapped)<br>
3. Verify no nulls remain in those two columns<br>
4. Print count of orders now labelled 'Unassigned'`,
      starterCode: `df_clean = df.copy()

# Fill missing revenue
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# Fill missing region
df_clean['region'] = df_clean['region'].fillna('Unassigned')

# Verify
print("Remaining nulls in revenue:", df_clean['revenue'].isnull().sum())
print("Remaining nulls in region:", df_clean['region'].isnull().sum())`,
      solution: `df_clean = df.copy()

# Business rule: missing revenue → 0 (record exists, flag for finance)
df_clean['revenue'] = df_clean['revenue'].fillna(0)

# Business rule: missing region → 'Unassigned' (don't lose the order)
df_clean['region'] = df_clean['region'].fillna('Unassigned')

# Verify the fix
print("=== After fillna() ===")
print(f"Revenue nulls remaining: {df_clean['revenue'].isnull().sum()}")
print(f"Region nulls remaining:  {df_clean['region'].isnull().sum()}")

# How many unassigned?
unassigned = (df_clean['region'] == 'Unassigned').sum()
print(f"\\nOrders now marked 'Unassigned': {unassigned}")
print("→ These need region mapping from the sales team")`,
      hints: [
        "Always work on a copy: df_clean = df.copy() — never modify the original",
        "fillna(0) for numbers, fillna('text') for strings",
        "(df_clean['region'] == 'Unassigned').sum() counts the flagged rows",
      ],
      validation: { type: "contains", values: ["0", "Unassigned"] },
    },

    {
      id: "d2_e3",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Remove duplicates and fix data types",
      businessContext: "Duplicate orders inflate revenue KPIs. And if order_date is stored as text, you can't filter 'orders in Q3' — a fundamental reporting need.",
      problem: `Starting from a clean copy:<br>
1. Remove exact duplicate rows<br>
2. Convert <code>order_date</code> to datetime<br>
3. Print before/after shape to confirm what was removed<br>
4. Prove the date column is now datetime (not object/text)`,
      starterCode: `df_clean = df.copy()

before_rows = len(df_clean)

# Remove duplicates
df_clean = df_clean.drop_duplicates()

after_rows = len(df_clean)
print(f"Removed: {before_rows - after_rows} duplicate rows")

# Fix date type
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
print(f"\\norder_date type: {df_clean['order_date'].dtype}")`,
      solution: `df_clean = df.copy()
before = df_clean.shape

# Remove all exact duplicate rows
df_clean = df_clean.drop_duplicates()
after = df_clean.shape

print(f"Shape before: {before}")
print(f"Shape after:  {after}")
print(f"Duplicates removed: {before[0] - after[0]}")

# Fix the date column
df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])

# Prove it's datetime now
print(f"\\norder_date dtype: {df_clean['order_date'].dtype}")
print(f"Earliest order: {df_clean['order_date'].min().date()}")
print(f"Latest order:   {df_clean['order_date'].max().date()}")
print("✓ Date operations now possible (filter by month, year, quarter)")`,
      hints: [
        "Store shape before: before = df_clean.shape → then compare after",
        "drop_duplicates() removes rows that are identical across ALL columns",
        "pd.to_datetime() converts text like '2024-01-15' to a real date",
      ],
      validation: { type: "contains", values: ["removed", "datetime64"] },
    },

    {
      id: "d2_e4",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Full cleaning pipeline",
      businessContext: "This is the complete data cleaning workflow a BA runs before any analysis is shared with stakeholders. Build it as a reusable routine.",
      problem: `Build a complete cleaning pipeline that:<br>
1. Starts with <code>df.copy()</code><br>
2. Fills nulls (revenue → 0, region → 'Unassigned')<br>
3. Removes duplicate rows<br>
4. Converts order_date to datetime<br>
5. Prints a "before vs after" summary table<br>
6. Ends with: <em>"Dataset is ready for analysis"</em> (only if 0 nulls remain)`,
      starterCode: `# Complete cleaning pipeline

def clean_sales_data(raw_df):
    df_clean = raw_df.copy()
    
    # Track before state
    before_rows = len(df_clean)
    before_nulls = df_clean.isnull().sum().sum()
    
    # --- Apply cleaning steps here ---
    
    
    # --- Summary ---
    after_rows = len(df_clean)
    after_nulls = df_clean.isnull().sum().sum()
    
    print("CLEANING SUMMARY")
    print(f"Rows: {before_rows} → {after_rows}")
    print(f"Nulls: {before_nulls} → {after_nulls}")
    
    return df_clean

df_ready = clean_sales_data(df)`,
      solution: `def clean_sales_data(raw_df):
    df_clean = raw_df.copy()
    
    # Before state
    before_rows = len(df_clean)
    before_nulls = df_clean.isnull().sum().sum()
    before_dupes = df_clean.duplicated().sum()
    
    # Step 1: Fill missing values
    df_clean['revenue'] = df_clean['revenue'].fillna(0)
    df_clean['region'] = df_clean['region'].fillna('Unassigned')
    
    # Step 2: Remove duplicates
    df_clean = df_clean.drop_duplicates()
    
    # Step 3: Fix data types
    df_clean['order_date'] = pd.to_datetime(df_clean['order_date'])
    
    # After state
    after_rows = len(df_clean)
    after_nulls = df_clean.isnull().sum().sum()
    
    print("=" * 35)
    print("  CLEANING PIPELINE — SUMMARY")
    print("=" * 35)
    print(f"  {'Metric':<20} {'Before':>6}  {'After':>6}")
    print(f"  {'-'*34}")
    print(f"  {'Total rows':<20} {before_rows:>6}  {after_rows:>6}")
    print(f"  {'Null values':<20} {before_nulls:>6}  {after_nulls:>6}")
    print(f"  {'Duplicates':<20} {before_dupes:>6}  {'0':>6}")
    print("=" * 35)
    
    if after_nulls == 0:
        print("✓ Dataset is ready for analysis")
    else:
        print(f"⚠ {after_nulls} nulls remain — investigate before reporting")
    
    return df_clean

df_ready = clean_sales_data(df)`,
      hints: [
        "Capture before = len(df_clean) and after AFTER all changes are applied",
        "Chain all cleaning steps inside the function in order",
        "Check after_nulls == 0 for the final readiness message",
      ],
      validation: { type: "contains", values: ["SUMMARY", "ready"] },
    },

    {
      id: "d2_e5",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Investigate root cause of missing data",
      businessContext: "Finding that data is missing is only step one. A good BA investigates WHY — because the fix depends on the root cause.",
      problem: `Investigate the 10 orders with null revenue:<br><br>
1. Filter to show only the null-revenue rows<br>
2. Check if these orders have a pattern in <code>status</code>, <code>region</code>, or <code>sales_rep</code><br>
3. Show status distribution for null-revenue vs non-null-revenue orders<br>
4. Write a 2-line comment explaining what you think caused the nulls`,
      starterCode: `# Investigate null revenue rows

# Filter to null revenue only
null_rev = df[df['revenue'].isnull()]
print(f"Orders with null revenue: {len(null_rev)}")

# What statuses do they have?
print("\\nStatus breakdown (null revenue orders):")
print(null_rev['status'].value_counts())`,
      solution: `# Investigate null revenue rows
null_rev = df[df['revenue'].isnull()]
normal_rev = df[df['revenue'].notnull()]

print(f"Null revenue rows: {len(null_rev)} out of {len(df)}")

print("\\n--- Status: Null Revenue Orders ---")
print(null_rev['status'].value_counts())

print("\\n--- Status: Normal Revenue Orders ---")
print(normal_rev['status'].value_counts(normalize=True).mul(100).round(1))

print("\\n--- Region breakdown (null revenue) ---")
print(null_rev['region'].value_counts())

print("\\n--- Sales Rep breakdown (null revenue) ---")
print(null_rev['sales_rep'].value_counts())

# Root cause hypothesis
print("\\n=== ROOT CAUSE ANALYSIS ===")
print("Hypothesis: Null revenue may occur for 'Pending' orders")
print("(payment not yet received) or data entry gaps by specific reps.")
print("Action: Confirm with finance team before replacing with 0.")`,
      hints: [
        "Filter: null_rev = df[df['revenue'].isnull()]",
        "Compare patterns: null_rev['status'].value_counts() vs the full df",
        "Look at region and sales_rep to find if a specific person/area is causing the gaps",
      ],
      validation: { type: "contains", values: ["null", "Status"] },
    },
  ],
};
