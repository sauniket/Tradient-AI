# Tradient AI - Stock Trading Platform

A comprehensive stock trading platform with AI-powered predictions, portfolio management, and automated trading rules.

## Project Structure

```
Tradient/
├── backend/          # Backend API server (Node.js/Express)
│   ├── config/       # Database and configuration files
│   ├── jobs/         # Cron jobs and scheduled tasks
│   ├── middleware/   # Express middleware
│   ├── models/       # MongoDB models
│   ├── routes/       # API route handlers
│   ├── services/     # External API integrations
│   ├── utils/        # Utility functions
│   ├── server.js     # Main server file
│   └── package.json  # Backend dependencies
├── frontend/         # React frontend application (Vite)
│   ├── public/       # Static assets
│   ├── src/          # React source code
│   │   ├── api/      # API client functions
│   │   ├── components/ # React components
│   │   ├── contexts/ # React contexts
│   │   ├── hooks/    # Custom React hooks
│   │   ├── pages/    # Page components
│   │   ├── routes/   # Routing configuration
│   │   ├── services/ # Real-time services
│   │   └── styles/   # CSS modules
│   ├── index.html    # Vite entry point
│   ├── vite.config.js # Vite configuration
│   └── package.json  # Frontend dependencies
├── start.bat         # Windows startup script
├── README.md         # This file
└── SETUP.md          # Setup instructions
```

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Tradient
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start the Application**
   
   **Option 1: Using the batch file (Windows)**
   ```bash
   ./start.bat
   ```
   
   **Option 2: Manual startup**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

## Features

- **Portfolio Management**: Track and manage your stock portfolio
- **AI Predictions**: Get AI-powered stock price predictions
- **Trading Rules**: Create automated trading rules
- **Real-time Data**: Live stock data and updates
- **Analytics**: Portfolio performance analytics
- **Notifications**: Real-time trading notifications

## Technology Stack

### Backend
- **Node.js & Express** - Server framework
- **MongoDB with Mongoose** - Database and ODM
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **Rate limiting and security middleware**

### Frontend
- **Vite** - Fast build tool and dev server
- **React 18** - UI library with hooks
- **React Router 6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time communication
- **Framer Motion** - Animation library

## API Documentation

The backend API is available at `http://localhost:5000/api/v1/`

### Main Endpoints
- `/auth` - Authentication routes
- `/portfolio` - Portfolio management
- `/stocks` - Stock data and information
- `/predictions` - AI predictions
- `/rules` - Trading rules
- `/automation` - Automated trading
- `/notifications` - User notifications
- `/analytics` - Analytics data

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tradient
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

## Development

### Backend Development
```bash
cd backend
npm run dev          # Start development server
npm run test         # Run tests
npm run lint         # Run linting
```

### Frontend Development
```bash
cd frontend
npm run dev          # Start Vite development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Vite Benefits

- **⚡ Lightning fast** HMR (Hot Module Replacement)
- **🚀 Instant server start** with no bundling
- **📦 Optimized builds** with tree-shaking
- **🔧 Built-in TypeScript support**
- **📈 ES modules** for better performance

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please refer to the SETUP.md file or create an issue in the repository. 