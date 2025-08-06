# Tradient AI Frontend

This is the React frontend for Tradient AI — an intelligent stock market assistant platform.

## 🚀 Features
- User authentication (register/login)
- Portfolio management
- Real-time stock data & charts
- AI-powered predictions
- Trading rules & alerts
- Automation & notifications

## 🛠️ Tech Stack
- **Vite** - Fast build tool and dev server
- **React 18** - UI library
- **React Router 6** - Client-side routing
- **Axios** - HTTP client
- **Socket.IO Client** - Real-time communication
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library

## 📦 Setup Instructions

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment variables:**
   - Copy `env.example` to `.env` and update `VITE_API_BASE_URL` if needed.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at [http://localhost:3000](http://localhost:3000)

4. **Build for production:**
   ```bash
   npm run build
   ```

5. **Preview production build:**
   ```bash
   npm run preview
   ```

## 📁 Project Structure
```
frontend/
  public/
  src/
    api/
    components/
    contexts/
    hooks/
    pages/
    routes/
    services/
    styles/
    App.js
    index.js
  index.html
  vite.config.js
  package.json
  env.example
  README.md
```

## 🔗 API Integration
- The frontend expects the backend API to be running at the URL specified in `.env` (`VITE_API_BASE_URL`).
- All API calls are made via Axios and handled in the `src/api/` folder.
- Real-time updates via Socket.IO client in `src/services/`.

## ⚡ Vite Benefits
- **Lightning fast** HMR (Hot Module Replacement)
- **Instant server start** with no bundling
- **Optimized builds** with tree-shaking
- **Built-in TypeScript support**
- **ES modules** for better performance

## 🧑‍💻 Contributing
- PRs and issues welcome!

---

© Tradient AI Team 