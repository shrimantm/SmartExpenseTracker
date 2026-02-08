import express from 'express';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  getAiAdvice,
} from '../controllers/expenseController.js';

const router = express.Router();

// Summary & AI routes (must be before /:id to avoid conflicts)
router.get('/summary', getExpenseSummary);
router.post('/ai-advice', getAiAdvice);

router.route('/').get(getExpenses).post(createExpense);
router.route('/:id').put(updateExpense).delete(deleteExpense);

export default router;
