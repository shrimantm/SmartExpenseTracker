import { useState } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Plus, DollarSign, Tag, FileText } from 'lucide-react';

export default function ExpenseForm() {
  const { addExpense, categories } = useExpenses();
  const [form, setForm] = useState({ amount: '', category: '', description: '' });
  const [errors, setErrors] = useState({});
  const [isAdding, setIsAdding] = useState(false);

  function validate() {
    const errs = {};
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Enter a valid amount';
    if (!form.category) errs.category = 'Select a category';
    if (!form.description.trim()) errs.description = 'Enter a description';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsAdding(true);
    setTimeout(() => {
      addExpense({
        amount: parseFloat(form.amount),
        category: form.category,
        description: form.description.trim(),
      });
      setForm({ amount: '', category: '', description: '' });
      setErrors({});
      setIsAdding(false);
    }, 300);
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
          <Plus className="w-4 h-4 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-text">Add Expense</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount */}
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-text-muted mb-1.5">
            <DollarSign className="w-3.5 h-3.5" /> Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-medium">₹</span>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              className={`w-full pl-8 pr-4 py-2.5 rounded-xl border ${errors.amount ? 'border-danger ring-2 ring-danger/20' : 'border-border'} bg-surface-alt focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm`}
            />
          </div>
          {errors.amount && <p className="text-danger text-xs mt-1">{errors.amount}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-text-muted mb-1.5">
            <Tag className="w-3.5 h-3.5" /> Category
          </label>
          <select
            value={form.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className={`w-full px-4 py-2.5 rounded-xl border ${errors.category ? 'border-danger ring-2 ring-danger/20' : 'border-border'} bg-surface-alt focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm appearance-none cursor-pointer`}
          >
            <option value="">Select a category...</option>
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.icon} {cat.label}
              </option>
            ))}
          </select>
          {errors.category && <p className="text-danger text-xs mt-1">{errors.category}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-text-muted mb-1.5">
            <FileText className="w-3.5 h-3.5" /> Description
          </label>
          <input
            type="text"
            placeholder="What did you spend on?"
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className={`w-full px-4 py-2.5 rounded-xl border ${errors.description ? 'border-danger ring-2 ring-danger/20' : 'border-border'} bg-surface-alt focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm`}
          />
          {errors.description && <p className="text-danger text-xs mt-1">{errors.description}</p>}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isAdding}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-primary to-purple-600 text-white font-medium rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm cursor-pointer"
        >
          {isAdding ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {isAdding ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}
