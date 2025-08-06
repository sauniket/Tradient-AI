// services/socketService.js
const { Server } = require('socket.io');

let io = null;

function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    // Handle stock subscriptions
    socket.on('subscribe_stock', (data) => {
      const { symbol } = data;
      socket.join(`stock_${symbol}`);
      console.log(`📈 Client ${socket.id} subscribed to stock: ${symbol}`);
    });

    socket.on('unsubscribe_stock', (data) => {
      const { symbol } = data;
      socket.leave(`stock_${symbol}`);
      console.log(`📈 Client ${socket.id} unsubscribed from stock: ${symbol}`);
    });

    // Handle portfolio subscriptions
    socket.on('subscribe_portfolio', () => {
      socket.join('portfolio');
      console.log(`💼 Client ${socket.id} subscribed to portfolio updates`);
    });

    socket.on('unsubscribe_portfolio', () => {
      socket.leave('portfolio');
      console.log(`💼 Client ${socket.id} unsubscribed from portfolio updates`);
    });

    // Handle trading rule subscriptions
    socket.on('subscribe_rules', () => {
      socket.join('trading_rules');
      console.log(`⚡ Client ${socket.id} subscribed to trading rule updates`);
    });

    socket.on('unsubscribe_rules', () => {
      socket.leave('trading_rules');
      console.log(`⚡ Client ${socket.id} unsubscribed from trading rule updates`);
    });

    // Handle notifications subscriptions
    socket.on('subscribe_notifications', () => {
      socket.join('notifications');
      console.log(`🔔 Client ${socket.id} subscribed to notifications`);
    });

    socket.on('unsubscribe_notifications', () => {
      socket.leave('notifications');
      console.log(`🔔 Client ${socket.id} unsubscribed from notifications`);
    });

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

// Helper functions to emit events to specific rooms
function emitStockUpdate(symbol, data) {
  if (io) {
    io.to(`stock_${symbol}`).emit('stock_update', {
      symbol,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
}

function emitPortfolioUpdate(userId, data) {
  if (io) {
    io.to('portfolio').emit('portfolio_update', {
      userId,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
}

function emitRuleTrigger(ruleId, data) {
  if (io) {
    io.to('trading_rules').emit('rule_triggered', {
      ruleId,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
}

function emitNotification(userId, data) {
  if (io) {
    io.to('notifications').emit('notification', {
      userId,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
}

function emitPredictionUpdate(symbol, data) {
  if (io) {
    io.to(`stock_${symbol}`).emit('prediction_update', {
      symbol,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
}

// Get connected clients count
function getConnectedClients() {
  if (io) {
    return io.engine.clientsCount;
  }
  return 0;
}

// Get all connected socket IDs
function getConnectedSockets() {
  if (io) {
    return Array.from(io.sockets.sockets.keys());
  }
  return [];
}

module.exports = {
  initializeSocket,
  emitStockUpdate,
  emitPortfolioUpdate,
  emitRuleTrigger,
  emitNotification,
  emitPredictionUpdate,
  getConnectedClients,
  getConnectedSockets
};
