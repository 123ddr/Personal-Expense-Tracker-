import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import ExpenseForm from './ExpenseForm';
import { Expense } from '../types';

interface ExpenseListProps {
  filtered?: Expense[]; // make filtered optional
}

const ExpenseList: React.FC<ExpenseListProps> = ({ filtered }) => {
  const { state, deleteExpense } = useExpenses();
  const [editing, setEditing] = useState<Expense | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const list = filtered ?? state.expenses;

  const handleDelete = async (id: string) => {
    await deleteExpense(id);
    setConfirmDeleteId(null);
  };

  if (state.loading) return <div className="card">Loading...</div>;
  if (state.error) return <div className="card error">{state.error}</div>;

  return (
    <div className="card">
      <h3>Expenses ({list.length})</h3>
      {list.length === 0 ? (
        <div>No expenses found</div>
      ) : (
        <table className="expense-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id}>
                <td>{e.title ?? '-'}</td>
                <td>{typeof e.amount === 'number' ? e.amount.toFixed(2) : '0.00'}</td>
                <td>{e.category ?? '-'}</td>
                <td>{e.date ? new Date(e.date).toLocaleDateString() : '-'}</td>
                <td>
                  <button onClick={() => setEditing(e)}>Edit</button>
                  <button onClick={() => setConfirmDeleteId(e.id)} className="danger">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editing && (
        <div className="modal">
          <ExpenseForm initial={editing} onClose={() => setEditing(null)} />
        </div>
      )}

      {confirmDeleteId && (
        <div className="modal small">
          <div className="card">
            <p>Are you sure you want to delete this expense?</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleDelete(confirmDeleteId)}>Yes, Delete</button>
              <button onClick={() => setConfirmDeleteId(null)} className="muted">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseList;
