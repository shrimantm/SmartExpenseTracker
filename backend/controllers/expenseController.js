import axios from 'axios';
import Expense from '../models/Expense.js';

// @desc    Get all expenses
// @route   GET /api/expenses
export const getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new expense
// @route   POST /api/expenses
export const createExpense = async (req, res, next) => {
  try {
    const { amount, category, description } = req.body;

    const expense = await Expense.create({
      amount,
      category,
      description,
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an expense
// @route   PUT /api/expenses/:id
export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    const { amount, category, description } = req.body;

    expense.amount = amount ?? expense.amount;
    expense.category = category ?? expense.category;
    expense.description = description ?? expense.description;

    const updated = await expense.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an expense
// @route   DELETE /api/expenses/:id
export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    await expense.deleteOne();
    res.json({ message: 'Expense removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Get total expenses and category-wise summary
// @route   GET /api/expenses/summary
export const getExpenseSummary = async (req, res, next) => {
  try {
    const expenses = await Expense.find();

    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const count = expenses.length;

    // Category-wise breakdown
    const categoryMap = {};
    expenses.forEach((e) => {
      if (!categoryMap[e.category]) {
        categoryMap[e.category] = { total: 0, count: 0 };
      }
      categoryMap[e.category].total += e.amount;
      categoryMap[e.category].count += 1;
    });

    const categories = Object.entries(categoryMap).map(([name, data]) => ({
      category: name,
      total: Math.round(data.total * 100) / 100,
      count: data.count,
      percentage: Math.round((data.total / total) * 10000) / 100,
    }));

    // Sort by total descending
    categories.sort((a, b) => b.total - a.total);

    res.json({
      totalExpenses: Math.round(total * 100) / 100,
      transactionCount: count,
      averageExpense: count > 0 ? Math.round((total / count) * 100) / 100 : 0,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AI-powered spending advice
// @route   POST /api/expenses/ai-advice
export const getAiAdvice = async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });

    if (expenses.length === 0) {
      return res.json({ advice: 'No expenses found. Start tracking your spending to get AI-powered advice!' });
    }

    // Build summary for the AI prompt
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryMap = {};
    expenses.forEach((e) => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });

    const breakdown = Object.entries(categoryMap)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, amt]) => `${cat}: ₹${amt.toFixed(2)} (${((amt / total) * 100).toFixed(1)}%)`)
      .join('\n');

    const prompt = `You are a smart personal finance advisor. Analyze the following expense data and provide actionable, specific advice to help the user save money and budget better. Use ₹ (Indian Rupees) for currency.

**Expense Summary:**
- Total Spending: ₹${total.toFixed(2)}
- Number of Transactions: ${expenses.length}
- Average per Transaction: ₹${(total / expenses.length).toFixed(2)}

**Category Breakdown:**
${breakdown}

**Recent Expenses (last 5):**
${expenses.slice(0, 5).map((e) => `- ₹${e.amount.toFixed(2)} on ${e.category}: "${e.description}" (${new Date(e.date).toLocaleDateString()})`).join('\n')}

Provide:
1. A brief overall assessment (2 sentences)
2. Top 3 specific saving tips based on spending patterns
3. One category where they could cut back the most
4. A monthly budget recommendation

Keep the response concise, friendly, and practical.`;

    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
      // Fallback: generate basic advice without AI
      return res.json({
        advice: generateFallbackAdvice(total, categoryMap, expenses.length),
        source: 'local',
      });
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      }
    );

    const aiText =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Unable to generate advice at this time.';

    res.json({ advice: aiText, source: 'gemini' });
  } catch (error) {
    // If AI API fails, return fallback advice
    if (error.response || error.code === 'ECONNABORTED') {
      try {
        const expenses = await Expense.find();
        const total = expenses.reduce((sum, e) => sum + e.amount, 0);
        const categoryMap = {};
        expenses.forEach((e) => {
          categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
        });
        return res.json({
          advice: generateFallbackAdvice(total, categoryMap, expenses.length),
          source: 'local',
          note: 'AI service unavailable, showing local analysis.',
        });
      } catch (fallbackError) {
        return next(fallbackError);
      }
    }
    next(error);
  }
};

// Fallback advice generator when AI API is unavailable
function generateFallbackAdvice(total, categoryMap, count) {
  const lines = [];
  const sorted = Object.entries(categoryMap).sort(([, a], [, b]) => b - a);
  const topCategory = sorted[0];

  lines.push(`📊 **Total Spending:** ₹${total.toFixed(2)} across ${count} transactions.`);
  lines.push('');

  if (topCategory) {
    const pct = ((topCategory[1] / total) * 100).toFixed(0);
    lines.push(`🏷️ **Top Category:** ${topCategory[0]} at ₹${topCategory[1].toFixed(2)} (${pct}% of total).`);
    lines.push('');
  }

  lines.push('💡 **Recommendations:**');
  lines.push('');

  if (categoryMap.food > total * 0.3) {
    lines.push('• 🍔 Food is over 30% of spending. Try meal prepping to cut costs by up to 40%.');
  }
  if (categoryMap.entertainment > total * 0.2) {
    lines.push('• 🎬 Entertainment is high. Review subscriptions for unused services.');
  }
  if (categoryMap.shopping > total * 0.25) {
    lines.push('• 🛍️ Shopping is significant. Try a 24-hour rule before non-essential purchases.');
  }
  if (categoryMap.transport > total * 0.2) {
    lines.push('• 🚗 Transport costs are notable. Consider carpooling or public transit.');
  }

  if (lines.length <= 5) {
    lines.push('• ✅ Your spending looks balanced. Keep tracking to identify long-term trends!');
  }

  lines.push('');
  lines.push(`💰 **Suggested Monthly Budget:** ₹${(total * 0.9).toFixed(2)} (10% reduction target).`);

  return lines.join('\n');
}
