#!/usr/bin/env python3
"""
Expense Report Generator
Analyzes expense data and generates comprehensive reports
"""

import csv
import sys
from datetime import datetime
from collections import defaultdict
from pathlib import Path


def load_expenses(csv_file):
    """Load expenses from CSV file"""
    expenses = []
    with open(csv_file, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            expenses.append({
                'date': row['date'],
                'description': row['description'],
                'amount': float(row['amount']),
                'category': row['category']
            })
    return expenses


def analyze_expenses(expenses):
    """Analyze expenses and calculate statistics"""
    # Category totals
    category_totals = defaultdict(float)
    for expense in expenses:
        category_totals[expense['category']] += expense['amount']

    # Total spending
    total = sum(expense['amount'] for expense in expenses)

    # Sort expenses by amount
    sorted_expenses = sorted(expenses, key=lambda x: x['amount'], reverse=True)

    # Date range
    dates = [datetime.strptime(e['date'], '%Y-%m-%d') for e in expenses]
    start_date = min(dates)
    end_date = max(dates)
    days = (end_date - start_date).days + 1

    return {
        'category_totals': dict(category_totals),
        'total': total,
        'sorted_expenses': sorted_expenses,
        'start_date': start_date,
        'end_date': end_date,
        'days': days,
        'avg_daily': total / days if days > 0 else 0,
        'num_transactions': len(expenses)
    }


def generate_report(analysis, expenses):
    """Generate formatted expense report"""
    report = []

    # Header
    report.append("# 💰 월간 지출 보고서 (Monthly Expense Report)")
    report.append("")
    report.append(f"**보고 기간 (Period):** {analysis['start_date'].strftime('%Y-%m-%d')} ~ {analysis['end_date'].strftime('%Y-%m-%d')}")
    report.append(f"**보고서 생성일 (Generated):** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    report.append("")
    report.append("---")
    report.append("")

    # Executive Summary
    report.append("## 📊 요약 (Executive Summary)")
    report.append("")
    report.append(f"- **총 지출액 (Total Spending):** ${analysis['total']:,.2f}")
    report.append(f"- **거래 건수 (Transactions):** {analysis['num_transactions']}건")
    report.append(f"- **일평균 지출 (Daily Average):** ${analysis['avg_daily']:,.2f}")
    report.append(f"- **분석 기간 (Period):** {analysis['days']}일")
    report.append("")

    # Top spending category
    top_category = max(analysis['category_totals'].items(), key=lambda x: x[1])
    report.append(f"**최대 지출 카테고리 (Top Category):** {top_category[0]} (${top_category[1]:,.2f})")
    report.append("")
    report.append("---")
    report.append("")

    # Category Breakdown
    report.append("## 📂 카테고리별 지출 (Category Breakdown)")
    report.append("")

    # Sort categories by amount
    sorted_categories = sorted(analysis['category_totals'].items(), key=lambda x: x[1], reverse=True)

    for category, amount in sorted_categories:
        percentage = (amount / analysis['total']) * 100
        bar_length = int(percentage / 2)  # Scale for visual bar
        bar = "█" * bar_length
        report.append(f"### {category}")
        report.append(f"- **금액 (Amount):** ${amount:,.2f}")
        report.append(f"- **비율 (Percentage):** {percentage:.1f}%")
        report.append(f"- {bar} {percentage:.1f}%")
        report.append("")

    report.append("---")
    report.append("")

    # Top 10 Expenses
    report.append("## 💸 주요 지출 내역 (Top 10 Expenses)")
    report.append("")
    report.append("| 날짜 (Date) | 내역 (Description) | 금액 (Amount) | 카테고리 (Category) |")
    report.append("|-------------|-------------------|---------------|---------------------|")

    for expense in analysis['sorted_expenses'][:10]:
        report.append(f"| {expense['date']} | {expense['description']} | ${expense['amount']:,.2f} | {expense['category']} |")

    report.append("")
    report.append("---")
    report.append("")

    # Spending Analysis
    report.append("## 📈 지출 분석 (Spending Analysis)")
    report.append("")

    # Identify high spending categories (>20% of total)
    high_spending = [cat for cat, amt in sorted_categories if (amt/analysis['total']) > 0.20]
    if high_spending:
        report.append("### ⚠️ 고액 지출 카테고리 (High Spending Categories)")
        report.append("")
        for cat in high_spending:
            pct = (analysis['category_totals'][cat] / analysis['total']) * 100
            report.append(f"- **{cat}**: 전체 지출의 {pct:.1f}%를 차지합니다")
        report.append("")

    # Average transaction size
    avg_transaction = analysis['total'] / analysis['num_transactions']
    report.append(f"### 평균 거래 금액 (Average Transaction)")
    report.append(f"- ${avg_transaction:,.2f} per transaction")
    report.append("")

    # Largest single expense
    largest = analysis['sorted_expenses'][0]
    report.append(f"### 최대 단일 지출 (Largest Single Expense)")
    report.append(f"- **{largest['description']}**: ${largest['amount']:,.2f} ({largest['category']})")
    report.append("")

    report.append("---")
    report.append("")

    # Recommendations
    report.append("## 💡 권장사항 (Recommendations)")
    report.append("")

    # Generate insights based on spending patterns
    recommendations = []

    # Check food spending
    food_total = analysis['category_totals'].get('Food & Dining', 0)
    if food_total > analysis['total'] * 0.25:
        recommendations.append(f"- 🍽️ **식비(Food & Dining)** 가 전체의 {(food_total/analysis['total']*100):.1f}%를 차지합니다. 외식을 줄이고 집에서 요리하는 것을 고려해보세요.")

    # Check transportation
    transport_total = analysis['category_totals'].get('Transportation', 0)
    if transport_total > analysis['total'] * 0.15:
        recommendations.append(f"- 🚗 **교통비(Transportation)** 가 높습니다 (${transport_total:,.2f}). 대중교통이나 카풀을 고려해보세요.")

    # Check subscriptions/entertainment
    entertainment_total = analysis['category_totals'].get('Entertainment', 0)
    if entertainment_total > 0:
        num_subscriptions = len([e for e in expenses if 'subscription' in e['description'].lower() or 'netflix' in e['description'].lower() or 'spotify' in e['description'].lower()])
        if num_subscriptions > 0:
            recommendations.append(f"- 📺 구독 서비스를 {num_subscriptions}개 사용 중입니다. 사용하지 않는 구독을 취소하는 것을 고려해보세요.")

    # General savings tip
    recommendations.append(f"- 💰 일일 예산을 ${analysis['avg_daily']*0.9:.2f}로 설정하면 월 약 ${(analysis['avg_daily']*0.1)*30:.2f}를 절약할 수 있습니다 (10% 절감).")

    # Budget suggestion
    monthly_total = analysis['total']
    recommended_budget = {
        'Housing': monthly_total * 0.30,
        'Food & Dining': monthly_total * 0.15,
        'Transportation': monthly_total * 0.10,
        'Utilities': monthly_total * 0.10,
        'Healthcare': monthly_total * 0.05,
        'Entertainment': monthly_total * 0.05,
        'Savings': monthly_total * 0.20,
        'Other': monthly_total * 0.05
    }

    for rec in recommendations:
        report.append(rec)

    report.append("")
    report.append("---")
    report.append("")

    # Recommended Budget
    report.append("## 🎯 권장 예산 (Recommended Budget)")
    report.append("")
    report.append("현재 지출 패턴을 기반으로 한 권장 예산 배분:")
    report.append("")

    for category, amount in recommended_budget.items():
        report.append(f"- **{category}**: ${amount:,.2f}")

    report.append("")
    report.append("---")
    report.append("")

    # Detailed Transaction List
    report.append("## 📝 전체 거래 내역 (Detailed Transaction List)")
    report.append("")
    report.append("| 날짜 (Date) | 내역 (Description) | 금액 (Amount) | 카테고리 (Category) |")
    report.append("|-------------|-------------------|---------------|---------------------|")

    # Sort by date
    sorted_by_date = sorted(expenses, key=lambda x: x['date'])
    for expense in sorted_by_date:
        report.append(f"| {expense['date']} | {expense['description']} | ${expense['amount']:,.2f} | {expense['category']} |")

    report.append("")
    report.append("---")
    report.append("")
    report.append("*이 보고서는 자동으로 생성되었습니다 (This report was automatically generated)*")

    return "\n".join(report)


def main():
    """Main function"""
    # Get CSV file path
    if len(sys.argv) > 1:
        csv_file = sys.argv[1]
    else:
        # Default to data/expenses.csv in the same directory as this script
        script_dir = Path(__file__).parent
        csv_file = script_dir / 'data' / 'expenses.csv'

    if not Path(csv_file).exists():
        print(f"Error: CSV file not found: {csv_file}", file=sys.stderr)
        sys.exit(1)

    # Load and analyze expenses
    expenses = load_expenses(csv_file)
    analysis = analyze_expenses(expenses)

    # Generate report
    report = generate_report(analysis, expenses)

    # Print report
    print(report)

    # Also save to file
    output_file = Path(__file__).parent / f"expense_report_{analysis['start_date'].strftime('%Y-%m')}.md"
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(report)

    print(f"\n\n✅ 보고서가 저장되었습니다: {output_file}", file=sys.stderr)


if __name__ == '__main__':
    main()
