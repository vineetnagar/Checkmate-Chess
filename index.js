const pieces = {
  r: "♜",
  n: "♞",
  b: "♝",
  q: "♛",
  k: "♚",
  p: "♟",
  R: "♖",
  N: "♘",
  B: "♗",
  Q: "♕",
  K: "♔",
  P: "♙",
};

const board = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"],
];

const initialBoard = board.map((row) => [...row]);

let selected = null;
let legalMoves = [];

document
  .querySelectorAll(
    ".line-1, .line-2, .line-3, .line-4, .line-5, .line-6, .line-7, .line-8"
  )
  .forEach((rowDiv, row) => {
    rowDiv.querySelectorAll("div").forEach((square, col) => {
      square.textContent = "";

      square.classList.remove("piece-black", "piece-white");

      square.dataset.row = row;
      square.dataset.col = col;

      const piece = board[row][col];

      if (piece) {
        square.textContent = pieces[piece];
        square.classList.add(
          "piece-size",
          "flex",
          "items-center",
          "justify-center"
        );
        if (piece === piece.toLowerCase()) {
          square.classList.add("piece-black");
        } else {
          square.classList.add("piece-white");
        }
      }

      square.addEventListener("click", () => {
        if (selected && isLegalMove(row, col)) {
          movePiece(row, col);
          clearHighlights();
          return;
        }

        if (board[row][col] === "" && !selected) return;

        if (board[row][col] !== "") {
          const pieceColor = getPieceColor(board[row][col]);
          if (pieceColor !== currentTurn) {
            return;
          }

          selected = { row, col, piece: board[row][col] };
          legalMoves = getMoves(selected.piece, row, col);

          clearHighlights();
          highlightMoves(legalMoves, selected.piece);
        }
      });
    });
  });

function isLegalMove(r, c) {
  return legalMoves.some(([mr, mc]) => mr === r && mc === c);
}

function movePiece(toRow, toCol) {
  const { row, col, piece } = selected;

  const fromSquare = document.querySelector(
    `[data-row="${row}"][data-col="${col}"]`
  );
  const toSquare = document.querySelector(
    `[data-row="${toRow}"][data-col="${toCol}"]`
  );

  if (!fromSquare || !toSquare) {
    const isPawn = piece.toLowerCase() === "p";
    const isWhitePawnAtEnd = piece === "P" && toRow === 0;
    const isBlackPawnAtEnd = piece === "p" && toRow === 7;

    if (isPawn && (isWhitePawnAtEnd || isBlackPawnAtEnd)) {
      board[toRow][toCol] = initialBoard[toRow][toCol];
      board[row][col] = "";
    } else {
      board[toRow][toCol] = piece;
      board[row][col] = "";
    }

    selected = null;
    legalMoves = [];
    clearHighlights();
    renderBoard();
    return;
  }

  const fromRect = fromSquare.getBoundingClientRect();
  const toRect = toSquare.getBoundingClientRect();

  const squareSize = fromRect.width; 
  const centerOffset = squareSize / 2;

  const fromCenterX = fromRect.left + centerOffset + window.scrollX;
  const fromCenterY = fromRect.top + centerOffset + window.scrollY;
  const toCenterX = toRect.left + centerOffset + window.scrollX;
  const toCenterY = toRect.top + centerOffset + window.scrollY;

  fromSquare.textContent = "";

  const animatingPiece = document.createElement("div");
  const colorClass =
    piece === piece.toLowerCase() ? "piece-black" : "piece-white";
  animatingPiece.className = `piece-animating text-5xl flex items-center justify-center ${colorClass}`;
  animatingPiece.textContent = pieces[piece];
  animatingPiece.style.width = squareSize + "px";
  animatingPiece.style.height = squareSize + "px";
  animatingPiece.style.display = "flex";
  animatingPiece.style.alignItems = "center";
  animatingPiece.style.justifyContent = "center";
  
  
  
  animatingPiece.style.top = fromCenterY - centerOffset + "px";
  animatingPiece.style.left = fromCenterX - centerOffset + "px";

  const computedStyle = window.getComputedStyle(fromSquare);
  animatingPiece.style.fontSize = computedStyle.fontSize;

  document.body.appendChild(animatingPiece);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      animatingPiece.style.top = toCenterY - centerOffset + "px";
      animatingPiece.style.left = toCenterX - centerOffset + "px";
    });
  });

  setTimeout(() => {
    const capturedPiece = board[toRow][toCol];
    const isKingCaptured = capturedPiece === "K" || capturedPiece === "k";

    const isPawn = piece.toLowerCase() === "p";
    const isWhitePawnAtEnd = piece === "P" && toRow === 0;
    const isBlackPawnAtEnd = piece === "p" && toRow === 7;

    if (isPawn && (isWhitePawnAtEnd || isBlackPawnAtEnd)) {
      board[toRow][toCol] = initialBoard[toRow][toCol];
      board[row][col] = "";
    } else {
      board[toRow][toCol] = piece;
      board[row][col] = "";
    }

    selected = null;
    legalMoves = [];
    clearHighlights();

    renderBoard();

    const userMoveText = document.querySelector(".userMove-text");
    if (userMoveText) {
      userMoveText.classList.add("hidden");
      userMoveText.classList.remove("fluctuate");
    }

    if (document.body.contains(animatingPiece)) {
      document.body.removeChild(animatingPiece);
    }

    if (checkGameEnd()) {
      return;
    }

    switchTurn();
  }, 400);
}

function getMoves(piece, row, col) {
  switch (piece.toLowerCase()) {
    case "p":
      return pawnMoves(piece, row, col);
    case "r":
      return rookMoves(piece, row, col);
    case "n":
      return knightMoves(row, col);
    case "b":
      return bishopMoves(piece, row, col);
    case "q":
      return queenMoves(piece, row, col);
    case "k":
      return kingMoves(row, col);
  }
}

function isOpponent(p1, p2) {
  return (
    (p1 === p1.toUpperCase() && p2 === p2.toLowerCase()) ||
    (p1 === p1.toLowerCase() && p2 === p2.toUpperCase())
  );
}

function pawnMoves(piece, row, col) {
  const moves = [];
  const dir = piece === "P" ? -1 : 1;
  const startRow = piece === "P" ? 6 : 1;

  if (board[row + dir]?.[col] === "") {
    moves.push([row + dir, col]);

    if (row === startRow && board[row + 2 * dir]?.[col] === "") {
      moves.push([row + 2 * dir, col]);
    }
  }

  for (let dc of [-1, 1]) {
    if (
      board[row + dir]?.[col + dc] &&
      board[row + dir][col + dc] !== "" &&
      isOpponent(piece, board[row + dir][col + dc])
    ) {
      moves.push([row + dir, col + dc]);
    }
  }

  return moves;
}

function rookMoves(piece, row, col) {
  const moves = [];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (let [dr, dc] of dirs) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      if (board[r][c] === "") {
        moves.push([r, c]);
      } else {
        if (isOpponent(piece, board[r][c])) {
          moves.push([r, c]);
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function knightMoves(row, col) {
  const moves = [];
  const jumps = [
    [2, 1],
    [2, -1],
    [-2, 1],
    [-2, -1],
    [1, 2],
    [1, -2],
    [-1, 2],
    [-1, -2],
  ];

  for (let [dr, dc] of jumps) {
    const r = row + dr;
    const c = col + dc;

    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      if (board[r][c] === "" || isOpponent(board[row][col], board[r][c])) {
        moves.push([r, c]);
      }
    }
  }

  return moves;
}

function bishopMoves(piece, row, col) {
  const moves = [];
  const dirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  for (let [dr, dc] of dirs) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      if (board[r][c] === "") {
        moves.push([r, c]);
      } else {
        if (isOpponent(piece, board[r][c])) {
          moves.push([r, c]);
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

function queenMoves(piece, row, col) {
  return [...rookMoves(piece, row, col), ...bishopMoves(piece, row, col)];
}

function kingMoves(row, col) {
  const moves = [];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];

  for (let [dr, dc] of dirs) {
    const r = row + dr;
    const c = col + dc;

    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      if (board[r][c] === "" || isOpponent(board[row][col], board[r][c])) {
        moves.push([r, c]);
      }
    }
  }

  return moves;
}

function renderBoard() {
  document
    .querySelectorAll(
      ".line-1, .line-2, .line-3, .line-4, .line-5, .line-6, .line-7, .line-8"
    )
    .forEach((rowDiv, row) => {
      rowDiv.querySelectorAll("div").forEach((square, col) => {
        square.textContent = "";

        square.classList.remove("piece-black", "piece-white");

        square.dataset.row = row;
        square.dataset.col = col;

        const piece = board[row][col];
        if (piece) {
          square.textContent = pieces[piece];
          square.classList.add(
            "piece-size",
            "flex",
            "items-center",
            "justify-center"
          );
          if (piece === piece.toLowerCase()) {
            square.classList.add("piece-black");
          } else {
            square.classList.add("piece-white");
          }
        }
      });
    });
}

function clearHighlights() {
  document.querySelectorAll(".highlight").forEach((sq) => {
    sq.classList.remove(
      "ring-4",
      "ring-green-400/70",
      "ring-red-900",
      "ring-inset",
      "highlight"
    );
  });
}

function highlightMoves(moves, selectedPiece) {
  moves.forEach(([r, c]) => {
    const square = document.querySelector(`[data-row="${r}"][data-col="${c}"]`);

    if (square) {
      const targetPiece = board[r][c];
      const isCapture =
        targetPiece !== "" && isOpponent(selectedPiece, targetPiece);

      square.classList.add(
        "ring-4",
        isCapture ? "ring-red-900" : "ring-green-400/70",
        "ring-inset",
        "highlight"
      );
    }
  });
}

let currentTurn = "white";
function getPieceColor(piece) {
  if (!piece) return null;
  return piece === piece.toUpperCase() ? "white" : "black";
}

function hideMoveText() {
  const userMoveText = document.querySelector(".userMove-text");
  const compMoveText = document.querySelector(".compMoveText");

  if (userMoveText) {
    userMoveText.classList.add("hidden");
    userMoveText.classList.remove("fluctuate");
  }
  if (compMoveText) {
    compMoveText.classList.add("hidden");
    compMoveText.classList.remove("fluctuate");
  }
}

function updateMoveTextDisplay() {
  const userMoveText = document.querySelector(".userMove-text");
  const compMoveText = document.querySelector(".compMoveText");

  if (currentTurn === "white") {
    if (userMoveText) {
      userMoveText.classList.remove("hidden");
      userMoveText.classList.add("fluctuate");
    }
    if (compMoveText) {
      compMoveText.classList.add("hidden");
      compMoveText.classList.remove("fluctuate");
    }
  } else {
    if (compMoveText) {
      compMoveText.classList.remove("hidden");
      compMoveText.classList.add("fluctuate");
    }
    if (userMoveText) {
      userMoveText.classList.add("hidden");
      userMoveText.classList.remove("fluctuate");
    }
  }
}

function switchTurn() {
  currentTurn = currentTurn === "white" ? "black" : "white";
  selected = null;
  legalMoves = [];
  clearHighlights();
  updateMoveTextDisplay();

  if (currentTurn === "black") {
    setTimeout(() => {
      computerMove();
    }, 2000);
  }
}

function makeMoveProgrammatically(fromRow, fromCol, toRow, toCol) {
  const piece = board[fromRow][fromCol];
  if (!piece) return false;

  const isPawn = piece.toLowerCase() === "p";
  const isWhitePawnAtEnd = piece === "P" && toRow === 0;
  const isBlackPawnAtEnd = piece === "p" && toRow === 7;

  if (isPawn && (isWhitePawnAtEnd || isBlackPawnAtEnd)) {
    board[toRow][toCol] = initialBoard[toRow][toCol];
    board[fromRow][fromCol] = "";
  } else {
    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = "";
  }

  renderBoard();
  return true;
}

function getAllPossibleMoves(color) {
  const moves = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && getPieceColor(piece) === color) {
        const pieceMoves = getMoves(piece, row, col);
        pieceMoves.forEach(([toRow, toCol]) => {
          moves.push({ fromRow: row, fromCol: col, toRow, toCol, piece });
        });
      }
    }
  }
  return moves;
}

function findKing(color) {
  const kingPiece = color === "white" ? "K" : "k";
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (board[row][col] === kingPiece) {
        return { row, col };
      }
    }
  }
  return null;
}

function isKingInCheck(color) {
  const king = findKing(color);
  if (!king) return true;

  const opponentColor = color === "white" ? "black" : "white";
  const opponentMoves = getAllPossibleMoves(opponentColor);

  return opponentMoves.some(
    (move) => move.toRow === king.row && move.toCol === king.col
  );
}

function isCheckmate(color) {
  if (!isKingInCheck(color)) return false;

  const allMoves = getAllPossibleMoves(color);

  for (const move of allMoves) {
    const { fromRow, fromCol, toRow, toCol, piece } = move;
    const capturedPiece = board[toRow][toCol];

    board[toRow][toCol] = piece;
    board[fromRow][fromCol] = "";

    const stillInCheck = isKingInCheck(color);

    board[fromRow][fromCol] = piece;
    board[toRow][toCol] = capturedPiece;

    if (!stillInCheck) {
      return false;
    }
  }

  return true;
}

function checkGameEnd() {
  const whiteCheckmate = isCheckmate("white");
  const blackCheckmate = isCheckmate("black");
  const whiteKing = findKing("white");
  const blackKing = findKing("black");

  if (!whiteKing) {
    showGameOverPopup(false, "King Captured! Computer Wins!");
    return true;
  }
  if (!blackKing) {
    showGameOverPopup(true, "King Captured! You Win!");
    return true;
  }
  if (whiteCheckmate) {
    showGameOverPopup(false, "CHECKMATE! Computer Wins!");
    return true;
  }
  if (blackCheckmate) {
    showGameOverPopup(true, "CHECKMATE! You Win!");
    return true;
  }
  return false;
}

function showGameOverPopup(playerWon, message) {
  const popup = document.getElementById("gameOverPopup");
  const popupTitle = document.getElementById("popupTitle");
  const popupMessage = document.getElementById("popupMessage");
  const popupSubtext = document.getElementById("popupSubtext");

  popupTitle.textContent = message;

  const didPlayerWin = playerWon === true;
  if (didPlayerWin) {
    popupMessage.textContent = "🎉 Outstanding Performance! 🎉";
    popupSubtext.textContent =
      "You played brilliantly! The throne is yours. Ready for another challenge?";
  } else {
    popupMessage.textContent = "💀 Tough Luck, Champion! 💀";
    popupSubtext.textContent =
      "The computer got the better of you this time. But every defeat is a lesson. Will you rise again?";
  }

  popup.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function hideGameOverPopup() {
  const popup = document.getElementById("gameOverPopup");
  popup.classList.add("hidden");
  document.body.style.overflow = "auto";
}

function restartGame() {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      board[row][col] = initialBoard[row][col];
    }
  }

  currentTurn = "white";
  selected = null;
  legalMoves = [];
  clearHighlights();
  renderBoard();
  updateMoveTextDisplay();
  hideGameOverPopup();
}

const pieceValues = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
  P: 1,
  N: 3,
  B: 3,
  R: 5,
  Q: 9,
  K: 100,
};

function evaluateMove(move) {
  let score = 0;
  const { fromRow, fromCol, toRow, toCol, piece } = move;

  const capturedPiece = board[toRow][toCol];
  if (capturedPiece) {
    score += pieceValues[capturedPiece] * 10;
  }

  const centerSquares = [
    [3, 3],
    [3, 4],
    [4, 3],
    [4, 4],
  ];
  for (const [r, c] of centerSquares) {
    if (toRow === r && toCol === c) {
      score += 2;
    }
  }

  const extendedCenter = [
    [2, 2],
    [2, 3],
    [2, 4],
    [2, 5],
    [3, 2],
    [3, 5],
    [4, 2],
    [4, 5],
    [5, 2],
    [5, 3],
    [5, 4],
    [5, 5],
  ];
  for (const [r, c] of extendedCenter) {
    if (toRow === r && toCol === c) {
      score += 1;
    }
  }

  if (piece.toLowerCase() !== "p" && piece.toLowerCase() !== "k") {
    if (getPieceColor(piece) === "black" && fromRow === 0) {
      score += 1;
    }
    if (getPieceColor(piece) === "white" && fromRow === 7) {
      score += 1;
    }
  }

  score += Math.random() * 0.5;

  return score;
}

function computerMove() {
  const allMoves = getAllPossibleMoves("black");
  if (allMoves.length === 0) {
    const compMoveText = document.querySelector(".compMoveText");
    if (compMoveText) {
      compMoveText.classList.add("hidden");
      compMoveText.classList.remove("fluctuate");
    }
    checkGameEnd();
    return;
  }

  let bestMove = allMoves[0];
  let bestScore = evaluateMove(bestMove);

  for (const move of allMoves) {
    const score = evaluateMove(move);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  const { fromRow, fromCol, toRow, toCol, piece } = bestMove;

  const fromSquare = document.querySelector(
    `[data-row="${fromRow}"][data-col="${fromCol}"]`
  );
  const toSquare = document.querySelector(
    `[data-row="${toRow}"][data-col="${toCol}"]`
  );

  if (!fromSquare || !toSquare) {
    makeMoveProgrammatically(fromRow, fromCol, toRow, toCol);
    const compMoveText = document.querySelector(".compMoveText");
    if (compMoveText) {
      compMoveText.classList.add("hidden");
      compMoveText.classList.remove("fluctuate");
    }
    if (!checkGameEnd()) {
      switchTurn();
    }
    return;
  }

  const fromRect = fromSquare.getBoundingClientRect();
  const toRect = toSquare.getBoundingClientRect();

  const squareSize = fromRect.width;
  const centerOffset = squareSize / 2;

  const fromCenterX = fromRect.left + centerOffset + window.scrollX;
  const fromCenterY = fromRect.top + centerOffset + window.scrollY;
  const toCenterX = toRect.left + centerOffset + window.scrollX;
  const toCenterY = toRect.top + centerOffset + window.scrollY;

  fromSquare.textContent = "";

  const animatingPiece = document.createElement("div");
  const colorClass =
    piece === piece.toLowerCase() ? "piece-black" : "piece-white";
  animatingPiece.className = `piece-animating text-5xl flex items-center justify-center ${colorClass}`;
  animatingPiece.textContent = pieces[piece];
  animatingPiece.style.width = squareSize + "px";
  animatingPiece.style.height = squareSize + "px";
  animatingPiece.style.display = "flex";
  animatingPiece.style.alignItems = "center";
  animatingPiece.style.justifyContent = "center";
  
  const computedStyle = window.getComputedStyle(fromSquare);
  animatingPiece.style.fontSize = computedStyle.fontSize;

  animatingPiece.style.top = fromCenterY - centerOffset + "px";
  animatingPiece.style.left = fromCenterX - centerOffset + "px";

  document.body.appendChild(animatingPiece);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      animatingPiece.style.top = toCenterY - centerOffset + "px";
      animatingPiece.style.left = toCenterX - centerOffset + "px";
    });
  });

  setTimeout(() => {
    const capturedPiece = board[toRow][toCol];
    const isKingCaptured = capturedPiece === "K" || capturedPiece === "k";

    makeMoveProgrammatically(fromRow, fromCol, toRow, toCol);

    if (document.body.contains(animatingPiece)) {
      document.body.removeChild(animatingPiece);
    }

    const compMoveText = document.querySelector(".compMoveText");
    if (compMoveText) {
      compMoveText.classList.add("hidden");
      compMoveText.classList.remove("fluctuate");
    }

    if (isKingCaptured) {
      const playerWon = capturedPiece !== "K";
      showGameOverPopup(
        playerWon,
        playerWon ? "CHECKMATE! You Win!" : "CHECKMATE! Computer Wins!"
      );
      return;
    }

    if (checkGameEnd()) {
      return;
    }

    switchTurn();
  }, 400);
}

updateMoveTextDisplay();
