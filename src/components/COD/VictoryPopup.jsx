import React from 'react';
import Confetti from 'react-confetti';
import useStore from '../../store/useStore';
import './VictoryPopup.css';

const VictoryPopup = ({ winner, onDismiss }) => {
  const [windowSize, setWindowSize] = React.useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { codGame } = useStore();
  const avatarUrl = codGame.avatars[winner.id] || 'https://via.placeholder.com/150';

  return (
    <div className="victory-popup">
      <Confetti width={windowSize.width} height={windowSize.height} numberOfPieces={200} gravity={0.15} />
      
      <div className="victory-content">
        <h1 className="victory-title">VICTORY</h1>
        <h2 className="victory-subtitle">MISSION ACCOMPLISHED</h2>
        
        <div className="winner-card">
          <div className="winner-avatar">
            <img src={avatarUrl} alt={winner.name} />
          </div>
          <h3 className="winner-name">{winner.name}</h3>
        </div>

        <button className="cod-btn-dismiss" onClick={onDismiss}>
          RETURN TO BASE
        </button>
      </div>
    </div>
  );
};

export default VictoryPopup;
