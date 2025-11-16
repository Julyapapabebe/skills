# Expense Report Skill

자동으로 월간 지출 보고서를 생성하는 Claude 스킬입니다.

A Claude skill that automatically generates comprehensive monthly expense reports with analysis and insights.

## Features

- 📊 **Comprehensive Analysis**: Total spending, category breakdowns, and trends
- 📈 **Visual Representations**: Bar charts using Unicode characters for quick visualization
- 💡 **Smart Recommendations**: Automated suggestions for cost savings
- 🌐 **Bilingual**: Reports in Korean and English
- 📝 **Detailed Tracking**: Complete transaction history with categorization

## Usage

### Using the Skill in Claude

Simply ask Claude to generate an expense report:
- "지난달 지출 데이터를 기반으로 보고서를 작성해줘" (Create a report based on last month's expense data)
- "Generate an expense report for October"
- "Analyze my spending patterns"

### Running the Script Directly

```bash
# Using default data file (data/expenses.csv)
python3 generate_report.py

# Using custom data file
python3 generate_report.py /path/to/your/expenses.csv
```

## Data Format

The expense data should be in CSV format with the following columns:

```csv
date,description,amount,category
2025-10-01,Grocery Store,156.42,Food & Dining
2025-10-02,Gas Station,45.00,Transportation
```

### Required Columns

- **date**: Date in YYYY-MM-DD format
- **description**: Description of the expense
- **amount**: Amount in decimal format
- **category**: Category name

### Supported Categories

- Food & Dining
- Transportation
- Utilities
- Entertainment
- Shopping
- Healthcare
- Housing
- Other

## Report Sections

The generated report includes:

1. **Executive Summary** (요약)
   - Total spending
   - Number of transactions
   - Daily average
   - Top spending category

2. **Category Breakdown** (카테고리별 지출)
   - Amount and percentage for each category
   - Visual bar charts

3. **Top Expenses** (주요 지출 내역)
   - Largest individual transactions

4. **Spending Analysis** (지출 분석)
   - High spending categories
   - Average transaction size
   - Largest single expense

5. **Recommendations** (권장사항)
   - Cost-saving suggestions
   - Subscription analysis
   - Budget tips

6. **Recommended Budget** (권장 예산)
   - Suggested budget allocation

7. **Detailed Transaction List** (전체 거래 내역)
   - Complete chronological transaction list

## Example Output

The skill generates a markdown report like `expense_report_2025-10.md` with:
- Total spending: $3,590.40
- 38 transactions analyzed
- Categorized spending breakdowns
- Personalized recommendations
- Visual spending representations

## Installation

This skill is included in the Skills repository. To use it:

1. Clone or download this repository
2. Place your expense data in `data/expenses.csv`
3. Ask Claude to generate a report, or run the script directly

## Requirements

- Python 3.6+
- No external dependencies (uses only standard library)

## License

See LICENSE.txt for license information.
