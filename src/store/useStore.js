import { create } from "zustand";

// Pre-load generic avatars
const genericAvatarsGlob = import.meta.glob('../assets/cod/avatars/generic/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });
const genericAvatarUrls = Object.values(genericAvatarsGlob);

const useStore = create((set, get) => ({
  // Wheel items - start empty
  items: [],

  // Game mode: 'reward' or 'elimination'
  gameMode: "reward",

  // App Mode: 'casino' | 'cod'
  appMode: "casino",

  // COD Settings
  codSettings: {
    fastMode: false,
    showdownAnims: true,
    autoScrollGulag: false,
    compactEntry: false,
  },

  // COD Game State
  codGame: {
    avatars: {}, // id -> avatar url
    eliminatedIds: [],
    isEliminating: false,
    finalWinner: null,
    showdownModeActive: false,
  },

  // Settings
  removeAfterSpin: false,
  soundEnabled: true,

  // Wheel state
  isSpinning: false,
  selectedItem: null,
  lastWinner: null,

  // History
  spinHistory: [],

  // Add item
  addItem: (name) => {
    const items = get().items;
    // Alternating red/black pattern for roulette wheel
    const colors = ["#D32F2F", "#1a1a1a"]; // Red, Black
    const color = colors[items.length % 2];

    const newItem = {
      id: Date.now().toString(),
      name: name.trim(),
      color: color,
    };

    set({ items: [...items, newItem] });
    return newItem;
  },

  // Add multiple items
  addItems: (names) => {
    const items = get().items;
    const colors = ["#D32F2F", "#1a1a1a"]; // Red, Black
    const newItems = names.map((name, index) => {
      const color = colors[(items.length + index) % 2];
      return {
        id: Date.now().toString() + index,
        name: name.trim(),
        color: color,
      };
    });

    set({ items: [...items, ...newItems] });
    return newItems;
  },

  // Update item
  updateItem: (id, name) => {
    set({
      items: get().items.map((item) =>
        item.id === id ? { ...item, name: name.trim() } : item
      ),
    });
  },

  // Delete item
  deleteItem: (id) => {
    // Filter out the item and reassign colors to maintain alternation
    const colors = ["#D32F2F", "#1a1a1a"]; // Red, Black
    const filteredItems = get().items.filter((item) => item.id !== id);
    const recoloredItems = filteredItems.map((item, index) => ({
      ...item,
      color: colors[index % 2],
    }));

    set({ items: recoloredItems });
  },

  // Clear all items
  clearItems: () => {
    set({ items: [] });
  },

  // Set items (replace all)
  setItems: (items) => {
    set({ items });
  },

  // Check for duplicates
  checkDuplicates: (newNames) => {
    const existingNames = get().items.map((item) => item.name.toLowerCase());
    const duplicates = newNames.filter((name) =>
      existingNames.includes(name.toLowerCase())
    );
    return duplicates;
  },

  // Game mode
  setGameMode: (mode) => {
    set({ gameMode: mode });
  },

  // Settings
  setRemoveAfterSpin: (value) => {
    set({ removeAfterSpin: value });
  },

  setSoundEnabled: (value) => {
    set({ soundEnabled: value });
  },

  // Spinning
  setIsSpinning: (value) => {
    set({ isSpinning: value });
  },

  setSelectedItem: (item) => {
    set({ selectedItem: item });
  },

  // Handle spin result
  handleSpinResult: (winner) => {
    const { items, removeAfterSpin, gameMode, spinHistory } = get();

    set({
      lastWinner: winner,
      spinHistory: [...spinHistory, { item: winner, timestamp: Date.now() }],
    });

    // Remove item if setting is enabled or in elimination mode
    if (removeAfterSpin || gameMode === "elimination") {
      const filteredItems = items.filter((item) => item.id !== winner.id);
      // Reassign colors to maintain proper alternation
      const recoloredItems = filteredItems.map((item, index) => ({
        ...item,
        color: index % 2 === 0 ? "#D32F2F" : "#1a1a1a",
      }));
      set({ items: recoloredItems });
    }
  },

  // Redo last spin
  redoLastSpin: () => {
    const { lastWinner, items } = get();
    if (lastWinner && !items.find((item) => item.id === lastWinner.id)) {
      // Add back the item and reassign all colors
      const newItems = [...items, lastWinner];
      const recoloredItems = newItems.map((item, index) => ({
        ...item,
        color: index % 2 === 0 ? "#D32F2F" : "#1a1a1a",
      }));
      set({ items: recoloredItems });
    }
  },

  // Reset game
  resetGame: () => {
    set({
      spinHistory: [],
      lastWinner: null,
      selectedItem: null,
      // Reset COD state but keep avatars if consistent mode preferred?
      // User said "Avatar remains FIXED across eliminations", so maybe keep them?
      // But typically resetGame implies a fresh start. We'll clear eliminations.
      codGame: {
        ...get().codGame,
        avatars: {}, // Clear avatars to prompt re-assignment/reset
        eliminatedIds: [],
        isEliminating: false,
        finalWinner: null,
        showdownModeActive: false,
      },
    });
    
    // Re-assign generic avatars immediately so they aren't broken
    get().assignAvatars();
  },

  // --- COD SPECIFIC ACTIONS ---

  setAppMode: (mode) => {
    set({ appMode: mode });
  },

  setCodSetting: (key, value) => {
    set((state) => ({
      codSettings: {
        ...state.codSettings,
        [key]: value,
      },
    }));
  },

  assignAvatars: () => {
    // This should be called when entering COD mode or adding items
    // For now, we'll just assign placeholders
    const { items, codGame } = get();

    const newAvatars = { ...codGame.avatars };
    
    items.forEach((item, index) => {
      // Only assign if not already assigned (keep consistency)
      if (!newAvatars[item.id]) {
        // Use modulus to cycle through generics if we have fewer avatars than items
        const url = genericAvatarUrls.length > 0 
          ? genericAvatarUrls[index % genericAvatarUrls.length] 
          : `https://api.dicebear.com/7.x/shapes/svg?seed=${item.name}`;
        newAvatars[item.id] = url;
      }
    });

    set({ codGame: { ...codGame, avatars: newAvatars } });
  },

  assignShowdownAvatars: (activeItems) => {
    const { codGame } = get();
    const newAvatars = { ...codGame.avatars };
    // Use the assets we know exist
    const ghostUrl = new URL('../assets/cod/avatars/ghost.png', import.meta.url).href;
    const templarUrl = new URL('../assets/cod/avatars/templar.png', import.meta.url).href;

    // Randomly assign Ghost/Templar
    if (Math.random() > 0.5) {
      newAvatars[activeItems[0].id] = ghostUrl;
      newAvatars[activeItems[1].id] = templarUrl;
    } else {
      newAvatars[activeItems[0].id] = templarUrl;
      newAvatars[activeItems[1].id] = ghostUrl;
    }
    
    set({ 
      codGame: { 
        ...codGame, 
        avatars: newAvatars,
        showdownModeActive: true 
      } 
    });
  },

  eliminateItemCOD: (id) => {
    set((state) => ({
      codGame: {
        ...state.codGame,
        eliminatedIds: [...state.codGame.eliminatedIds, id],
      },
    }));
  },

  setCodEliminating: (isEliminating) => {
    set((state) => ({
      codGame: {
        ...state.codGame,
        isEliminating,
      },
    }));
  },
}));

export default useStore;
