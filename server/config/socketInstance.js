let io;

const initSocket = (httpServer, corsOptions) => {
  const { Server } = require('socket.io');
  io = new Server(httpServer, { cors: corsOptions });
  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

module.exports = { initSocket, getIO };
