import React, { useEffect, useState } from 'react';
import useStore from '../../store/useStore';
import './EliminationOverlay.css';
import { getGifDuration, pickRandomLoadedGif, getLoadedBlobUrl } from '../../utils/gifUtils';
import { 
  TEMPLAR_WIN_URL, 
  GHOST_WIN_URL, 
  EXTRACTION_VIDEO_URL, 
  ELIMINATION_GIFS 
} from '../../constants/assets';

// Module-level variable to persist last used GIF across re-renders
let lastUsedGif = null;

const EliminationOverlay = ({ item, isFinalShowdown, isExtraction, onComplete }) => {
  const { codSettings, items, codGame } = useStore();
  const [step, setStep] = useState(() => codSettings.fastMode ? 'result' : 'intro'); // intro -> anim -> result
  const [activeMedia, setActiveMedia] = useState(null);
  const [isVideo, setIsVideo] = useState(false);

  useEffect(() => {
    if (codSettings.fastMode) {
      setStep('result');
      // If Extraction, still auto-close fast
      if (isExtraction) {
         setTimeout(onComplete, 1500);
      }
      return;
    }

    // Non-async setup to ensure timers start immediately (Reverted to original logic)
    const startSequence = () => {
        let selectedMedia = null;
        let videoFound = false;
        
        // 1. Select Media
        if (isExtraction) {
            selectedMedia = EXTRACTION_VIDEO_URL; 
            videoFound = true;
        } else if (isFinalShowdown) {
            const victimAvatar = (codGame.avatars[item.id] || '').toLowerCase();
            const isGhost = victimAvatar.includes('ghost');
            const isTemplar = victimAvatar.includes('templar');
            
            // Cloudinary Videos for Wins
            if (isGhost) {
               selectedMedia = TEMPLAR_WIN_URL;
               videoFound = true;
            } else if (isTemplar) {
               selectedMedia = GHOST_WIN_URL;
               videoFound = true;
            } else if (codGame.showdownModeActive) {
               selectedMedia = TEMPLAR_WIN_URL;
               videoFound = true;
            } else {
               selectedMedia = ELIMINATION_GIFS[0]; 
            }
        } else {
          // Prefer a randomly-selected GIF that is already loaded in cache.
          const loaded = pickRandomLoadedGif(ELIMINATION_GIFS);
          if (loaded) {
            // Use original URL for duration lookup, but present the preloaded blob URL to the img src
            selectedMedia = loaded.url;
            // We'll set activeMedia to the blob URL below
            lastUsedGif = selectedMedia;
          } else if (ELIMINATION_GIFS.length > 0) {
            // If none loaded yet, fall back to random selection from the list
            const availableGifs = ELIMINATION_GIFS.filter(gif => gif !== lastUsedGif);
            const pool = availableGifs.length > 0 ? availableGifs : ELIMINATION_GIFS;
            selectedMedia = pool[Math.floor(Math.random() * pool.length)];
            lastUsedGif = selectedMedia;
          } else {
            selectedMedia = ELIMINATION_GIFS[0]; // Fallback
          }
        }
        
        // If we have a cached blob URL available, use it for the active media src.
        const cachedBlob = getLoadedBlobUrl(selectedMedia);
        setActiveMedia(cachedBlob || selectedMedia);
        setIsVideo(videoFound);

        const startTime = Date.now();

        // 2. Schedule 'Anim' transition strictly at 1000ms
        setTimeout(() => {
            setStep('anim');
        }, 1000); 

        // 3. IF GIF: Determine Duration & Schedule Result
        if (!videoFound) {
              // We use the cached getGifDuration (passes through cache/promise). We do not block the 'anim' state on load.
              getGifDuration(selectedMedia).then(({ duration }) => {
                 const finalDuration = duration > 0 ? duration : 3000;
                 const totalSequenceTime = 1000 + finalDuration;
                 
                 const elapsed = Date.now() - startTime;
                 const remaining = Math.max(0, totalSequenceTime - elapsed);

                 setTimeout(() => {
                     setStep('result');
                     if (isExtraction) setTimeout(onComplete, 1500);
                 }, remaining);
            });
        }
    };

    startSequence();
  }, []);


  return (
    <div className="elimination-overlay">
      <div className="elimination-content">
        {step === 'intro' && (
           <h1 className="warn-text" style={{ color: isExtraction ? '#00ff00' : '#ff0000' }}>
             {isExtraction ? 'EXTRACTION INBOUND' : (isFinalShowdown ? 'FINAL SHOWDOWN' : 'ELIMINATION IMMINENT')}
           </h1>
        )}

        {step === 'anim' && (
           <div className="gif-container">
             {isVideo ? (
                <video
                  src={activeMedia}
                  autoPlay
                  muted
                  playsInline
                  className="elimination-gif" // Re-use class for object-fit
                  onEnded={() => {
                    setStep('result');
                    if (isExtraction) setTimeout(onComplete, 1500);
                  }}
                  onError={() => {
                    // Fallback if video fails: just skip to result
                    setStep('result');
                  }}
                />
             ) : (
                <img 
                  src={activeMedia || ELIMINATION_GIFS[0]} 
                  alt="Elimination Animation" 
                  className="elimination-gif"
                  onError={() => {
                    // If image fails to load, move to result state to avoid stuck overlay
                    setStep('result');
                    if (isExtraction) setTimeout(onComplete, 1500);
                  }}
                />
             )}
           </div>
        )}

        {step === 'result' && (
           <div className="victim-reveal">
             <h2 className="eliminated-text" style={{ color: isExtraction ? '#00ff00' : '#ff0000' }}>
               {isExtraction ? 'VICTORY' : 'ELIMINATED'}
             </h2>
             {isExtraction && <h3 style={{color: '#00ff00', marginBottom: '20px'}}>CONGRATULATIONS</h3>}
             
             <div className="victim-card" style={{ borderColor: isExtraction ? '#00ff00' : '#ff0000' }}>
               <h3 className="victim-name">{item.name}</h3>
             </div>
             
             {/* Button only necessary for Eliminations now (Extraction auto-closes) */}
             {!isExtraction && (
               <div className="overlay-controls">
                  <button className="cod-btn-dismiss" onClick={onComplete}>
                    CONFIRM
                  </button>
               </div>
             )}
           </div>
        )}
      </div>
    </div>
  );
};

export default EliminationOverlay;
