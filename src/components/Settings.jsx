import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings as SettingsIcon, Trophy, Trash2, Volume2, VolumeX } from 'lucide-react';
import useStore from '../store/useStore';
import './Settings.css';

const Settings = ({ isOpen, onClose }) => {
  const {
    gameMode,
    setGameMode,
    appMode,
    setAppMode,
    codSettings,
    setCodSetting,
    removeAfterSpin,
    setRemoveAfterSpin,
    soundEnabled,
    setSoundEnabled,
  } = useStore();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="settings-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="settings-panel"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="settings-header">
            <div className="settings-title-group">
              <SettingsIcon size={24} />
              <h2>Settings</h2>
            </div>
            <button className="close-settings" onClick={onClose}>
              <X size={24} />
            </button>
          </div>

          <div className="settings-content">
            {/* COD SPECIFIC SETTINGS */}
            <div className="setting-section">
              <h3 className="section-title">Warzone Configuration</h3>
              
              <label className="toggle-option">
                <div className="toggle-info">
                  <span className="toggle-name">Fast Mode</span>
                  <span className="toggle-desc">Skip entry & extraction scenes</span>
                </div>
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={codSettings.fastMode}
                    onChange={(e) => setCodSetting('fastMode', e.target.checked)}
                  />
                  <span className="slider"></span>
                </div>
              </label>

              <label className="toggle-option">
                <div className="toggle-info">
                   <span className="toggle-name">Showdown Cinematics</span>
                   <span className="toggle-desc">Enable 1v1 reveal animations</span>
                </div>
                <div className="toggle-switch">
                   <input 
                     type="checkbox"
                     checked={codSettings.showdownAnims}
                     onChange={(e) => setCodSetting('showdownAnims', e.target.checked)}
                   />
                   <span className="slider"></span>
                </div>
              </label>

              <label className="toggle-option">
                <div className="toggle-info">
                   <span className="toggle-name">Auto-Scroll Gulag</span>
                   <span className="toggle-desc">View eliminated players on kill</span>
                </div>
                <div className="toggle-switch">
                   <input 
                     type="checkbox"
                     checked={codSettings.autoScrollGulag}
                     onChange={(e) => setCodSetting('autoScrollGulag', e.target.checked)}
                   />
                   <span className="slider"></span>
                </div>
              </label>
            </div>

            {/* Sound */}
            <div className="setting-section">
              <h3 className="section-title">Audio</h3>
              <label className="toggle-option">
                <div className="toggle-info">
                  <span className="toggle-name">
                    {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    SFX & Music
                  </span>
                  <span className="toggle-desc">
                    Enable tactical audio cues
                  </span>
                </div>
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={(e) => setSoundEnabled(e.target.checked)}
                  />
                  <span className="slider"></span>
                </div>
              </label>
            </div>

            {/* Creator Credit */}
            <div className="setting-section creator-section">
              <a 
                href="https://github.com/VanshajR" 
                target="_blank" 
                rel="noopener noreferrer"
                className="creator-link"
              >
                <img 
                  src="https://vanshajraghuvanshi.me/static/media/logo.8014969c3f3cf76ced02.png" 
                  alt="VanshajR Logo" 
                  className="creator-logo"
                />
                <span className="creator-name">VanshajR</span>
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Settings;
