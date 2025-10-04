import React, { useState, useEffect } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { EXPENSE_CATEGORIES } from '../types';

const ExpenseFilters: React.FC<{ onFilter: (list: any[]) => void }> = ({ onFilter }) => {
  const { state } = useExpenses();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const applyFilters = () => {
    let list = [...state.expenses];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((e) => e.title.toLowerCase().includes(q) || (e.description || '').toLowerCase().includes(q));
    }
    if (category !== 'All') list = list.filter((e) => e.category === category);
    if (from) list = list.filter((e) => new Date(e.date) >= new Date(from));
    if (to) list = list.filter((e) => new Date(e.date) <= new Date(to));

    onFilter(list);
  };

  const reset = () => {
    setQuery('');
    setCategory('All');
    setFrom('');
    setTo('');
    onFilter(state.expenses);
  };

  useEffect(() => reset(), [state.expenses]);

  return (
    <div className="card filters">
      <input placeholder="Search title or description" value={query} onChange={(e) => setQuery(e.target.value)} />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="All">All Categories</option>
        {EXPENSE_CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <label>From</label>
      <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
      <label>To</label>
      <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={applyFilters}>Apply</button>
        <button onClick={reset} className="muted">Reset</button>
      </div>
    </div>
  );
};

export default ExpenseFilters;
