# REGICIDE - Online Chess Game

A beautiful, real-time multiplayer chess application built with Node.js, Express, and WebSocket technology. Play chess with other players online with a stunning medieval-inspired interface.

## Features

### Gameplay
- **Real-time multiplayer** - Play chess with another player in real-time using WebSocket connections
- **Full chess rules** - Complete implementation of standard chess rules including castling, en passant, and pawn promotion
- **Two move methods** - Drag-and-drop pieces or click-to-move interface
- **Game state visualization**
  - Legal move indicators with dots/rings
  - Last move highlighting
  - Check/checkmate detection with visual alerts
  - Captured pieces display for both players
  - Move history tracker

### User Experience
- **Spectator mode** - Additional users can join and watch the game
- **Player roles** - Clear indication of whether you're playing as White or Black
- **Responsive board** - Board flips automatically when playing as Black
- **Real-time updates** - All players see updates instantly
- **Connection status** - Visual indicator showing connection state
- **Toast notifications** - In-game alerts for important events
- **Pawn promotion modal** - Interactive modal for selecting promotion piece

### Design
- Elegant medieval-inspired UI with gold and dark theme
- Smooth animations and transitions
- Responsive layout that adapts to mobile screens
- Professional typography with Cinzel and IM Fell English fonts
- Ambient background effects with subtle texture overlays

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Web Framework**: Express.js 5.2.1
- **Real-time Communication**: Socket.io 4.8.3
- **Chess Logic**: chess.js 1.4.0
- **Templating**: EJS 4.0.1
- **CORS**: Enabled for cross-origin requests

### Frontend
- **HTML5** with responsive design
- **CSS3** with custom properties and animations
- **Vanilla JavaScript** (no framework dependencies)
- **Socket.io Client** for real-time communication
- **Tailwind CSS** via CDN for utility-first styling

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Setup

1. **Clone or download the project**
   ```bash
   cd chess
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   node app.js
   ```

4. **Access the application**
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## How to Play

### Getting Started
1. Open the application in your browser
2. The first visitor will automatically join as **White** (first player)
3. The second visitor will automatically join as **Black** (second player)
4. Any additional visitors will be assigned as **Spectators** and can watch the game
5. White makes the first move

### Making Moves
- **Drag and Drop**: Click and drag a piece to a valid square
- **Click to Move**:
  1. Click on a piece to select it (legal moves will appear as dots)
  2. Click on a highlighted square to move there
  3. Click the selected piece again to deselect

### Board Interface
- **Legal Move Indicators**: Dots on empty squares, rings on occupied squares
- **Last Move Highlight**: The most recent move is highlighted in gold
- **Check Alert**: King turns red when in check
- **Turn Indicator**: Status bar shows whose turn it is
- **Move Count**: Number of completed moves displays at the bottom

### Special Moves
- **Castling**: Available when conditions are met (piece alignment, no intervening pieces, king not in check)
- **En Passant**: Automatic capture available when applicable
- **Pawn Promotion**: A modal appears when a pawn reaches the end of the board - select your desired piece (Queen, Rook, Bishop, or Knight)

### Player Information
- **White Panel** (right): Shows the White player and captured Black pieces
- **Black Panel** (left): Shows the Black player and captured White pieces
- **Move History**: Center panel displays all moves in algebraic notation
- **Connection Status**: Green dot indicates active connection

## Project Structure

```
chess/
├── app.js                   # Main server file
├── package.json            # Project dependencies
├── package-lock.json       # Dependency lock file
├── public/
│   └── js/
│       └── chessgame.js    # Client-side game logic
└── views/
    └── index.ejs           # Main HTML template
```

## File Descriptions

### app.js
- Express server initialization
- Socket.io connection handling
- Player assignment (White/Black/Spectator)
- Move validation and broadcasting
- Game state management

### public/js/chessgame.js
- Chess board rendering and UI updates
- Piece movement (drag-and-drop and click-to-move)
- Board state synchronization
- Move history tracking
- Captured pieces display
- Player role management
- Toast notifications

### views/index.ejs
- HTML structure with responsive layout
- Embedded CSS with custom styling
- Beautiful chess-themed design
- Connection badge and game controls

## Game Logic

### Move Validation
- All moves are validated using chess.js library
- Only the player whose turn it is can make moves
- Invalid moves are rejected with a toast notification
- Check and checkmate detection is automatic

### Board State Synchronization
- The server maintains the authoritative board state
- All clients receive FEN (Forsyth-Edwards Notation) updates
- New players receive the current game state upon connection
- Moves are broadcast to all connected clients

### Player Management
- First connection becomes White
- Second connection becomes Black
- Additional connections become Spectators
- Players are unassigned when they disconnect
- New players can join mid-game

## Features Breakdown

### Status Indicators
- **⚔ Your Move**: It's your turn to play
- **⏳ Opponent's Move**: Waiting for opponent
- **👁 Spectating**: You're watching the game
- **⚠ In Check**: Your king is under attack
- **👑 Checkmate**: Game is over with a winner
- **🤝 Draw**: Game ended in a draw

### Notifications
- Connection status changes
- Role assignments
- Invalid move attempts
- Game end events (checkmate/draw)
- New game requests

## Responsive Design

The application includes responsive breakpoints:
- **Default**: Full layout with all panels visible
- **Mobile (Max 900px)**: Side panels hide, board scales down for better mobile experience

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

Possible features for future versions:
- Player authentication and user accounts
- Game history and ELO ratings
- Time controls (bullet, blitz, rapid, classical)
- Chess engine AI opponent
- Replay and PGN notation
- Chat functionality
- Draw and resignation options
- Player ratings and statistics

## Performance Notes

- Board rendering optimizes for 60 FPS
- WebSocket ensures minimal latency for real-time updates
- Efficient piece movement handling with visual debouncing
- Lightweight client-side chess validation before server confirmation

## Known Limitations

- No persistent game history between sessions
- No player authentication (game is open to anyone on network)
- No time controls or move timers
- No AI opponent (multiplayer only)
- Spectators are read-only (cannot interact)

## Troubleshooting

### Connection Issues
- Check if the server is running on port 3000
- Verify firewall settings allow WebSocket connections
- Try refreshing the page

### Board Not Updating
- Ensure Socket.io connection is active (green dot)
- Check browser console for errors
- Verify JavaScript is enabled

### Moves Not Working
- Make sure it's your turn (check the status bar)
- Ensure the move is legal according to chess rules
- Try using the click-to-move method if drag-and-drop isn't working

## License

ISC License - See package.json

## Author

Created by Shubhayan

---

**Enjoy your game of REGICIDE!** ♔♚
