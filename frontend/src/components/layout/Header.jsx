import { Wallet, Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary/25">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text tracking-tight">
                SmartExpense
              </h1>
              <p className="text-xs text-text-muted -mt-0.5">AI-Powered Tracker</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-text-muted">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="hidden sm:inline">Intelligent Expense Management</span>
          </div>
        </div>
      </div>
    </header>
  );
}
