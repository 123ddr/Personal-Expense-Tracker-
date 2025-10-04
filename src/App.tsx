import React, { useState } from 'react';
import { ExpenseProvider } from './context/ExpenseContext';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import ExpenseFilters from './components/ExpenseFilters';
import ExpenseSummary from './components/ExpenseSummary';
import { Expense } from './types';

const App: React.FC = () => {
  const [showAdd, setShowAdd] = useState(false);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[] | null>(null);

  return (
    <ExpenseProvider>
      <div className="App container">
        <header className="header">
          <h1>Personal Expense Tracker</h1>
          <div>
            <button onClick={() => setShowAdd(true)}>+ Add Expense</button>
          </div>
        </header>

        {showAdd && (
          <div className="modal">
            <ExpenseForm onClose={() => setShowAdd(false)} />
          </div>
        )}

        <div className="grid">
          <div className="col">
            
            <ExpenseFilters onFilter={(list: Expense[]) => setFilteredExpenses(list)} />
            <ExpenseList filtered={filteredExpenses ?? undefined} />
          </div>
          <div className="col sidebar">
            <ExpenseSummary />
          </div>
        </div>
      </div>
    </ExpenseProvider>
  );
};

export default App;
