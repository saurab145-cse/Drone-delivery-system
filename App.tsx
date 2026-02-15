import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.tsx';
import Home from './components/Home.tsx';
import DroneFleet from './components/DroneFleet.tsx';
import DeliveryPlanner from './components/DeliveryPlanner.tsx';
import UserProfile from './components/UserProfile.tsx';
import Login from './components/Login.tsx';
import SignUp from './components/SignUp.tsx';
import { Drone } from './types.ts';
import { DRONES } from './constants.ts';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [view, setView] = useState('home');
  const [selectedDrone, setSelectedDrone] = useState<Drone>(DRONES[0]);

  // Check for existing session
  useEffect(() => {
    const session = localStorage.getItem('skydash_auth');
    if (session === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Accepts user data now to match Login.tsx
  const handleAuthSuccess = (user: any={}) => {
    console.log("Logged in user:", user); // Optional: See who logged in
    setIsAuthenticated(true);
    localStorage.setItem('skydash_auth', 'true');
    setView('home');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('skydash_auth');
    setAuthMode('login');
  };

  if (!isAuthenticated) {
    return authMode === 'login' ? (
      
      <Login 
        onLoginSuccess={handleAuthSuccess} 
        onSwitchToSignup={() => setAuthMode('signup')} 
      />
    ) : (
      <SignUp 
        onSignUp={handleAuthSuccess} 
        onSwitchToLogin={() => setAuthMode('login')} 
      />
    );
  }

  const renderView = () => {
    switch (view) {
      case 'home':
        return (
          <Home 
            onLaunch={() => setView('planner')} 
            onViewFleet={() => setView('fleet')} 
          />
        );
      case 'fleet':
        return (
          <DroneFleet 
            selectedId={selectedDrone.id} 
            onSelectDrone={(d) => {
              setSelectedDrone(d);
              setView('planner');
            }} 
          />
        );
      case 'planner':
        return (
          <DeliveryPlanner 
            selectedDrone={selectedDrone} 
            onDroneChange={setSelectedDrone} 
          />
        );
      case 'profile':
        return <UserProfile />;
      default:
        return (
          <Home 
            onLaunch={() => setView('planner')} 
            onViewFleet={() => setView('fleet')} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar currentView={view} onNavigate={setView} onLogout={handleLogout} />
      
      <main className="flex-grow animate-in fade-in duration-700">
        {renderView()}
      </main>
    </div>
  );
};

export default App;