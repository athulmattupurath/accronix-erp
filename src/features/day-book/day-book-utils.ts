import type { DayBookEntry } from './day-book-api';

export type DayBookGroup = {
  date: string;
  expenses: DayBookEntry[];
  incomes: DayBookEntry[];
  totalExpense: number;
  totalIncome: number;
  balance: number;
  createdByNames: string[];
};

function toAmount(value: string) {
  return Number(value || 0);
}

function isExpense(entry: DayBookEntry) {
  return entry.voucherType === 'Payment';
}

export function buildGroups(entries: DayBookEntry[]) {
  const grouped = new Map<string, DayBookGroup>();

  entries.forEach((entry) => {
    const current: DayBookGroup =
      grouped.get(entry.entryDate) ??
      {
        date: entry.entryDate,
        expenses: [],
        incomes: [],
        totalExpense: 0,
        totalIncome: 0,
        balance: 0,
        createdByNames: [],
      };

    if (!current.createdByNames.includes(entry.createdBy.fullName)) {
      current.createdByNames.push(entry.createdBy.fullName);
    }

    if (isExpense(entry)) {
      current.expenses.push(entry);
      current.totalExpense += toAmount(entry.amount);
    } else {
      current.incomes.push(entry);
      current.totalIncome += toAmount(entry.amount);
    }

    current.balance = current.totalIncome - current.totalExpense;
    grouped.set(entry.entryDate, current);
  });

  return Array.from(grouped.values()).sort((left, right) => right.date.localeCompare(left.date));
}

export function currency(value: number) {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'SAR' });
}

function csvEscape(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function downloadCsvGroup(group: DayBookGroup) {
  const maxRows = Math.max(group.expenses.length, group.incomes.length);
  const lines = [
    ['Day Book', group.date, '', ''],
    ['Expense Particulars', 'Expense Amount', 'Income Particulars', 'Income Amount'],
  ];

  for (let index = 0; index < maxRows; index += 1) {
    const expense = group.expenses[index];
    const income = group.incomes[index];
    lines.push([
      expense?.accountHead ?? '',
      expense?.amount ?? '',
      income?.accountHead ?? '',
      income?.amount ?? '',
    ]);
  }

  lines.push(['Total Expense', group.totalExpense.toFixed(2), 'Total Income', group.totalIncome.toFixed(2)]);
  lines.push(['', '', 'Balance', group.balance.toFixed(2)]);

  const csv = lines.map((line) => line.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `day-book-${group.date}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function buildPrintableHtml(group: DayBookGroup) {
  const maxRows = Math.max(group.expenses.length, group.incomes.length, 8);
  const rows = Array.from({ length: maxRows }, (_, index) => ({
    expense: group.expenses[index] ?? null,
    income: group.incomes[index] ?? null,
  }));
  return `
    <html>
      <head>
        <title>Day Book ${group.date}</title>
        <style>
          @page { size: A4 portrait; margin: 14mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            color: #172033;
            font-family: "Georgia", "Times New Roman", serif;
            background: #f5f1e8;
          }
          .page {
            border: 1px solid #c7bba7;
            background: linear-gradient(180deg, #fffdfa 0%, #fffefc 100%);
            padding: 18px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: end;
            gap: 16px;
            margin-bottom: 16px;
            padding-bottom: 12px;
            border-bottom: 2px solid #d6c8b2;
          }
          .brand {
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .eyebrow {
            font-size: 11px;
            letter-spacing: 0.22em;
            text-transform: uppercase;
            color: #8b6b3f;
          }
          .title {
            font-size: 32px;
            font-weight: 700;
            line-height: 1;
          }
          .meta {
            text-align: right;
            font-family: Arial, sans-serif;
          }
          .meta-label {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.14em;
            color: #7c8799;
          }
          .meta-value {
            margin-top: 4px;
            font-size: 18px;
            font-weight: 700;
          }
          .summary {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            margin-bottom: 16px;
            font-family: Arial, sans-serif;
          }
          .summary-card {
            border: 1px solid #ddd3c4;
            border-radius: 14px;
            padding: 12px 14px;
            background: #fff;
          }
          .summary-label {
            font-size: 11px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #7c8799;
          }
          .summary-value {
            margin-top: 8px;
            font-size: 22px;
            font-weight: 700;
          }
          .expense-total .summary-value { color: #b42318; }
          .income-total .summary-value { color: #027a48; }
          .balance-total .summary-value { color: #9a3412; }
          table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          th, td { border: 1px solid #30261a; padding: 9px 10px; font-size: 14px; }
          th { background: #f6efe4; }
          .expense-head {
            background: linear-gradient(180deg, #ffe4b3 0%, #ffd18a 100%);
            font-size: 16px;
          }
          .income-head {
            background: linear-gradient(180deg, #daf5d9 0%, #bfe9bd 100%);
            font-size: 16px;
          }
          .column-head {
            background: #fbf7f1;
            color: #5b6472;
            font-style: italic;
          }
          .amount { text-align: right; font-variant-numeric: tabular-nums; }
          .empty-row td { height: 38px; }
          .footer-row-label {
            font-weight: 700;
          }
          .total-expense {
            background: #b7e3a1;
            font-weight: 700;
          }
          .total-income {
            background: #efebe5;
            font-weight: 700;
          }
          .balance {
            background: #c8f0c3;
            font-weight: 700;
          }
          .footer-note {
            margin-top: 12px;
            font-family: Arial, sans-serif;
            font-size: 12px;
            color: #667085;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="brand">
              <div class="eyebrow">Daily Accounting Report</div>
              <div class="title">Day Book</div>
            </div>
            <div class="meta">
              <div class="meta-label">Entry Date</div>
              <div class="meta-value">${group.date}</div>
            </div>
          </div>

          <div class="summary">
            <div class="summary-card expense-total">
              <div class="summary-label">Total Expense</div>
              <div class="summary-value">${currency(group.totalExpense)}</div>
            </div>
            <div class="summary-card income-total">
              <div class="summary-label">Total Income</div>
              <div class="summary-value">${currency(group.totalIncome)}</div>
            </div>
            <div class="summary-card balance-total">
              <div class="summary-label">Closing Balance</div>
              <div class="summary-value">${currency(group.balance)}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th class="expense-head" colspan="2">Expense</th>
                <th class="income-head" colspan="2">Income</th>
              </tr>
              <tr>
                <th class="column-head">Particulars</th>
                <th class="column-head amount">Amount</th>
                <th class="column-head">Particulars</th>
                <th class="column-head amount">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  ({ expense, income }) => `
                    <tr class="${expense || income ? '' : 'empty-row'}">
                      <td>${expense?.accountHead ?? ''}</td>
                      <td class="amount">${expense ? Number(expense.amount).toFixed(2) : ''}</td>
                      <td>${income?.accountHead ?? ''}</td>
                      <td class="amount">${income ? Number(income.amount).toFixed(2) : ''}</td>
                    </tr>
                  `,
                )
                .join('')}
              <tr>
                <td class="footer-row-label">Total Expense</td>
                <td class="amount total-expense">${group.totalExpense.toFixed(2)}</td>
                <td class="footer-row-label">Total Income</td>
                <td class="amount total-income">${group.totalIncome.toFixed(2)}</td>
              </tr>
              <tr>
                <td colspan="2"></td>
                <td class="footer-row-label">Balance</td>
                <td class="amount balance">${group.balance.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer-note">Prepared from the accounting day book module</div>
        </div>
      </body>
    </html>
  `;
}

export function exportPdfGroup(group: DayBookGroup) {
  const printWindow = window.open('', '_blank', 'width=1100,height=800');

  if (!printWindow) {
    return;
  }

  const html = buildPrintableHtml(group);

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

export function printGroup(group: DayBookGroup) {
  exportPdfGroup(group);
}
