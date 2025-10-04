import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Expense } from '../types';

type State = {
  expenses: Expense[];
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: State = { expenses: [], loading: false, error: null };

const ExpenseContext = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (id: string, expense: Omit<Expense, 'id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
}>({
  state: initialState,
  dispatch: () => null,
  addExpense: async () => {},
  updateExpense: async () => {},
  deleteExpense: async () => {},
});

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload, loading: false };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.payload) };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load expenses on mount
  useEffect(() => {
    const fetchExpenses = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const res = await fetch('http://localhost:4001/expenses');
        if (!res.ok) throw new Error('Network response was not ok');
        const result = await res.json();
        dispatch({ type: 'SET_EXPENSES', payload: result.data }); // use result.data
      } catch (err) {
        console.error(err);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load expenses' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    fetchExpenses();
  }, []);

  // Add expense
  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const res = await fetch('http://localhost:4001/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense),
      });
      if (!res.ok) throw new Error('Failed to add expense');
      const result = await res.json();
      dispatch({ type: 'ADD_EXPENSE', payload: result.data });
    } catch (err) {
      console.error(err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to add expense' });
    }
  };

  // Update expense
  const updateExpense = async (id: string, expense: Omit<Expense, 'id'>) => {
    try {
      const res = await fetch(`http://localhost:4001/expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense),
      });
      if (!res.ok) throw new Error('Failed to update expense');
      const result = await res.json();
      dispatch({ type: 'UPDATE_EXPENSE', payload: result.data });
    } catch (err) {
      console.error(err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update expense' });
    }
  };

  // Delete expense
  const deleteExpense = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:4001/expenses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete expense');
      await res.json();
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
    } catch (err) {
      console.error(err);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to delete expense' });
    }
  };

  return (
    <ExpenseContext.Provider value={{ state, dispatch, addExpense, updateExpense, deleteExpense }}>
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => useContext(ExpenseContext);
