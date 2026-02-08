import { ExpenseProvider } from './context/ExpenseContext';
import Header from './components/layout/Header';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <ExpenseProvider>
      <div className="min-h-screen">
        <Header />
        <Dashboard />
      </div>
    </ExpenseProvider>
  );
}
