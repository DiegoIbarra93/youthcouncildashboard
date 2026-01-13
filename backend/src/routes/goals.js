import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get all goals
router.get('/', async (req, res) => {
  try {
    const goals = await db.allAsync('SELECT * FROM goals ORDER BY created_at DESC');
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single goal
router.get('/:id', async (req, res) => {
  try {
    const goal = await db.getAsync('SELECT * FROM goals WHERE id = ?', req.params.id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a goal
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await db.runAsync(
      'INSERT INTO goals (title, description) VALUES (?, ?)',
      title,
      description || null
    );
    
    const goal = await db.getAsync('SELECT * FROM goals WHERE id = ?', result.lastID);
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a goal
router.put('/:id', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await db.runAsync(
      'UPDATE goals SET title = ?, description = ? WHERE id = ?',
      title,
      description || null,
      req.params.id
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const goal = await db.getAsync('SELECT * FROM goals WHERE id = ?', req.params.id);
    res.json(goal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a goal
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.runAsync('DELETE FROM goals WHERE id = ?', req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get KPIs for a goal
router.get('/:id/kpis', async (req, res) => {
  try {
    const kpis = await db.allAsync(
      'SELECT * FROM kpis WHERE goal_id = ? ORDER BY created_at DESC',
      req.params.id
    );
    res.json(kpis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
