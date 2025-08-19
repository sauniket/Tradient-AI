import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.listenersAttached = false;
  }

  connect() {
    if (this.socket && this.isConnected) {
      return this.socket;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    this.socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      timeout: 20000,
    });

    if (!this.listenersAttached) {
      this.setupEventListeners();
      this.listenersAttached = true;
    }

    return this.socket;
  }

  setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('🔌 Connected to server');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from server:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Connection error:', error);
      this.reconnectAttempts++;
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('🔌 Max reconnection attempts reached');
      }
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`🔌 Reconnected after ${attemptNumber} attempts`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    // ===== Server Event Listeners =====
    this.socket.on('stock_update', (data) => {
      console.log('📈 Stock update received:', data);
      window.dispatchEvent(new CustomEvent('stock_update', { detail: data }));
    });

    this.socket.on('portfolio_update', (data) => {
      console.log('💼 Portfolio update received:', data);
      window.dispatchEvent(new CustomEvent('portfolio_update', { detail: data }));
    });

    this.socket.on('rule_triggered', (data) => {
      console.log('⚡ Trading rule triggered:', data);
      window.dispatchEvent(new CustomEvent('rule_triggered', { detail: data }));
    });

    this.socket.on('notification', (data) => {
      console.log('🔔 Notification received:', data);
      window.dispatchEvent(new CustomEvent('notification', { detail: data }));
    });

    this.socket.on('prediction_update', (data) => {
      console.log('🤖 Prediction update received:', data);
      window.dispatchEvent(new CustomEvent('prediction_update', { detail: data }));
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listenersAttached = false;
    }
  }

  emit(event, data) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, attempting to connect...');
      this.connect();
      setTimeout(() => {
        if (this.socket && this.isConnected) {
          this.socket.emit(event, data);
        }
      }, 1000);
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // ===== Subscription Methods =====
  subscribeToStock(symbol) {
    this.emit('subscribe_stock', { symbol });
  }

  unsubscribeFromStock(symbol) {
    this.emit('unsubscribe_stock', { symbol });
  }

  subscribeToPortfolio() {
    this.emit('subscribe_portfolio');
  }

  unsubscribeFromPortfolio() {
    this.emit('unsubscribe_portfolio');
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }
}

// Create singleton and connect immediately
const socketService = new SocketService();
socketService.connect();

export default socketService;
