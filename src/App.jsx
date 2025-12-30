import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ItemList from './components/ItemList';
import Settings from './components/Settings';
import CODMode from './components/COD/CODMode';
import useStore from './store/useStore';
import './App.css';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { appMode } = useStore(); // We might ignore appMode or force it

  // Auto-collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setSidebarCollapsed(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="app">
      <ToastContainer />
      
      {/* Header */}
      <header className="app-header cod-header">
        <div className="header-content">
          <h1 className="app-title">
            <span className="title-icon">💀</span>
            WARZONE ELIMINATION
          </h1>
          
          <button
            className="settings-button"
            onClick={() => setShowSettings(true)}
            aria-label="Settings"
          >
            <SettingsIcon size={24} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main cod-main">
        <div className="main-content">
          {/* Hamburger Menu Button */}
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Toggle Sidebar"
          >
            <div className="hamburger-icon">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>

          {/* Sidebar */}
          <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} cod-sidebar`}>
            <ItemList />
          </aside>

          {/* Overlay for mobile */}
          {!sidebarCollapsed && (
            <div 
              className="sidebar-overlay"
              onClick={() => setSidebarCollapsed(true)}
            />
          )}

          {/* Logic - Always COD Mode */}
          <CODMode />
        </div>
      </main>

      {/* Settings Panel */}
      <Settings isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

export default App;
