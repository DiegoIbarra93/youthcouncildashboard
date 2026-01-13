import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Get all KPIs
router.get('/', async (req, res) => {
  try {
    const kpis = await db.allAsync('SELECT * FROM kpis ORDER BY created_at DESC');
    res.json(kpis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a single KPI
router.get('/:id', async (req, res) => {
  try {
    const kpi = await db.getAsync('SELECT * FROM kpis WHERE id = ?', req.params.id);
    if (!kpi) {
      return res.status(404).json({ error: 'KPI not found' });
    }
    res.json(kpi);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a KPI
router.post('/', async (req, res) => {
  try {
    const { goal_id, name, target_value, current_value } = req.body;
    if (!goal_id || !name) {
      return res.status(400).json({ error: 'goal_id and name are required' });
    }

    // Verify goal exists
    const goal = await db.getAsync('SELECT id FROM goals WHERE id = ?', goal_id);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    const result = await db.runAsync(
      'INSERT INTO kpis (goal_id, name, target_value, current_value) VALUES (?, ?, ?, ?)',
      goal_id,
      name,
      target_value || null,
      current_value || 0
    );
    
    const kpi = await db.getAsync('SELECT * FROM kpis WHERE id = ?', result.lastID);
    res.status(201).json(kpi);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a KPI
router.put('/:id', async (req, res) => {
  try {
    const { name, target_value, current_value } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const result = await db.runAsync(
      'UPDATE kpis SET name = ?, target_value = ?, current_value = ? WHERE id = ?',
      name,
      target_value || null,
      current_value || 0,
      req.params.id
    );
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'KPI not found' });
    }

    const kpi = await db.getAsync('SELECT * FROM kpis WHERE id = ?', req.params.id);
    res.json(kpi);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a KPI
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.runAsync('DELETE FROM kpis WHERE id = ?', req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'KPI not found' });
    }

    res.json({ message: 'KPI deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
