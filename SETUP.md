# Quick Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Git

## Quick Start (Windows)

1. **Clone and navigate to project**
   ```bash
   git clone <repository-url>
   cd Tradient
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Set up environment variables**
   
   Create `.env` file in backend directory:
   ```env
   NODE_ENV=development
   PORT=5000
   API_VERSION=v1
   MONGODB_URI=mongodb://localhost:27017/tradient_ai
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRES_IN=7d
   FINNHUB_API_KEY=your-finnhub-api-key
   ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
   IEX_API_KEY=your-iex-api-key
   CORS_ORIGIN=http://localhost:3000
   ```

   Create `.env` file in frontend directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api/v1
   VITE_SOCKET_URL=http://localhost:5000
   ```

5. **Start the application**
   
   Option A - Using batch file:
   ```bash
   start.bat
   ```
   
   Option B - Manual startup:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Keys Required

### Free API Keys (Required)
1. **Finnhub**: https://finnhub.io/ (Free tier: 60 calls/minute)
2. **Alpha Vantage**: https://www.alphavantage.co/ (Free tier: 5 calls/minute)
3. **IEX Cloud**: https://iexcloud.io/ (Free tier: 50,000 calls/month)

### Getting API Keys
1. Visit each website
2. Sign up for a free account
3. Generate your API key
4. Add the keys to your `.env` file

## MongoDB Setup

### Option A: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/tradient_ai`

### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/atlas
2. Create a free cluster
3. Get connection string
4. Replace `MONGODB_URI` in `.env`

## Troubleshooting

### Common Issues

1. **Port already in use**
   - Change PORT in `.env` file
   - Kill processes using the ports

2. **MongoDB connection failed**
   - Check if MongoDB is running
   - Verify connection string
   - Check network connectivity

3. **API calls failing**
   - Verify API keys are correct
   - Check API rate limits
   - Ensure internet connection

4. **Frontend not connecting to backend**
   - Verify `REACT_APP_API_BASE_URL` in frontend `.env`
   - Check CORS settings
   - Ensure backend is running

### Development Tips

1. **Backend logs**: Check terminal running `npm run dev`
2. **Frontend logs**: Check browser console
3. **API testing**: Use Postman or browser dev tools
4. **Database**: Use MongoDB Compass for database management

## Next Steps

1. Register a new account
2. Add stocks to your portfolio
3. Create trading rules
4. Generate AI predictions
5. Explore the features!

## Support

- Check the main README.md for detailed documentation
- Review API endpoints in the README
- Create issues for bugs or feature requests 