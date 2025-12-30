# 💀 Warzone Elimination

> **"Victory favors the bold."**

## 📋 Mission Overview

**Warzone Elimination** is a specialized, high-stakes randomizer web application built with **React** and **Vite**. Unlike meaningful random number generators, this application gamifies the decision-making process using the aesthetic and tension of _Call of Duty_.

Instead of simply picking a winner, the app aggressively eliminates options ("Operators") one by one until a single survivor remains. It features a dedicated **Gulag** system for tracking eliminated options and cinematic reveals for the final two contestants.

![Warzone Banner](https://res.cloudinary.com/dnciaoigz/image/upload/v1767111054/entry_gif_bwgth3.gif)

## 🛠️ Tech Stack

- **Core**: React 18, Vite
- **Language**: JavaScript (ES6+)
- **Styling**: CSS3 (Custom Glassmorphism & Tactical UI)
- **State Management**: Zustand
- **Animations**: Framer Motion & CSS Keyframes
- **Assets**: Cloudinary (Optimized Video/GIF delivery)

## 🎯 Key Capabilities

### 1. Tactical Elimination System

- **Battle Royale Logic**: Items are not just removed; they are sent to the "Gulag".
- **Zero-Repeat Animations**: The system tracks elimination GIFs to ensure you never see the same animation twice in a row.
- **Smart Pre-fetching**: All media assets are pre-loaded into memory on launch, guaranteeing 0-latency playback.

### 2. The Gulag

- **Tracking**: A dedicated tab tracks all "KIA" (Killed In Action) items.
- **Auto-Scroll**: Optionally auto-switches to the Gulag view upon elimination to confirm the kill.

### 3. Final Showdown

- **Cinematic 1v1**: When only two items remain, the interface transforms.
- **Ghost vs Templar**: The final two items are assigned dynamic avatars (Ghost and Templar) for a dramatic face-off animation sequence.
- **Extraction**: The winner receives a unique "Victory/Extraction" video.

## 🚀 Deployment Instructions

### One-Click Deploy (Vercel/Netlify)

This project is optimized for static hosting.

1.  **Push** this `cod-deploy` folder to a new GitHub repository.
2.  **Connect** your repo to Vercel or Netlify.
3.  **Build Settings**:
    - **Framework Preset**: Vite
    - **Build Command**: `npm run build`
    - **Output Directory**: `dist`

### Local Reconnaissance

To run the mission locally:

```bash
# 1. Install Logistics
npm install

# 2. Launch Interface
npm run dev
```

## ⚙️ Configuration

Access the **Settings** (Gear Icon) to customize your experience:

- **Fast Mode**: Bypasses entry and extraction cinematics for rapid-fire usage.
- **Showdown Cinematics**: Toggles the dramatic final 1v1 reveal.
- **Audio Intel**: Controls tactical sound effects and background ambience.

## � Project Structure

```
warzone-elimnation/
├── src/
│   ├── components/
│   │   ├── COD/          # Core Warzone UI components
│   │   └── ...
│   ├── constants/        # Asset URLs and configuration
│   ├── store/            # Global state (Zustand)
│   ├── utils/            # GIF parsing & timing logic
│   └── App.jsx           # Main entry point
├── public/               # Static assets
└── package.json          # Dependencies
```

---

**Operator**: [VanshajR](https://github.com/VanshajR)
_Stay frosty._
