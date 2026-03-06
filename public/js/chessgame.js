const socket = io();
const chess = new Chess();
const boardElement = document.getElementById("chessboard");

let draggedPiece = null;
let playerRole = null;
let sourceSquare = null;
let selectedSquare = null;
let legalMoves = [];
let lastMove = null;
let moveHistory = [];
let capturedByWhite = [];
let capturedByBlack = [];
let pendingPromotion = null;

const unicodePieces = {
    wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
    bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟"
};

const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const toChessNotation = (row, col) => {
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    return files[col] + (8 - row);
};

// ─── Toast ───────────────────────────────────────────────
let toastTimer = null;
const showToast = (msg, isError = false) => {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = "toast show" + (isError ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
};

// ─── Status bar ───────────────────────────────────────────
const updateStatus = () => {
    const icon = document.getElementById("status-icon");
    const text = document.getElementById("status-text");
    const turnEl = document.getElementById("turn-indicator");
    const moveCountEl = document.getElementById("move-count");

    const turn = chess.turn();
    turnEl.textContent = turn === "w" ? "White" : "Black";
    moveCountEl.textContent = Math.floor(moveHistory.length / 2);

    // Turn dot indicators
    document.getElementById("white-turn-dot").classList.toggle("hidden", turn !== "w" || chess.game_over());
    document.getElementById("black-turn-dot").classList.toggle("hidden", turn !== "b" || chess.game_over());

    if (chess.in_checkmate()) {
        const winner = turn === "w" ? "Black" : "White";
        icon.textContent = "👑";
        text.textContent = `${winner} wins by checkmate`;
        text.className = "status-text checkmate";
        showToast(`👑 Checkmate! ${winner} wins!`);
    } else if (chess.in_draw()) {
        icon.textContent = "🤝";
        text.textContent = "Draw";
        text.className = "status-text";
        showToast("The game is a draw");
    } else if (chess.in_check()) {
        const inCheck = turn === "w" ? "White" : "Black";
        icon.textContent = "⚠";
        text.textContent = `${inCheck} is in check`;
        text.className = "status-text check";
    } else if (!playerRole) {
        icon.textContent = "👁";
        text.textContent = "Spectating";
        text.className = "status-text spectator";
    } else {
        const isMyTurn = chess.turn() === playerRole;
        icon.textContent = isMyTurn ? "⚔" : "⏳";
        text.textContent = isMyTurn ? "Your move" : "Opponent's move";
        text.className = "status-text";
    }
};

// ─── Captured pieces ──────────────────────────────────────
const updateCaptured = () => {
    const whiteEl = document.getElementById("white-captured");
    const blackEl = document.getElementById("black-captured");
    whiteEl.textContent = capturedByWhite.map(p => unicodePieces["b" + p.toUpperCase()]).join(" ");
    blackEl.textContent = capturedByBlack.map(p => unicodePieces["w" + p.toUpperCase()]).join(" ");
};

// ─── Move history ─────────────────────────────────────────
const updateMoveList = () => {
    const list = document.getElementById("move-list");
    list.innerHTML = "";
    for (let i = 0; i < moveHistory.length; i += 2) {
        const pair = document.createElement("div");
        pair.className = "move-pair";
        const num = document.createElement("span");
        num.className = "move-num";
        num.textContent = Math.floor(i / 2) + 1 + ".";
        pair.appendChild(num);

        const w = document.createElement("span");
        w.className = "move-san" + (i === moveHistory.length - 1 ? " latest" : "");
        w.textContent = moveHistory[i];
        pair.appendChild(w);

        if (moveHistory[i + 1]) {
            const b = document.createElement("span");
            b.className = "move-san" + (i + 1 === moveHistory.length - 1 ? " latest" : "");
            b.textContent = moveHistory[i + 1];
            pair.appendChild(b);
        }

        list.appendChild(pair);
    }
    list.scrollTop = list.scrollHeight;
};

// ─── Legal moves highlight ────────────────────────────────
const getLegalMovesFrom = (row, col) => {
    const from = toChessNotation(row, col);
    return chess.moves({ square: from, verbose: true }).map(m => m.to);
};

// ─── Promotion modal ─────────────────────────────────────
const showPromotionModal = (color, callback) => {
    const modal = document.getElementById("promo-modal");
    const choices = document.getElementById("promo-choices");
    choices.innerHTML = "";
    const pieces = ["q", "r", "b", "n"];
    pieces.forEach(p => {
        const btn = document.createElement("button");
        btn.className = "promo-btn";
        btn.textContent = unicodePieces[color + p.toUpperCase()];
        btn.title = { q: "Queen", r: "Rook", b: "Bishop", n: "Knight" }[p];
        btn.onclick = () => {
            modal.classList.remove("show");
            callback(p);
        };
        choices.appendChild(btn);
    });
    modal.classList.add("show");
};

// ─── Handle move ──────────────────────────────────────────
const handleMove = (source, target, promotion = null) => {
    const from = toChessNotation(source.row, source.col);
    const to = toChessNotation(target.row, target.col);

    // Check if this is a promotion move
    const piece = chess.get(from);
    const isPromotion = piece && piece.type === "p" &&
        ((piece.color === "w" && target.row === 0) || (piece.color === "b" && target.row === 7));

    if (isPromotion && !promotion) {
        pendingPromotion = { source, target };
        showPromotionModal(piece.color, (promo) => {
            handleMove(source, target, promo);
        });
        return;
    }

    const move = chess.move({ from, to, promotion: promotion || "q" });

    if (move) {
        // Track captures
        if (move.captured) {
            if (move.color === "w") capturedByWhite.push(move.captured);
            else capturedByBlack.push(move.captured);
        }

        moveHistory.push(move.san);
        lastMove = { from, to };
        socket.emit("move", move);

        selectedSquare = null;
        legalMoves = [];
        renderBoard();
    } else {
        showToast("Illegal move", true);
        selectedSquare = null;
        legalMoves = [];
        renderBoard();
    }
};

// ─── Render board ─────────────────────────────────────────
const renderBoard = () => {
    const board = chess.board();
    boardElement.innerHTML = "";

    const displayBoard = playerRole === "b"
        ? [...board].reverse().map(row => [...row].reverse())
        : board;

    // Update rank/file labels for flipped board
    const rankLabels = document.getElementById("rank-labels");
    const fileLabels = document.getElementById("file-labels");
    if (playerRole === "b") {
        rankLabels.innerHTML = "<span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span>";
        fileLabels.innerHTML = "<span>h</span><span>g</span><span>f</span><span>e</span><span>d</span><span>c</span><span>b</span><span>a</span>";
    } else {
        rankLabels.innerHTML = "<span>8</span><span>7</span><span>6</span><span>5</span><span>4</span><span>3</span><span>2</span><span>1</span>";
        fileLabels.innerHTML = "<span>a</span><span>b</span><span>c</span><span>d</span><span>e</span><span>f</span><span>g</span><span>h</span>";
    }

    displayBoard.forEach((row, rowIndex) => {
        row.forEach((square, squareIndex) => {
            const actualRow = playerRole === "b" ? 7 - rowIndex : rowIndex;
            const actualCol = playerRole === "b" ? 7 - squareIndex : squareIndex;
            const notation = toChessNotation(actualRow, actualCol);

            const squareEl = document.createElement("div");
            squareEl.classList.add("square", (rowIndex + squareIndex) % 2 === 0 ? "light" : "dark");
            squareEl.dataset.row = actualRow;
            squareEl.dataset.col = actualCol;

            // Last move highlight
            if (lastMove && (notation === lastMove.from || notation === lastMove.to)) {
                squareEl.classList.add("last-move");
            }
 
            // Selected square highlight
            if (selectedSquare && selectedSquare.row === actualRow && selectedSquare.col === actualCol) {
                squareEl.classList.add("highlighted");
            }

            // Legal move dots
            if (legalMoves.includes(notation)) {
                squareEl.classList.add("legal-move");
                if (square) squareEl.classList.add("has-piece");
            }

            // Check highlight
            if (chess.in_check()) {
                const kingColor = chess.turn();
                if (square && square.type === "k" && square.color === kingColor) {
                    squareEl.classList.add("in-check");
                }
            }

            if (square) {
                const pieceEl = document.createElement("div");
                const key = square.color + square.type.toUpperCase();
                pieceEl.classList.add("piece", square.color === "w" ? "white" : "black");
                pieceEl.textContent = unicodePieces[key];

                const isMyPiece = playerRole === square.color;
                const isMyTurn = chess.turn() === playerRole;
                const canDrag = isMyPiece && isMyTurn && !chess.game_over();
                pieceEl.draggable = canDrag;
                if (canDrag) pieceEl.classList.add("draggable");

                // Click to select
                pieceEl.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (!canDrag) return;

                    if (selectedSquare && selectedSquare.row === actualRow && selectedSquare.col === actualCol) {
                        // Deselect
                        selectedSquare = null;
                        legalMoves = [];
                    } else {
                        selectedSquare = { row: actualRow, col: actualCol };
                        legalMoves = getLegalMovesFrom(actualRow, actualCol);
                    }
                    renderBoard();
                });

                // Click on legal move target (via piece click)
                if (selectedSquare && legalMoves.includes(notation) && selectedSquare.row !== actualRow || selectedSquare && legalMoves.includes(notation) && selectedSquare.col !== actualCol) {
                    squareEl.style.cursor = "pointer";
                }

                // Drag events
                pieceEl.addEventListener("dragstart", (e) => {
                    if (!canDrag) return;
                    draggedPiece = square;
                    sourceSquare = { row: actualRow, col: actualCol };
                    legalMoves = getLegalMovesFrom(actualRow, actualCol);
                    e.dataTransfer.setData("text/plain", "");
                    setTimeout(() => pieceEl.classList.add("dragging"), 0);
                    renderBoard();
                });

                pieceEl.addEventListener("dragend", () => {
                    pieceEl.classList.remove("dragging");
                    draggedPiece = null;
                    sourceSquare = null;
                    legalMoves = [];
                    renderBoard();
                });

                squareEl.appendChild(pieceEl);
            }

            // Square click (for click-to-move)
            squareEl.addEventListener("click", () => {
                if (selectedSquare) {
                    const target = { row: actualRow, col: actualCol };
                    if (selectedSquare.row === actualRow && selectedSquare.col === actualCol) {
                        selectedSquare = null;
                        legalMoves = [];
                        renderBoard();
                        return;
                    }
                    if (legalMoves.includes(notation)) {
                        handleMove(selectedSquare, target);
                    } else {
                        // Maybe select a new piece
                        const p = chess.get(notation);
                        if (p && p.color === playerRole && chess.turn() === playerRole) {
                            selectedSquare = { row: actualRow, col: actualCol };
                            legalMoves = getLegalMovesFrom(actualRow, actualCol);
                            renderBoard();
                        } else {
                            selectedSquare = null;
                            legalMoves = [];
                            renderBoard();
                        }
                    }
                }
            });

            squareEl.addEventListener("dragover", (e) => e.preventDefault());

            squareEl.addEventListener("drop", (e) => {
                e.preventDefault();
                if (draggedPiece && sourceSquare) {
                    const target = { row: actualRow, col: actualCol };
                    handleMove(sourceSquare, target);
                    draggedPiece = null;
                    sourceSquare = null;
                }
            });

            boardElement.appendChild(squareEl);
        });
    });

    updateStatus();
    updateCaptured();
    updateMoveList();
};

// ─── Role UI ──────────────────────────────────────────────
const updateRoleUI = () => {
    const roleInfo = document.getElementById("role-info");
    const rolePiece = document.getElementById("role-piece");
    const whiteName = document.getElementById("white-name");
    const blackName = document.getElementById("black-name");
    const whiteBadge = document.getElementById("white-badge");
    const blackBadge = document.getElementById("black-badge");

    if (playerRole === "w") {
        roleInfo.innerHTML = 'You play as <strong style="color:var(--cream)">White</strong><br><span style="color:var(--gold-dim);font-style:italic;">First to move</span>';
        rolePiece.textContent = "♔";
        whiteName.textContent = "You";
        whiteBadge.textContent = "You · White";
        blackName.textContent = "Opponent";
        blackBadge.textContent = "Black";
    } else if (playerRole === "b") {
        roleInfo.innerHTML = 'You play as <strong style="color:var(--cream)">Black</strong><br><span style="color:var(--gold-dim);font-style:italic;">Second to move</span>';
        rolePiece.textContent = "♚";
        blackName.textContent = "You";
        blackBadge.textContent = "You · Black";
        whiteName.textContent = "Opponent";
        whiteBadge.textContent = "White";
    } else {
        roleInfo.innerHTML = 'You are <strong style="color:var(--gold-dim)">Spectating</strong><br><span style="color:var(--gold-dim);font-style:italic;">Watch the game</span>';
        rolePiece.textContent = "👁";
    }
};

// ─── New game request ─────────────────────────────────────
const requestNewGame = () => {
    if (confirm("Request a new game? This will reset the board.")) {
        socket.emit("newGame");
    }
};

// ─── Socket events ────────────────────────────────────────
socket.on("connect", () => {
    document.getElementById("conn-dot").classList.remove("disconnected");
    document.getElementById("conn-text").textContent = "Connected";
});

socket.on("disconnect", () => {
    document.getElementById("conn-dot").classList.add("disconnected");
    document.getElementById("conn-text").textContent = "Disconnected";
    showToast("Connection lost", true);
});

socket.on("playerRole", (role) => {
    playerRole = role;
    updateRoleUI();
    renderBoard();
    showToast(role === "w" ? "You are White — make the first move" : "You are Black — await White's move");
});

socket.on("spectatorRole", () => {
    playerRole = null;
    updateRoleUI();
    renderBoard();
    showToast("Spectating the game");
});

socket.on("boardState", (fen) => {
    chess.load(fen);
    renderBoard();
});

socket.on("move", (move) => {
    const result = chess.move(move);
    if (result) {
        if (result.captured) {
            if (result.color === "w") capturedByWhite.push(result.captured);
            else capturedByBlack.push(result.captured);
        }
        moveHistory.push(result.san);
        lastMove = { from: result.from, to: result.to };
        selectedSquare = null;
        legalMoves = [];
        renderBoard();
    }
});

socket.on("invalidMove", () => {
    showToast("Invalid move", true);
});

// ─── Init ─────────────────────────────────────────────────
renderBoard();