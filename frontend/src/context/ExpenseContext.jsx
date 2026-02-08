import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import axios from 'axios';

const API_URL = '/api/expenses';

const ExpenseContext = createContext(null);

const CATEGORIES = [
  { value: 'food', label: 'Food & Dining', icon: '🍔', color: '#ef4444' },
  { value: 'transport', label: 'Transportation', icon: '🚗', color: '#f59e0b' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️', color: '#8b5cf6' },
  { value: 'bills', label: 'Bills & Utilities', icon: '💡', color: '#3b82f6' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬', color: '#ec4899' },
  { value: 'health', label: 'Health & Fitness', icon: '💊', color: '#22c55e' },
  { value: 'education', label: 'Education', icon: '📚', color: '#06b6d4' },
  { value: 'other', label: 'Other', icon: '📦', color: '#64748b' },
];

const initialState = {
  expenses: [],
  isLoading: true,
  error: null,
  aiAdvice: null,
  isLoadingAdvice: false,
  aiError: null,
};

function expenseReducer(state, action) {
  switch (action.type) {
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload, isLoading: false, error: null };
    case 'SET_LOADING':
      return { ...state, isLoading: true, error: null };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [action.payload, ...state.expenses],
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((e) => e._id !== action.payload),
      };
    case 'SET_AI_LOADING':
      return { ...state, isLoadingAdvice: true, aiError: null };
    case 'SET_AI_ADVICE':
      return { ...state, aiAdvice: action.payload, isLoadingAdvice: false };
    case 'SET_AI_ERROR':
      return { ...state, aiError: action.payload, isLoadingAdvice: false };
    case 'CLEAR_AI_ADVICE':
      return { ...state, aiAdvice: null, aiError: null };
    default:
      return state;
  }
}

export function ExpenseProvider({ children }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  // Fetch expenses from backend on mount
  const fetchExpenses = useCallback(async () => {
    dispatch({ type: 'SET_LOADING' });
    try {
      const { data } = await axios.get(API_URL);
      dispatch({ type: 'SET_EXPENSES', payload: data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.response?.data?.message || 'Failed to fetch expenses' });
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Add expense via POST to backend
  const addExpense = useCallback(async (expense) => {
    try {
      const { data } = await axios.post(API_URL, {
        amount: expense.amount,
        category: expense.category,
        description: expense.description,
      });
      dispatch({ type: 'ADD_EXPENSE', payload: data });
    } catch (err) {
      console.error('Failed to add expense:', err.response?.data?.message || err.message);
    }
  }, []);

  // Delete expense via DELETE to backend
  const deleteExpense = useCallback(async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      dispatch({ type: 'DELETE_EXPENSE', payload: id });
    } catch (err) {
      console.error('Failed to delete expense:', err.response?.data?.message || err.message);
    }
  }, []);

  // Get AI advice from backend
  const getAIAdvice = useCallback(async () => {
    if (state.expenses.length === 0) {
      dispatch({ type: 'SET_AI_ERROR', payload: 'Add some expenses first to get AI-powered advice.' });
      return;
    }
    dispatch({ type: 'SET_AI_LOADING' });
    try {
      const { data } = await axios.post(`${API_URL}/ai-advice`);
      dispatch({ type: 'SET_AI_ADVICE', payload: data.advice });
    } catch (err) {
      dispatch({ type: 'SET_AI_ERROR', payload: err.response?.data?.message || 'Failed to generate advice. Please try again.' });
    }
  }, [state.expenses]);

  const clearAdvice = useCallback(() => {
    dispatch({ type: 'CLEAR_AI_ADVICE' });
  }, []);

  const value = {
    ...state,
    categories: CATEGORIES,
    addExpense,
    deleteExpense,
    getAIAdvice,
    clearAdvice,
    refetchExpenses: fetchExpenses,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider');
  return ctx;
}
