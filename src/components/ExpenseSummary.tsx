import React, { useMemo } from 'react';
import { useExpenses } from '../context/ExpenseContext';

const ExpenseSummary: React.FC = () => {
  const { state } = useExpenses();

  const total = useMemo(() => state.expenses.reduce((s, e) => s + e.amount, 0), [state.expenses]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    state.expenses.forEach((e) => map.set(e.category, (map.get(e.category) || 0) + e.amount));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [state.expenses]);

  return (
    <div className="card summary">
      <h3>Summary</h3>
      <div>Total: <strong>{total.toFixed(2)}</strong></div>
      <div className="category-list">
        {byCategory.map(([cat, amt]) => (
          <div key={cat} className="category-item">
            <span>{cat}</span>
            <span>{amt.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpenseSummary;