require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '20kb' }));
app.use('/api/tasks', taskRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Request body must be valid JSON' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, '127.0.0.1', () => console.log(`Task API listening on port ${PORT}`));
  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) startServer();
module.exports = app;
