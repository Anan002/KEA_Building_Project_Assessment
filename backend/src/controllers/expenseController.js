import { pool } from '../config/db.js';

const expenseController = {
  addExpense: async (req, res, next) => {
    try {
      const { project_id, description, amount, category } = req.body;

      if (!project_id || !description || !amount || !category) {
        return res.status(400).json({ message: 'All fields required' });
      }

      const result = await pool.query(
        `INSERT INTO expenses (project_id, description, amount, category)
         VALUES ($1,$2,$3,$4)
         RETURNING *`,
        [project_id, description, amount, category]
      );

      res.status(201).json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },

  updateExpense: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { description, amount, category } = req.body;

      const result = await pool.query(
        `UPDATE expenses
         SET description=$1, amount=$2, category=$3
         WHERE id=$4
         RETURNING *`,
        [description, amount, category, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      res.json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  },

  deleteExpense: async (req, res, next) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `DELETE FROM expenses WHERE id=$1 RETURNING *`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Expense not found' });
      }

      res.json({ message: 'Expense deleted' });
    } catch (err) {
      next(err);
    }
  }
};

export default expenseController;
