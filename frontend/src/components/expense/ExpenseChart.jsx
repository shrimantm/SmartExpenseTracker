import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useExpenses } from '../../context/ExpenseContext';
import { TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function ExpenseChart() {
  const { expenses, categories } = useExpenses();

  const chartData = useMemo(() => {
    const byCategory = {};
    expenses.forEach((e) => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    });
    return Object.entries(byCategory)
      .map(([key, value]) => {
        const cat = categories.find((c) => c.value === key);
        return {
          name: cat?.label || key,
          value: parseFloat(value.toFixed(2)),
          color: cat?.color || '#64748b',
          icon: cat?.icon || '📦',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [expenses, categories]);

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const stats = useMemo(() => {
    if (expenses.length === 0) return { avg: 0, highest: 0, count: 0 };
    return {
      avg: total / expenses.length,
      highest: Math.max(...expenses.map((e) => e.amount)),
      count: expenses.length,
    };
  }, [expenses, total]);

  if (expenses.length === 0) return null;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-border text-sm">
          <p className="font-medium">{data.icon} {data.name}</p>
          <p className="text-text-muted">₹{data.value.toFixed(2)} ({((data.value / total) * 100).toFixed(0)}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-success" />
        </div>
        <h2 className="text-lg font-semibold text-text">Overview</h2>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-surface-alt rounded-xl p-3 text-center">
          <p className="text-xs text-text-muted">Total</p>
          <p className="text-lg font-bold text-text">₹{total.toFixed(2)}</p>
        </div>
        <div className="bg-surface-alt rounded-xl p-3 text-center">
          <p className="text-xs text-text-muted">Average</p>
          <p className="text-lg font-bold text-text">₹{stats.avg.toFixed(2)}</p>
        </div>
        <div className="bg-surface-alt rounded-xl p-3 text-center">
          <p className="text-xs text-text-muted">Highest</p>
          <p className="text-lg font-bold text-text">₹{stats.highest.toFixed(2)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-48 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="space-y-2">
        {chartData.map((item) => {
          const pct = ((item.value / total) * 100).toFixed(0);
          return (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-text-muted">{item.icon} {item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-text">₹{item.value.toFixed(2)}</span>
                <span className="text-xs text-text-muted w-8 text-right">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
