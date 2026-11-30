import dotenv from 'dotenv';
dotenv.config();

import app from './src/app.js';
import connectDB from './src/config/db.js';
import { ensureDatabaseSeeded } from './src/utils/autoSeeder.js';

const PORT = process.env.PORT || 5000;

// Initialize Database Connection and start server
const startServer = async () => {
  const conn = await connectDB();
  if (conn) {
    await ensureDatabaseSeeded();
  }

  const server = app.listen(PORT, () => {
    console.log(`-----------------------------------------------------`);
    console.log(`[Server] AI Career Roadmap Server running on Port ${PORT}`);
    console.log(`[Health] http://localhost:${PORT}/api/health`);
    console.log(`-----------------------------------------------------`);
  });

  return server;
};

startServer();

export default app;
