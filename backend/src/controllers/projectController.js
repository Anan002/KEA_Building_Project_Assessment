import { pool } from '../config/db.js';

const projectController = {
createProject: async (req, res, next) => {
  try {
    const { name, client_name, estimated_budget, mobile_number, expected_closing_date } = req.body;

    console.log('📥 Received request body:', req.body);

    // Validate required fields
    if (!name || !client_name || !estimated_budget || !mobile_number) {
      console.log('❌ Missing required fields:', { 
        name: !!name, 
        client_name: !!client_name, 
        estimated_budget: !!estimated_budget, 
        mobile_number: !!mobile_number 
      });
      return res.status(400).json({ message: 'Name, client name, estimated budget, and mobile number are required fields' });
    }

    // Validate closing date if provided (optional field)
    if (expected_closing_date) {
      const closingDate = new Date(expected_closing_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (closingDate < today) {
        return res.status(400).json({ message: 'Expected closing date cannot be in the past' });
      }
    }

    console.log('📤 Inserting into database:', {
      name,
      client_name,
      estimated_budget,
      mobile_number,
      expected_closing_date: expected_closing_date || null
    });

    // Update the query to include expected_closing_date
    const result = await pool.query(
      `INSERT INTO projects (name, client_name, estimated_budget, mobile_number, expected_closing_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, client_name, estimated_budget, mobile_number, expected_closing_date || null]
    );

    console.log('✅ Database insert result:', result.rows[0]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('❌ Database error:', {
      message: err.message,
      code: err.code,
      detail: err.detail,
      constraint: err.constraint
    });
    next(err);
  }
},

  getAllProjects: async (req, res, next) => {
    try {
      const result = await pool.query(`
        SELECT p.*,
               COALESCE(SUM(e.amount),0) AS total_expenses,
               (p.estimated_budget - COALESCE(SUM(e.amount),0)) AS remaining_budget
        FROM projects p
        LEFT JOIN expenses e ON p.id = e.project_id
        GROUP BY p.id
        ORDER BY p.created_at DESC
      `);

      res.json(result.rows);
    } catch (err) {
      next(err);
    }
  },

  getProjectWithExpenses: async (req, res, next) => {
    try {
      const { id } = req.params;

      const project = await pool.query(`
        SELECT p.*,
               COALESCE(SUM(e.amount),0) AS total_expenses,
               (p.estimated_budget - COALESCE(SUM(e.amount),0)) AS remaining_budget
        FROM projects p
        LEFT JOIN expenses e ON p.id = e.project_id
        WHERE p.id = $1
        GROUP BY p.id
      `, [id]);

      if (project.rows.length === 0) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const expenses = await pool.query(
        `SELECT * FROM expenses WHERE project_id = $1 ORDER BY created_at DESC`,
        [id]
      );

      res.json({
        ...project.rows[0],
        expenses: expenses.rows
      });
    } catch (err) {
      next(err);
    }
  },

  // Updated delete project method - manually delete expenses first, then project
  deleteProject: async (req, res, next) => {
    const client = await pool.connect();
    
    try {
      const { id } = req.params;

      // Start transaction
      await client.query('BEGIN');

      // First check if project exists
      const projectCheck = await client.query(
        'SELECT id, name FROM projects WHERE id = $1',
        [id]
      );

      if (projectCheck.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Project not found' });
      }

      const projectName = projectCheck.rows[0].name;

      // Step 1: Delete all expenses related to the project
      const deletedExpenses = await client.query(
        'DELETE FROM expenses WHERE project_id = $1 RETURNING *',
        [id]
      );

      // Step 2: Delete the project itself
      const deletedProject = await client.query(
        'DELETE FROM projects WHERE id = $1 RETURNING *',
        [id]
      );

      // Commit transaction
      await client.query('COMMIT');

      res.json({ 
        message: 'Project and associated expenses deleted successfully',
        project: deletedProject.rows[0],
        expenses_deleted: deletedExpenses.rowCount,
        project_name: projectName
      });

    } catch (err) {
      // Rollback in case of error
      await client.query('ROLLBACK');
      next(err);
    } finally {
      // Release client back to pool
      client.release();
    }
  },

  // Optional: Update project method if needed
  updateProject: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { name, client_name, estimated_budget } = req.body;

      // Check if project exists
      const projectCheck = await pool.query(
        'SELECT id FROM projects WHERE id = $1',
        [id]
      );

      if (projectCheck.rows.length === 0) {
        return res.status(404).json({ message: 'Project not found' });
      }

      // Build dynamic update query
      const updates = [];
      const values = [];
      let paramCount = 1;

      if (name) {
        updates.push(`name = $${paramCount}`);
        values.push(name);
        paramCount++;
      }

      if (client_name) {
        updates.push(`client_name = $${paramCount}`);
        values.push(client_name);
        paramCount++;
      }

      if (estimated_budget) {
        updates.push(`estimated_budget = $${paramCount}`);
        values.push(estimated_budget);
        paramCount++;
      }

      // Add updated_at timestamp
      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      if (updates.length === 0) {
        return res.status(400).json({ message: 'No fields to update' });
      }

      values.push(id);
      
      const query = `
        UPDATE projects 
        SET ${updates.join(', ')} 
        WHERE id = $${paramCount} 
        RETURNING *
      `;

      const result = await pool.query(query, values);

      res.json(result.rows[0]);
    } catch (err) {
      next(err);
    }
  }  
};

export default projectController;
