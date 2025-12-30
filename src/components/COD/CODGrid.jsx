import React, { useState, useEffect } from 'react';
import useStore from '../../store/useStore';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import './CODGrid.css';

const ITEMS_PER_PAGE = 10; // Increased to fit the larger area

const CODGrid = ({ title, items, isGulag = false, hideTitle = false, highlightedItemId = null, isShowdown = false }) => {
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const { codGame } = useStore();

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Auto-navigate to highlighted item
  useEffect(() => {
    if (highlightedItemId && !isGulag) {
      const index = filteredItems.findIndex(item => item.id === highlightedItemId);
      if (index !== -1) {
        const targetPage = Math.floor(index / ITEMS_PER_PAGE);
        setPage(targetPage);
      }
    }
  }, [highlightedItemId, filteredItems, isGulag]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
  const paginatedItems = filteredItems.slice(
    page * ITEMS_PER_PAGE, 
    (page + 1) * ITEMS_PER_PAGE
  );

  const handleNext = () => {
    if (page < totalPages - 1) setPage(p => p + 1);
  };

  const handlePrev = () => {
    if (page > 0) setPage(p => p - 1);
  };


  return (
    <div className={`cod-grid-container ${isGulag ? 'gulag' : 'warzone'} ${isShowdown ? 'showdown-mode' : ''}`}>
      <div className="cod-grid-header">
        {!hideTitle && <h3 className="cod-grid-title">{title}</h3>}
        
        <div className="cod-grid-controls" style={{ marginLeft: hideTitle ? '0' : 'auto', width: hideTitle ? '100%' : 'auto', justifyContent: hideTitle ? 'space-between' : 'flex-end' }}>
          <div className="cod-search">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
            />
          </div>
          
          <div className="cod-pagination">
             <button onClick={handlePrev} disabled={page === 0}>
               <ChevronLeft size={20} />
             </button>
             <span className="pagination-info">
               {page + 1} / {totalPages || 1}
             </span>
             <button onClick={handleNext} disabled={page >= totalPages - 1}>
               <ChevronRight size={20} />
             </button>
          </div>
        </div>
      </div>

      <div className="cod-grid-content">
        {paginatedItems.map((item, index) => {
           // If Gulag, maybe show an image overlay or just style it
           const avatarUrl = codGame.avatars[item.id] || 'https://via.placeholder.com/64';
           const isHighlighted = item.id === highlightedItemId;

           return (
             <React.Fragment key={item.id}>
               <div className={`cod-grid-item ${isHighlighted ? 'highlighted' : ''}`}>
                  <div className="cod-avatar-box">
                    <img src={avatarUrl} alt="avatar" />
                    {isGulag && <div className="gulag-overlay">❌</div>}
                  </div>
                  <div className="cod-name-box">
                    <span className="cod-name">{item.name}</span>
                  </div>
               </div>
               {/* Insert VS badge between first and second item in showdown mode */}
               {isShowdown && index === 0 && paginatedItems.length > 1 && (
                 <div className="cod-versus">VS</div>
               )}
             </React.Fragment>
           );
        })}
        {paginatedItems.length === 0 && (
          <div className="cod-empty-state">
            NO TANGOS FOUND
          </div>
        )}
      </div>
    </div>
  );
};

export default CODGrid;
