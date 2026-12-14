require('dotenv').config();

const cors = require('cors');
const express = require('express');
const taskRoutes = require('./routes/taskRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : false,
}));
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the To-Do List REST API',
    endpoints: '/api/tasks',
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/tasks', taskRoutes);
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
app.use(errorMiddleware);

module.exports = app;
