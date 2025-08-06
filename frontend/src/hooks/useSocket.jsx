import { useEffect, useRef, useState } from 'react';
import socketService from '../services/socketService';

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState({});
  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to socket when hook is used
    socketRef.current = socketService.connect();
    
    // Update connection status
    const updateStatus = () => {
      const status = socketService.getConnectionStatus();
      setIsConnected(status.isConnected);
      setConnectionStatus(status);
    };

    // Listen for connection changes
    const handleConnect = () => {
      updateStatus();
    };

    const handleDisconnect = () => {
      updateStatus();
    };

    // Add event listeners
    if (socketRef.current) {
      socketRef.current.on('connect', handleConnect);
      socketRef.current.on('disconnect', handleDisconnect);
      
      // Initial status check
      updateStatus();
    }

    // Cleanup on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.off('connect', handleConnect);
        socketRef.current.off('disconnect', handleDisconnect);
      }
    };
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    connectionStatus,
    socketService
  };
};

// Hook for listening to specific socket events
export const useSocketEvent = (eventName, callback) => {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = socketService.connect();

    if (socketRef.current) {
      socketRef.current.on(eventName, callback);
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.off(eventName, callback);
      }
    };
  }, [eventName, callback]);

  return socketRef.current;
};

// Hook for stock updates
export const useStockUpdates = (symbol) => {
  const [stockData, setStockData] = useState(null);

  useEffect(() => {
    if (!symbol) return;

    const handleStockUpdate = (event) => {
      const data = event.detail;
      if (data.symbol === symbol) {
        setStockData(data);
      }
    };

    // Subscribe to stock updates
    socketService.subscribeToStock(symbol);

    // Listen for stock updates
    window.addEventListener('stock_update', handleStockUpdate);

    return () => {
      // Unsubscribe from stock updates
      socketService.unsubscribeFromStock(symbol);
      window.removeEventListener('stock_update', handleStockUpdate);
    };
  }, [symbol]);

  return stockData;
};

// Hook for portfolio updates
export const usePortfolioUpdates = () => {
  const [portfolioData, setPortfolioData] = useState(null);

  useEffect(() => {
    const handlePortfolioUpdate = (event) => {
      setPortfolioData(event.detail);
    };

    // Subscribe to portfolio updates
    socketService.subscribeToPortfolio();

    // Listen for portfolio updates
    window.addEventListener('portfolio_update', handlePortfolioUpdate);

    return () => {
      // Unsubscribe from portfolio updates
      socketService.unsubscribeFromPortfolio();
      window.removeEventListener('portfolio_update', handlePortfolioUpdate);
    };
  }, []);

  return portfolioData;
};

// Hook for notifications
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const handleNotification = (event) => {
      const notification = event.detail;
      setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10 notifications
    };

    // Listen for notifications
    window.addEventListener('notification', handleNotification);

    return () => {
      window.removeEventListener('notification', handleNotification);
    };
  }, []);

  return notifications;
};

// Hook for trading rule triggers
export const useRuleTriggers = () => {
  const [ruleTriggers, setRuleTriggers] = useState([]);

  useEffect(() => {
    const handleRuleTrigger = (event) => {
      const trigger = event.detail;
      setRuleTriggers(prev => [trigger, ...prev.slice(0, 9)]); // Keep last 10 triggers
    };

    // Listen for rule triggers
    window.addEventListener('rule_triggered', handleRuleTrigger);

    return () => {
      window.removeEventListener('rule_triggered', handleRuleTrigger);
    };
  }, []);

  return ruleTriggers;
}; 