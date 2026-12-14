require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

async function startServer() {
  await connectDB();

  const port = Number(process.env.PORT) || 3000;
  return app.listen(port, () => {
    console.log(`Task API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start the Task API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = startServer;
