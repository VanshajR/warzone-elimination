import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import useStore from '../../store/useStore';
import CODGrid from './CODGrid';
import EliminationOverlay from './EliminationOverlay';
import VictoryPopup from './VictoryPopup';
import { Skull } from 'lucide-react';
// Local assets
import entryGif from '../../assets/cod/gifs/entry_gif.gif'; // Fallback
import extractionGif from '../../assets/cod/gifs/extraction.gif';
import templarGif from '../../assets/cod/gifs/templar_win.gif';
import ghostGif from '../../assets/cod/gifs/ghost_win.gif';
// MP4 now handled via Cloudinary URL
import { getGifDuration, preloadGifs } from '../../utils/gifUtils';
import './CODMode.css';

import { 
  TEMPLAR_WIN_URL, 
  GHOST_WIN_URL, 
  EXTRACTION_VIDEO_URL, 
  ELIMINATION_GIFS 
} from '../../constants/assets'; // Pre-fetch source

// Cloudinary Entry Video
const ENTRY_VIDEO_URL = "https://res.cloudinary.com/dnciaoigz/video/upload/v1767102411/entry_1080_nilixs.mp4";

const CODMode = () => {
  const { items, codGame, assignAvatars, eliminateItemCOD, setCodEliminating, codSettings, assignShowdownAvatars, resetGame } = useStore();
  const [showOverlay, setShowOverlay] = useState(false);
  const [showVictoryPopup, setShowVictoryPopup] = useState(false);
  const [eliminatingItem, setEliminatingItem] = useState(null);
  const [activeTab, setActiveTab] = useState('warzone'); // 'warzone' | 'gulag'
  const [hasExtracted, setHasExtracted] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null); // ID of item being targeted
  const [showEntryAnim, setShowEntryAnim] = useState(true); // Entry animation state
  const [entryFading, setEntryFading] = useState(false); // For fade-out effect

  // Start background preload after entry animation finishes (user has entered the app)
  useEffect(() => {
    if (showEntryAnim === false) {
      // Preload all GIFs used by the site (elimination + local gifs)
      const allGifs = [
        ...ELIMINATION_GIFS,
        entryGif,
        extractionGif,
        templarGif,
        ghostGif
      ].filter(Boolean);

      preloadGifs(allGifs, ({ url, status, completed, total }) => {
        // brief progress log to dev console
        console.info(`[COD GIF Preload] ${completed}/${total} ${status}: ${url}`);
      }, 4).catch(err => console.error('GIF preload failed', err));
    }
  }, [showEntryAnim]);

  // Handle Entry Animation
  useEffect(() => {
    if (codSettings.fastMode) {
      setShowEntryAnim(false);
      return;
    }

    // If we have a video, we rely on onEnded event, not timer
    if (ENTRY_VIDEO_URL) {
        console.log(`[COD] Entry Media: VIDEO detected`);
        // Video logic handled in render
        return;
    }
  }, []);

  // Handle ESC to skip
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && showEntryAnim) {
        setShowEntryAnim(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showEntryAnim]);

  // Initialize avatars if needed
  useEffect(() => {
    assignAvatars();
  }, [items.length]);

  // Auto-switch to gulag if setting enabled and elimination just happened
  // We can track this via effect on eliminatedIds length
  useEffect(() => {
    if (codSettings.autoScrollGulag && codGame.eliminatedIds.length > 0) {
      setActiveTab('gulag');
    }
  }, [codGame.eliminatedIds.length]);

  const eliminatedSet = new Set(codGame.eliminatedIds);
  const activeItems = items.filter(item => !eliminatedSet.has(item.id));
  const gulagItems = items.filter(item => eliminatedSet.has(item.id));

  // Sort gulag items by elimination order (reverse) if possible, 
  // but for now just filter. We might want to store elimination timestamp or order.
  // The store keeps eliminatedIds as a list, so we can sort by that index.
  const gulagSorted = [...gulagItems].sort((a, b) => {
    return codGame.eliminatedIds.indexOf(b.id) - codGame.eliminatedIds.indexOf(a.id);
  });

  // Reset extraction state if we add more items (new game)
  useEffect(() => {
    if (activeItems.length > 1) {
      setHasExtracted(false);
    }
  }, [activeItems.length]);

  // Auto-trigger extraction when 1 survivor remains
  useEffect(() => {
    if (activeItems.length === 1 && codGame.eliminatedIds.length > 0 && !hasExtracted && !showOverlay && !eliminatingItem) {
      const timer = setTimeout(() => {
        setEliminatingItem(activeItems[0]);
        setShowOverlay(true);
      }, 1500); // 1.5s delay for dramatic effect after last kill
      return () => clearTimeout(timer);
    }
  }, [activeItems.length, codGame.eliminatedIds.length, hasExtracted, showOverlay, eliminatingItem]);

  const handleEntryComplete = () => {
    setEntryFading(true);
    setTimeout(() => {
        setShowEntryAnim(false);
    }, 1000);
  };

  const handleInitiateDraw = () => {
    // Manual trigger shouldn't strictly be needed anymore for extraction, 
    // but we keep logic just in case or for button state.
    if (activeItems.length === 1) {
       // Trigger extraction animation
       setEliminatingItem(activeItems[0]); 
       setShowOverlay(true); 
       return;
    }
    // Check if we are in final extraction phase (1 active item left, but we haven't extracted them yet)
    // Wait, typical flow: 2 items -> 1 eliminated -> 1 remains.
    // The button should probably change to "EXTRACT SURVIVOR" or similar.
    
    if (activeItems.length === 1) {
       // Trigger extraction animation
       setEliminatingItem(activeItems[0]); // We use same state but overlay handles difference
       setShowOverlay(true); 
       // We don't set isEliminating because we aren't eliminating
       return;
    }

    if (activeItems.length < 2) return;

    // Special Case: Starting with exactly 2 players (Instant Showdown)
    if (activeItems.length === 2 && !codGame.showdownModeActive) {
       assignShowdownAvatars(activeItems);
       // We continue to elimination logic below immediately
    }

    // Pick a random loser
    const randomIndex = Math.floor(Math.random() * activeItems.length);
    const loser = activeItems[randomIndex];

    setEliminatingItem(loser);
    setShowOverlay(true);
    setCodEliminating(true);
  };

  const handleEliminationComplete = () => {
    if (eliminatingItem) {
      if (activeItems.length === 1 && activeItems[0].id === eliminatingItem.id) {
         // This was extraction
         setHasExtracted(true);
         // Show Victory Popup after auto-close of overlay
         setShowVictoryPopup(true);
      } else {
         // Normal elimination
         eliminateItemCOD(eliminatingItem.id);
         
         // If we just dropped to 2 survivors, trigger the Showdown Avatar Swap
         // activeItems still has the eliminated one in this render cycle until re-render?
         // Actually eliminateItemCOD updates the store.
         // We should check the store state in an effect or just do it here delayed.
         // But logic is cleaner in an effect.
      }
    }
    setShowOverlay(false);
    setCodEliminating(false);
    setEliminatingItem(null);
  };

  const handleDismissVictory = () => {
    resetGame();
    setShowVictoryPopup(false);
  };

  // Effect to handle Showdown Transition (2 Survivors)
  useEffect(() => {
    const eliminatedSet = new Set(codGame.eliminatedIds);
    const survivors = items.filter(i => !eliminatedSet.has(i.id));
    
    // Trigger if we have exactly 2 survivors and haven't entered showdown mode (or extraction)
    // AND we have actually started the game (at least one elimination), ensuring we aren't just setting up with 2 people.
    if (survivors.length === 2 && !hasExtracted && !codGame.showdownModeActive && codGame.eliminatedIds.length > 0) {
       assignShowdownAvatars(survivors);
       toast.info("FINAL SHOWDOWN: OPERATORS REVEALED", { theme: "dark" });
    }
  }, [codGame.eliminatedIds.length, items.length, codGame.showdownModeActive, hasExtracted]);

  return (
    <div className="cod-mode">
      
      {/* Action Bar - Always Visible */}
      <div className="cod-actions">
        <button 
          className="cod-btn-draw"
          onClick={handleInitiateDraw}
          disabled={(activeItems.length < 2 && !hasExtracted) || showOverlay || (activeItems.length === 1 && !hasExtracted)} 
          style={{ opacity: hasExtracted ? 0.5 : 1 }}
        >
          {activeItems.length === 1 
            ? (hasExtracted ? 'MISSION COMPLETE' : 'EXTRACTION INBOUND...') 
            : 'INITIATE DRAW'}
           <Skull size={24} style={{ marginLeft: '10px' }} />
        </button>
        <div className="cod-stats">
          <span>ALIVE: {activeItems.length}</span>
          <span>KIA: {gulagItems.length}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="cod-tabs">
        <button 
          className={`cod-tab warzone ${activeTab === 'warzone' ? 'active' : ''}`}
          onClick={() => setActiveTab('warzone')}
        >
          WARZONE (Active)
        </button>
        <button 
          className={`cod-tab gulag ${activeTab === 'gulag' ? 'active' : ''}`}
          onClick={() => setActiveTab('gulag')}
        >
          GULAG (Eliminated)
        </button>
      </div>

      {/* Active Grid Content */}
      <section className="cod-section-tabbed">
        {activeTab === 'warzone' ? (
          <CODGrid 
            items={activeItems} 
            isGulag={false} 
            hideTitle={true} // Title is in tabs now
            highlightedItemId={highlightedId}
            isShowdown={codGame.showdownModeActive && !hasExtracted}
          />
        ) : (
          <CODGrid 
            items={gulagSorted} 
            isGulag={true} 
            hideTitle={true}
          />
        )}
      </section>

      {/* Overlay for animations */}
      {showOverlay && eliminatingItem && (
        <EliminationOverlay 
          item={eliminatingItem} 
          isFinalShowdown={activeItems.length === 2}
          isExtraction={activeItems.length === 1 && eliminatingItem?.id === activeItems[0].id}
          onComplete={handleEliminationComplete}
        />
      )}

      {/* Victory Popup */}
      {showVictoryPopup && activeItems.length === 1 && (
        <VictoryPopup 
          winner={activeItems[0]} 
          onDismiss={handleDismissVictory}
        />
      )}

      {/* Entry Overlay */}
      {showEntryAnim && (
        <div className={`cod-entry-overlay ${entryFading ? 'fading-out' : ''}`}>
           <video 
             src={ENTRY_VIDEO_URL} 
             autoPlay 
             muted 
             playsInline
             className="cod-entry-gif"
             onEnded={handleEntryComplete}
             onError={handleEntryComplete} // Fallback if network fails
           />
        </div>
      )}
    </div>
  );
};

export default CODMode;
