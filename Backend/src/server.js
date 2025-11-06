const http = require('http');
const app = require('./app');
const { connectToDatabase } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectToDatabase();

  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

