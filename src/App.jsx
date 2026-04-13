import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Auth from './pages/Auth';
import Home from './pages/Home';
import GameRoom from './pages/GameRoom';
import VerifyEmail from './pages/VerifyEmail'; 
import CompleteProfile from './pages/CompleteProfile'; // <-- 1. Import new component
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './contexts/AuthContext';

function App() {
  // 2. Destructure userProfile so we can check if they need setup
  const { user, userProfile } = useAuth();

  return (
    <Router>
      <Routes>
        
        {/* ROOT ROUTE: Strict Conditional Rendering */}
        <Route 
          path="/" 
          element={
            !user ? <Auth /> : 
            !user.emailVerified ? <VerifyEmail /> : 
            userProfile?.needsProfile ? <CompleteProfile /> : // <-- 3. The new Google check!
            <Home />
          } 
        />
        
        {/* PROTECTED ROUTE: Game Room */}
        <Route 
          path="/room/:roomId" 
          element={
            <ProtectedRoute>
              <GameRoom />
            </ProtectedRoute>
          } 
        />
        
      </Routes>
    </Router>
  );
}

export default App;