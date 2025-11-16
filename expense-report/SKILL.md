---
name: expense-report
description: Generate comprehensive monthly expense reports with categorization, analysis, and visualizations. Use this skill when asked to create expense reports, analyze spending patterns, or summarize financial data.
license: Complete terms in LICENSE.txt
---

# Expense Report Generator

This skill helps you create detailed monthly expense reports with automatic categorization, spending analysis, and actionable insights.

## When to use this skill

Use this skill when you need to:
- Generate monthly expense reports
- Analyze spending patterns and trends
- Categorize expenses by type
- Create financial summaries
- Identify cost-saving opportunities
- Compare spending across different periods

## How to use this skill

### 1. Data Format

Expense data should be provided in one of these formats:
- CSV file with columns: date, description, amount, category (optional)
- JSON file with expense objects
- Direct data input

If no data file is provided, the skill will look for `data/expenses.csv` in the skill directory.

### 2. Report Generation

The skill will automatically:
1. **Load and validate** expense data
2. **Categorize expenses** into standard categories:
   - Food & Dining (meals, groceries, restaurants)
   - Transportation (gas, parking, public transit, rideshare)
   - Utilities (electricity, water, internet, phone)
   - Entertainment (movies, subscriptions, hobbies)
   - Shopping (clothing, electronics, general purchases)
   - Healthcare (medical, pharmacy, insurance)
   - Housing (rent, mortgage, maintenance)
   - Other (miscellaneous expenses)
3. **Calculate totals and statistics**:
   - Total spending
   - Category breakdowns
   - Average daily/weekly spending
   - Largest expenses
   - Spending trends
4. **Generate insights and recommendations**:
   - Identify high-spending categories
   - Flag unusual expenses
   - Suggest budget optimizations
   - Compare to typical spending patterns

### 3. Report Output

The report will include:
- **Executive Summary**: Total spending, period covered, key highlights
- **Category Breakdown**: Spending by category with percentages
- **Top Expenses**: Largest individual transactions
- **Spending Analysis**: Trends, patterns, and comparisons
- **Recommendations**: Cost-saving opportunities and budget tips
- **Detailed Transaction List**: Complete itemized expenses

### 4. Visualization Options

When possible, the report can include:
- Pie charts showing category distribution
- Bar charts comparing spending across categories
- Timeline graphs showing daily/weekly spending trends
- Budget vs. actual comparison charts

## Example Usage

```
User: "Generate an expense report for last month"
→ Skill loads data from data/expenses.csv or asks for data
→ Generates comprehensive report with all sections

User: "Analyze my spending on food and transportation"
→ Focuses analysis on specific categories
→ Provides targeted insights and recommendations

User: "Create an expense report from this CSV file"
→ Loads user-provided CSV
→ Generates report from that data
```

## Data Privacy

- All expense data is processed locally
- No data is sent to external services
- Reports are generated in markdown or requested format
- Original data files are never modified

## Keywords

expense report, spending analysis, budget, financial report, monthly expenses, cost analysis, spending patterns, expense tracking, financial summary
