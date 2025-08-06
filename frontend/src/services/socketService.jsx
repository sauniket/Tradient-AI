import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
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

    this.setupEventListeners();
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

    // Stock price updates
    this.socket.on('stock_update', (data) => {
      console.log('📈 Stock update received:', data);
      // Emit custom event for components to listen to
      window.dispatchEvent(new CustomEvent('stock_update', { detail: data }));
    });

    // Portfolio updates
    this.socket.on('portfolio_update', (data) => {
      console.log('💼 Portfolio update received:', data);
      window.dispatchEvent(new CustomEvent('portfolio_update', { detail: data }));
    });

    // Trading rule triggers
    this.socket.on('rule_triggered', (data) => {
      console.log('⚡ Trading rule triggered:', data);
      window.dispatchEvent(new CustomEvent('rule_triggered', { detail: data }));
    });

    // Notifications
    this.socket.on('notification', (data) => {
      console.log('🔔 Notification received:', data);
      window.dispatchEvent(new CustomEvent('notification', { detail: data }));
    });

    // Prediction updates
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

  // Subscribe to stock updates
  subscribeToStock(symbol) {
    this.emit('subscribe_stock', { symbol });
  }

  // Unsubscribe from stock updates
  unsubscribeFromStock(symbol) {
    this.emit('unsubscribe_stock', { symbol });
  }

  // Subscribe to portfolio updates
  subscribeToPortfolio() {
    this.emit('subscribe_portfolio');
  }

  // Unsubscribe from portfolio updates
  unsubscribeFromPortfolio() {
    this.emit('unsubscribe_portfolio');
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService; 