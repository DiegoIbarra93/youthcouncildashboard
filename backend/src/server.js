import express from 'express';
import dotenv from 'dotenv';
import corsMiddleware from './middleware/cors.js';
import goalsRouter from './routes/goals.js';
import kpisRouter from './routes/kpis.js';
import votesRouter from './routes/votes.js';
import './db/database.js'; // Initialize database

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(corsMiddleware);
app.use(express.json());

// Routes
app.use('/api/goals', goalsRouter);
app.use('/api/kpis', kpisRouter);
app.use('/api/votes', votesRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
