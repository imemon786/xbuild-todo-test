const app = require('./app');
const { getDb } = require('./db');

const PORT = process.env.PORT || 3000;

getDb();

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    const { closeDb } = require('./db');
    closeDb();
    process.exit(0);
  });
});

module.exports = server;
