import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// Submit votes
router.post('/', async (req, res) => {
  try {
    const { sessionId, votes } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    if (!votes || !Array.isArray(votes) || votes.length !== 3) {
      return res.status(400).json({ error: 'Exactly 3 votes are required' });
    }

    // Validate ranks are 1, 2, 3
    const ranks = votes.map(v => v.rank).sort();
    if (ranks[0] !== 1 || ranks[1] !== 2 || ranks[2] !== 3) {
      return res.status(400).json({ error: 'Votes must have ranks 1, 2, and 3' });
    }

    // Validate all goal_ids exist
    for (const vote of votes) {
      const goal = await db.getAsync('SELECT id FROM goals WHERE id = ?', vote.goalId);
      if (!goal) {
        return res.status(404).json({ error: `Goal with id ${vote.goalId} not found` });
      }
    }

    // Use serialize to ensure transaction-like behavior
    await new Promise((resolve, reject) => {
      db.serialize(() => {
        // Delete existing votes for this session
        db.run('DELETE FROM votes WHERE session_id = ?', sessionId, (err) => {
          if (err) return reject(err);
          
          // Insert new votes sequentially
          let completed = 0;
          for (const vote of votes) {
            db.run(
              'INSERT INTO votes (goal_id, rank, session_id) VALUES (?, ?, ?)',
              vote.goalId,
              vote.rank,
              sessionId,
              (err) => {
                if (err) return reject(err);
                completed++;
                if (completed === votes.length) {
                  resolve();
                }
              }
            );
          }
        });
      });
    });

    res.json({ message: 'Votes submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get voting statistics
router.get('/stats', async (req, res) => {
  try {
    // Get vote counts by goal and rank
    const stats = await db.allAsync(`
      SELECT 
        g.id as goal_id,
        g.title as goal_title,
        v.rank,
        COUNT(*) as vote_count
      FROM goals g
      LEFT JOIN votes v ON g.id = v.goal_id
      GROUP BY g.id, g.title, v.rank
      ORDER BY g.id, v.rank
    `);

    // Transform to a more useful format
    const goalStats = {};
    stats.forEach(stat => {
      if (!goalStats[stat.goal_id]) {
        goalStats[stat.goal_id] = {
          goal_id: stat.goal_id,
          goal_title: stat.goal_title,
          rank1: 0,
          rank2: 0,
          rank3: 0,
          total: 0
        };
      }
      if (stat.rank === 1) goalStats[stat.goal_id].rank1 = stat.vote_count;
      if (stat.rank === 2) goalStats[stat.goal_id].rank2 = stat.vote_count;
      if (stat.rank === 3) goalStats[stat.goal_id].rank3 = stat.vote_count;
      goalStats[stat.goal_id].total += stat.vote_count;
    });

    res.json(Object.values(goalStats));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
