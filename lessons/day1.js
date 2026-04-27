/* ============================================================
   DAY 1 — Python + Pandas Basics
   "What data do I have? Is it reliable?"
   ============================================================ */
window.LESSONS = window.LESSONS || {};
window.LESSONS[1] = {
  id: 1,
  title: "Python + Pandas Basics",
  subtitle: "Explore your first dataset",
  phase: 1,
  phaseLabel: "Foundation",
  phaseColor: "#5B8DF6",
  duration: "60 min",
  icon: "📊",

  businessFramework: {
    problem: "You've received a raw sales export. Before any analysis, you need to understand: What data do I have? Is it reliable enough to present to your manager?",
    kpi: "Data completeness, Revenue accuracy",
    decision: "Whether to trust this dataset for the quarterly business review",
  },

  conceptSections: [
    {
      title: "What is a DataFrame?",
      content: `A DataFrame is Python's version of an Excel spreadsheet — rows, columns, and data you can filter, sort, and calculate on. Think of <code>df</code> as your Excel workbook, already open and ready to analyze.`,
      analogy: "💡 Excel → Python mapping: Workbook = DataFrame | Sheet rows = df.head() | Column types = df.dtypes | Summary stats = df.describe()",
    },
    {
      title: "The 5 commands every BA needs first",
      content: `Before any analysis, always run these 5 commands on a new dataset. They answer the single most important question: <strong>"Do I understand what I'm working with?"</strong>`,
      table: [
        ["Command", "Excel Equivalent", "What it tells you"],
        ["df.head(10)", "Scroll to row 10", "Preview first 10 rows"],
        ["df.shape", "Row/col count in status bar", "Total rows × columns"],
        ["df.info()", "No equivalent — this is your superpower", "Column names, types, null counts"],
        ["df.describe()", "Data Analysis Toolpak → Descriptive Stats", "Min, max, mean, quartiles"],
        ["df.isnull().sum()", "COUNTBLANK per column", "Missing values per column"],
      ],
    },
  ],

  codeExample: {
    title: "Explore the sales dataset",
    code: `import pandas as pd

# df is already loaded — the dataset has 102 rows and 13 columns
# Let's explore it like a BA opening a new report

# 1. Preview the first 5 rows
print("=== First 5 Rows ===")
print(df.head())

# 2. Dataset dimensions
rows, cols = df.shape
print(f"\\n=== Shape ===")
print(f"{rows} orders × {cols} columns")

# 3. Column names and data types
print("\\n=== Column Info ===")
print(df.dtypes)

# 4. Check for missing values (critical before any analysis!)
print("\\n=== Missing Values ===")
print(df.isnull().sum())`,
  },

  exercises: [
    {
      id: "d1_e1",
      difficulty: "Easy",
      difficultyColor: "#10B981",
      title: "Print the shape of the dataset",
      businessContext: "Before any business review, confirm how many transactions and data points you're analyzing.",
      problem: `The sales manager asks: <em>"How many orders are in this dataset?"</em><br><br>
Print the total number of rows and columns in the DataFrame. Format your output clearly like:<br>
<code>Orders: 102 | Columns: 13</code>`,
      starterCode: `# df is pre-loaded — the full sales dataset
# Print the number of rows and columns

print(df.shape)          # Basic version — try to format it nicely!`,
      solution: `rows, cols = df.shape
print(f"Orders: {rows} | Columns: {cols}")
print(f"Dataset size: {rows} rows × {cols} columns")`,
      hints: [
        "df.shape returns a tuple — e.g. (102, 13)",
        "You can unpack it: rows, cols = df.shape",
        "Use an f-string to format: f\"Orders: {rows} | Columns: {cols}\"",
      ],
      validation: { type: "contains", values: ["102", "13"] },
    },

    {
      id: "d1_e2",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Orders by region",
      businessContext: "The regional sales director wants to know how workload is distributed across territories before the quarterly review.",
      problem: `Count how many orders exist per region.<br><br>
Expected output should show all 4 regions (North, South, East, West) with their order counts.<br><br>
<em>Bonus: Which region has the highest order volume?</em>`,
      starterCode: `# Count orders per region
# Hint: value_counts() gives frequency of each unique value

region_counts = df['region'].value_counts()
print(region_counts)`,
      solution: `region_counts = df['region'].value_counts()
print("Orders by Region:")
print(region_counts)
print(f"\\nTop region: {region_counts.index[0]} with {region_counts.iloc[0]} orders")
print(f"Total regions tracked: {len(region_counts)}")`,
      hints: [
        "df['region'] selects the region column — like clicking a column in Excel",
        ".value_counts() counts how many times each unique value appears",
        "The result is already sorted by count (highest first)",
      ],
      validation: { type: "contains", values: ["North", "South"] },
    },

    {
      id: "d1_e3",
      difficulty: "Medium",
      difficultyColor: "#F59E0B",
      title: "Revenue completeness check",
      businessContext: "Before calculating KPIs for a board presentation, you must flag how many revenue records are missing — incomplete data means misleading numbers.",
      problem: `Calculate:<br>
1. Total revenue across all orders<br>
2. Number of rows where revenue is missing (null)<br>
3. Data completeness % for the revenue column<br><br>
Format revenue with commas (use <code>:,.2f</code>).`,
      starterCode: `# Step 1: Total revenue
total_revenue = df['revenue'].sum()

# Step 2: Missing revenue count
missing = df['revenue'].isnull().sum()

# Step 3: Print your findings
print(f"Total Revenue: {total_revenue}")
print(f"Missing Revenue Entries: {missing}")`,
      solution: `total_revenue = df['revenue'].sum()
missing = df['revenue'].isnull().sum()
total = len(df)
completeness = ((total - missing) / total) * 100

print(f"Total Revenue: ₹{total_revenue:,.2f}")
print(f"Missing Revenue: {missing} out of {total} rows")
print(f"Data Completeness: {completeness:.1f}%")

if completeness < 95:
    print("⚠ WARNING: Data quality below 95% threshold")
else:
    print("✓ Data quality acceptable for reporting")`,
      hints: [
        "df['revenue'].sum() totals all values (ignores nulls automatically)",
        "df['revenue'].isnull().sum() counts the NaN/None entries",
        "Completeness % = (total - missing) / total × 100",
      ],
      validation: { type: "contains", values: ["10", "Missing"] },
    },

    {
      id: "d1_e4",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Data quality report for your manager",
      businessContext: "A senior manager asks you to assess whether the dataset is ready for the quarterly business review. This is exactly what a BA does before any analysis.",
      problem: `Build a <strong>data quality report</strong> that shows:<br><br>
1. Total records in dataset<br>
2. All columns with missing values and their counts<br>
3. Percentage of <code>Completed</code> vs <code>Cancelled</code> orders<br>
4. Number of unique customers<br><br>
End with a 1-line recommendation: "Ready for reporting" or "Needs cleaning first"`,
      starterCode: `# ── Data Quality Report ──
print("=" * 40)
print("DATA QUALITY REPORT")
print("=" * 40)

# 1. Total records
print(f"Total Records: {len(df)}")

# 2. Missing values (only columns that have them)
print("\\nMissing Values:")
# Your code here...

# 3. Order status breakdown
print("\\nOrder Status:")
# Your code here...

# 4. Unique customers
# Your code here...`,
      solution: `print("=" * 40)
print("DATA QUALITY REPORT — Sales Dataset")
print("=" * 40)

# 1. Total records
print(f"\\nTotal Records: {len(df)}")

# 2. Missing values
missing = df.isnull().sum()
missing_cols = missing[missing > 0]
print(f"\\nMissing Values ({len(missing_cols)} columns affected):")
for col, count in missing_cols.items():
    pct = (count / len(df)) * 100
    print(f"  {col}: {count} missing ({pct:.1f}%)")

# 3. Status breakdown
status_pct = df['status'].value_counts(normalize=True) * 100
print("\\nOrder Status Breakdown:")
for status, pct in status_pct.items():
    print(f"  {status}: {pct:.1f}%")

# 4. Unique customers
unique_customers = df['customer_id'].nunique()
print(f"\\nUnique Customers: {unique_customers}")

# Recommendation
completeness = (1 - df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100
print(f"\\nOverall Completeness: {completeness:.1f}%")
if completeness >= 95:
    print("✓ RECOMMENDATION: Dataset is ready for reporting")
else:
    print("⚠ RECOMMENDATION: Clean missing values before reporting")`,
      hints: [
        "df.isnull().sum() gives all nulls; filter with missing[missing > 0] to see only affected columns",
        "df['status'].value_counts(normalize=True) gives percentages instead of counts",
        "df['customer_id'].nunique() counts unique customer IDs",
      ],
      validation: { type: "contains", values: ["Total Records", "Missing"] },
    },

    {
      id: "d1_e5",
      difficulty: "Business",
      difficultyColor: "#8B5CF6",
      title: "Summarize the dataset for a new analyst",
      businessContext: "A junior analyst joins your team. They need to understand what this dataset contains and what decisions it can support — without reading documentation.",
      problem: `Using only <code>df.info()</code>, <code>df.describe()</code>, and <code>df['column'].unique()</code>:<br><br>
Print a brief summary covering:<br>
1. Time period of the data (min and max order_date)<br>
2. Revenue range (min, max, average per order)<br>
3. All unique product categories<br>
4. All unique sales reps<br><br>
This is the kind of "data onboarding note" a good BA writes before any project.`,
      starterCode: `# Dataset summary for team onboarding

# 1. Date range
print("Period:", df['order_date'].min(), "to", df['order_date'].max())

# 2. Revenue stats
# Add your code here...

# 3. Product categories
# Add your code here...

# 4. Sales reps
# Add your code here...`,
      solution: `print("=" * 45)
print("DATASET OVERVIEW — For Team Onboarding")
print("=" * 45)

# 1. Time period
print(f"\\nPeriod: {df['order_date'].min()} → {df['order_date'].max()}")
print(f"Total Orders: {len(df)}")

# 2. Revenue stats
rev = df['revenue'].dropna()
print(f"\\nRevenue Range:")
print(f"  Minimum order:  ₹{rev.min():,.0f}")
print(f"  Maximum order:  ₹{rev.max():,.0f}")
print(f"  Average order:  ₹{rev.mean():,.0f}")

# 3. Categories
cats = df['product_category'].unique()
print(f"\\nProduct Categories ({len(cats)}): {', '.join(cats)}")

# 4. Sales reps
reps = df['sales_rep'].unique()
print(f"\\nSales Team ({len(reps)} reps):")
for rep in sorted(reps):
    print(f"  • {rep}")`,
      hints: [
        "df['order_date'].min() and .max() give the date range",
        "df['revenue'].dropna() removes nulls before calculating stats",
        "df['column'].unique() returns an array of all distinct values",
      ],
      validation: { type: "contains", values: ["Period", "Revenue"] },
    },
  ],
};
