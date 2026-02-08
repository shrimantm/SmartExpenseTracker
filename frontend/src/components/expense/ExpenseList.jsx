import { useExpenses } from '../../context/ExpenseContext';
import { Trash2, Receipt, CalendarDays } from 'lucide-react';

export default function ExpenseList() {
  const { expenses, categories, deleteExpense } = useExpenses();

  function getCategoryInfo(value) {
    return categories.find((c) => c.value === value) || categories[categories.length - 1];
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-border p-8 text-center">
        <Receipt className="w-12 h-12 text-text-muted/40 mx-auto mb-3" />
        <h3 className="text-base font-medium text-text-muted">No expenses yet</h3>
        <p className="text-sm text-text-muted/70 mt-1">Add your first expense to start tracking</p>
      </div>
    );
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-info/10 rounded-lg flex items-center justify-center">
            <Receipt className="w-4 h-4 text-info" />
          </div>
          <h2 className="text-lg font-semibold text-text">Expenses</h2>
          <span className="text-xs bg-surface-alt text-text-muted px-2 py-0.5 rounded-full font-medium">
            {expenses.length}
          </span>
        </div>
        <div className="text-right">
          <p className="text-xs text-text-muted">Total</p>
          <p className="text-lg font-bold text-text">₹{total.toFixed(2)}</p>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-border max-h-[440px] overflow-y-auto">
        {expenses.map((expense) => {
          const cat = getCategoryInfo(expense.category);
          return (
            <div
              key={expense._id}
              className="px-6 py-3.5 flex items-center gap-4 hover:bg-surface-alt/60 transition-colors group"
            >
              {/* Category Icon */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                style={{ backgroundColor: `${cat.color}15` }}
              >
                {cat.icon}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">{expense.description}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                  >
                    {cat.label}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-text-muted">
                    <CalendarDays className="w-3 h-3" />
                    {new Date(expense.date).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Amount & Delete */}
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-bold text-text">₹{expense.amount.toFixed(2)}</span>
                <button
                  onClick={() => deleteExpense(expense._id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted/50 hover:text-danger hover:bg-danger/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  title="Delete expense"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
