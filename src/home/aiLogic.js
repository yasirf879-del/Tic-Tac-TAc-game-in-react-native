
import { checkWinner } from "./gameLogic";

const minimax = (board, isMaximizing) => {
  const result = checkWinner(board);

  if (result?.player === "O") return 10;
  if (result?.player === "X") return -10;

  if (!board.includes("")) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let i = 0; i < board.length; i++) {
      if (board[i] === "") {
        board[i] = "O";

        const score = minimax(board, false);

        board[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }

    return bestScore;
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < board.length; i++) {
      if (board[i] === "") {
        board[i] = "X";

        const score = minimax(board, true);

        board[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }

    return bestScore;
  }
};

export const getBestMove = (board) => {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      board[i] = "O";

      const score = minimax(board, false);

      board[i] = "";

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
};
