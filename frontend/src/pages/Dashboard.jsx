import ExpenseForm from '../components/expense/ExpenseForm';
import ExpenseList from '../components/expense/ExpenseList';
import ExpenseChart from '../components/expense/ExpenseChart';
import AiAdvice from '../components/expense/AiAdvice';

export default function Dashboard() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form + AI Advice */}
        <div className="lg:col-span-4 space-y-6">
          <ExpenseForm />
          <AiAdvice />
        </div>

        {/* Right Column: Chart + Expense List */}
        <div className="lg:col-span-8 space-y-6">
          <ExpenseChart />
          <ExpenseList />
        </div>
      </div>
    </main>
  );
}
