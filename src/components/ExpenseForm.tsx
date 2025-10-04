import React, { useState, useEffect } from 'react';
import { Expense, EXPENSE_CATEGORIES } from '../types';
import { useExpenses } from '../context/ExpenseContext';

type Props = { initial?: Expense | null; onClose?: () => void };

const makeId = () => Math.random().toString(36).slice(2, 9);

const ExpenseForm: React.FC<Props> = ({ initial = null, onClose }) => {
  const isEdit = !!initial;
  const { addExpense, updateExpense } = useExpenses();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [amount, setAmount] = useState(initial?.amount ?? 0);
  const [category, setCategory] = useState(initial?.category ?? EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(
    initial?.date ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState(initial?.description ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setError(null), [title, amount]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return setError('Title is required');
    if (!amount || amount <= 0) return setError('Amount must be > 0');

    const payload: Omit<Expense, 'id'> = {
      title: title.trim(),
      amount: Number(amount),
      category,
      description: description.trim(),
      date: new Date(date).toISOString(),
    };

    try {
      setSaving(true);
      if (isEdit && initial?.id) {
        await updateExpense(initial.id, payload);
      } else {
        await addExpense(payload);
      }
      onClose?.();
    } catch (err) {
      console.error(err);
      setError('Failed to save expense');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3>{isEdit ? 'Edit Expense' : 'Add Expense'}</h3>
      {error && <div className="error">{error}</div>}

      <label>Title</label>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />

      <label>Amount</label>
      <input
        type="number"
        value={amount ?? ''}
        onChange={(e) => setAmount(Number(e.target.value))}
      />

      <label>Category</label>
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        {EXPENSE_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <label>Date</label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      <label>Description</label>
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} />

      <div style={{ display: 'flex', gap: 8 }}>
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : isEdit ? 'Update' : 'Add'}
        </button>
        {onClose && (
          <button type="button" onClick={onClose} className="muted">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ExpenseForm;
