import { useExpenses } from '../../context/ExpenseContext';
import { Bot, Sparkles, X, AlertCircle, RefreshCw } from 'lucide-react';

export default function AiAdvice() {
  const { aiAdvice, isLoadingAdvice, aiError, getAIAdvice, clearAdvice } = useExpenses();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-purple-200 rounded-lg flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-text">AI Financial Advisor</h2>
        </div>
        {aiAdvice && (
          <button
            onClick={clearAdvice}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text hover:bg-surface-alt transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* No advice yet */}
      {!aiAdvice && !isLoadingAdvice && !aiError && (
        <div className="text-center py-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary/10 to-purple-100 rounded-2xl flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-base font-medium text-text mb-1">Get Smart Insights</h3>
          <p className="text-sm text-text-muted mb-5 max-w-xs mx-auto">
            Let AI analyze your spending patterns and provide personalized financial advice.
          </p>
          <button
            onClick={getAIAdvice}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-purple-600 text-white font-medium rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25 text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Get AI Advice
          </button>
        </div>
      )}

      {/* Loading */}
      {isLoadingAdvice && (
        <div className="text-center py-8">
          <div className="w-12 h-12 mx-auto mb-3 relative">
            <div className="absolute inset-0 border-3 border-primary/20 rounded-full" />
            <div className="absolute inset-0 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-sm font-medium text-text">Analyzing your expenses...</p>
          <p className="text-xs text-text-muted mt-1">AI is reviewing your spending patterns</p>
        </div>
      )}

      {/* Error */}
      {aiError && (
        <div className="bg-danger/5 border border-danger/20 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-danger">{aiError}</p>
              <button
                onClick={getAIAdvice}
                className="inline-flex items-center gap-1.5 mt-2 text-sm text-primary hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advice content */}
      {aiAdvice && (
        <div className="space-y-3">
          <div className="bg-gradient-to-br from-surface-alt to-primary/5 rounded-xl p-4 text-sm leading-relaxed text-text">
            {aiAdvice.split('\n').map((line, i) => {
              if (!line.trim()) return <br key={i} />;
              // Bold markers
              const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
              return (
                <p
                  key={i}
                  className={line.startsWith('•') ? 'pl-2 py-0.5' : 'py-0.5'}
                  dangerouslySetInnerHTML={{ __html: formatted }}
                />
              );
            })}
          </div>
          <button
            onClick={getAIAdvice}
            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary-dark font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Advice
          </button>
        </div>
      )}
    </div>
  );
}
