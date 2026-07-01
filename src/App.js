import React, { useState, useEffect, useRef } from 'react';
import { Brain, User, RotateCcw, Trophy, Zap, Clock, History, Moon, Sun, Volume2, VolumeX, Play } from 'lucide-react';

const TicTacToeAI = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [scores, setScores] = useState({ player: 0, ai: 0, draws: 0 });
  const [difficulty, setDifficulty] = useState('impossible');
  const [thinking, setThinking] = useState(false);
  const [lastMove, setLastMove] = useState(null);
  const [moveCount, setMoveCount] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameHistory, setGameHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [moveTime, setMoveTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [winningLine, setWinningLine] = useState(null);
  const timerRef = useRef(null);

  // Sound effects
  const playSound = (type) => {
    if (!soundEnabled) return;
    const audio = new Audio();
    const sounds = {
      move: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVqzn77BdGAg+ltryxnMnBSl+zPLaizsIGGS57OihUhELTKXh8bllHAU2jdXzyn0vBSF1xe/glUcNDlOp5vCsWBYJPJjZ88p0KAUme8rx3I4+CRdivO3mnlARDEyn4/K4Yx0GOI/W8cmAMAYhb8Tv45ZIDw5UquXwrVoXCT2X2vPKdSgFJ3vK8dyNPgkXYbvs5p5QEgxMp+Pyu2McBjiP1vLJgDAGIW/E7+OWRw8OVKrl8K1aFwk9l9rzyn0uBSh6yvHcjT4JF2G77OaeUBIMTKfj8rpjHAY4j9byyn4vBSFuxPDklUcPDlSp5O+sWhcJPZfa88p9LgUoesrx3I0+CRdhu+zmn1ASDEyn4/K6YxwGOI/W8sp+LwUhbsTv5JVHDw5UqeTvrFoXCT2X2vPKfS4FKHrK8dyNPgkXYbvs5p9QEgxMp+PyumMcBjiP1vLKfi8FIW7E7+SVRw8OVKnk76xaFwk9l9rzyn0uBSh6yvHcjT4JF2G77OafUBIMTKfj8rpjHAY4j9byyoAvBiFuxPDjlUcPDlSp5O+sWhcJPZfa88p9LgUoe',
      win: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8t',
      lose: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8t'
    };
    audio.src = sounds[type] || sounds.move;
    audio.volume = 0.3;
    audio.play().catch(() => {});
  };

  // Timer
  useEffect(() => {
    if (isTimerRunning && !gameOver) {
      timerRef.current = setInterval(() => {
        setMoveTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning, gameOver]);

  // Winning combinations
  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  // Check winner
  const checkWinner = (currentBoard) => {
    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], pattern };
      }
    }
    if (currentBoard.every(cell => cell !== null)) {
      return { winner: 'draw', pattern: null };
    }
    return null;
  };

  // Minimax algorithm with Alpha-Beta Pruning
  const minimax = (currentBoard, depth, isMaximizing, alpha, beta) => {
    const result = checkWinner(currentBoard);
    
    if (result) {
      if (result.winner === 'O') return 10 - depth;
      if (result.winner === 'X') return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'O';
          const score = minimax(currentBoard, depth + 1, false, alpha, beta);
          currentBoard[i] = null;
          maxScore = Math.max(score, maxScore);
          alpha = Math.max(alpha, score);
          if (beta <= alpha) break;
        }
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'X';
          const score = minimax(currentBoard, depth + 1, true, alpha, beta);
          currentBoard[i] = null;
          minScore = Math.min(score, minScore);
          beta = Math.min(beta, score);
          if (beta <= alpha) break;
        }
      }
      return minScore;
    }
  };

  // Find best move for AI
  const findBestMove = (currentBoard) => {
    let bestScore = -Infinity;
    let bestMove = null;

    if (difficulty === 'easy' && Math.random() < 0.7) {
      const availableMoves = currentBoard
        .map((cell, idx) => cell === null ? idx : null)
        .filter(idx => idx !== null);
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (difficulty === 'medium' && Math.random() < 0.3) {
      const availableMoves = currentBoard
        .map((cell, idx) => cell === null ? idx : null)
        .filter(idx => idx !== null);
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = 'O';
        const score = minimax([...currentBoard], 0, false, -Infinity, Infinity);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  };

  // AI makes a move
  useEffect(() => {
    if (!isPlayerTurn && !gameOver) {
      setThinking(true);
      
      const timer = setTimeout(() => {
        const move = findBestMove([...board]);
        if (move !== null) {
          const newBoard = [...board];
          newBoard[move] = 'O';
          setBoard(newBoard);
          setLastMove(move);
          setIsPlayerTurn(true);
          setThinking(false);
          setMoveCount(prev => prev + 1);
          playSound('move');

          const result = checkWinner(newBoard);
          if (result) {
            handleGameEnd(result, newBoard);
          }
        }
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, gameOver, board]);

  // Handle game end
  const handleGameEnd = (result, finalBoard) => {
    setGameOver(true);
    setWinner(result.winner);
    setWinningLine(result.pattern);
    setIsTimerRunning(false);

    // Update scores
    if (result.winner === 'O') {
      setScores(prev => ({ ...prev, ai: prev.ai + 1 }));
      playSound('lose');
    } else if (result.winner === 'X') {
      setScores(prev => ({ ...prev, player: prev.player + 1 }));
      playSound('win');
    } else {
      setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
      playSound('move');
    }

    // Add to history
    const newGame = {
      board: finalBoard,
      winner: result.winner,
      moves: moveCount + 1,
      time: moveTime,
      timestamp: new Date().toLocaleString()
    };
    setGameHistory(prev => [newGame, ...prev].slice(0, 10));
  };

  // Handle player move
  const handleClick = (index) => {
    if (board[index] || gameOver || !isPlayerTurn) return;

    if (!isTimerRunning) setIsTimerRunning(true);

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setLastMove(index);
    setIsPlayerTurn(false);
    setMoveCount(prev => prev + 1);
    playSound('move');

    const result = checkWinner(newBoard);
    if (result) {
      handleGameEnd(result, newBoard);
    }
  };

  // Reset game
  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
    setWinner(null);
    setLastMove(null);
    setMoveCount(0);
    setMoveTime(0);
    setIsTimerRunning(false);
    setWinningLine(null);
  };

  // Reset scores
  const resetScores = () => {
    setScores({ player: 0, ai: 0, draws: 0 });
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Replay game from history
  const replayGame = (game) => {
    setBoard(game.board);
    setGameOver(true);
    setWinner(game.winner);
    setShowHistory(false);
  };

  const bgClass = darkMode 
    ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900' 
    : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500';

  const cardClass = darkMode
    ? 'bg-gray-800/95 border-gray-700'
    : 'bg-white/95 border-white/50';

  const textClass = darkMode ? 'text-white' : 'text-gray-800';

  return (
    <div className={`min-h-screen ${bgClass} flex items-center justify-center p-4 transition-colors duration-500`}>
      <div className="max-w-5xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 flex items-center justify-center gap-3 drop-shadow-lg">
            <Brain className="w-12 h-12 text-yellow-300 animate-pulse" />
            Tic-Tac-Toe AI
          </h1>
          <p className="text-white/90 font-medium">Challenge the Unbeatable AI!</p>
          
          {/* Mode toggles */}
          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              Sound
            </button>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-all"
            >
              <History className="w-5 h-5" />
              History
            </button>
          </div>
        </div>

        {/* History Modal */}
        {showHistory && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowHistory(false)}>
            <div className={`${cardClass} rounded-xl p-6 max-w-2xl w-full max-h-96 overflow-y-auto shadow-2xl`} onClick={(e) => e.stopPropagation()}>
              <h3 className={`${textClass} text-2xl font-bold mb-4 flex items-center gap-2`}>
                <History className="w-6 h-6" />
                Game History
              </h3>
              {gameHistory.length === 0 ? (
                <p className={`${textClass} text-center py-8`}>No games played yet!</p>
              ) : (
                <div className="space-y-3">
                  {gameHistory.map((game, idx) => (
                    <div key={idx} className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-lg p-4 flex justify-between items-center`}>
                      <div>
                        <p className={`${textClass} font-semibold`}>
                          {game.winner === 'X' ? '🎉 You Won!' : game.winner === 'O' ? '🤖 AI Won' : '🤝 Draw'}
                        </p>
                        <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} text-sm`}>
                          {game.moves} moves • {formatTime(game.time)} • {game.timestamp}
                        </p>
                      </div>
                      <button
                        onClick={() => replayGame(game)}
                        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                      >
                        <Play className="w-4 h-4" />
                        View
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Panel */}
          <div className="space-y-4">
            {/* Timer & Stats */}
            <div className={`${cardClass} backdrop-blur-md rounded-xl p-5 shadow-2xl border-2`}>
              <h3 className={`${textClass} font-bold mb-3 flex items-center gap-2`}>
                <Clock className="w-5 h-5 text-blue-500" />
                Game Stats
              </h3>
              <div className={`${textClass} space-y-2`}>
                <div className="flex justify-between">
                  <span>Time:</span>
                  <span className="font-bold text-xl">{formatTime(moveTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Moves:</span>
                  <span className="font-bold text-xl">{moveCount}</span>
                </div>
              </div>
            </div>

            {/* Difficulty */}
            <div className={`${cardClass} backdrop-blur-md rounded-xl p-5 shadow-2xl border-2`}>
              <h3 className={`${textClass} font-bold mb-3 flex items-center gap-2`}>
                <Zap className="w-5 h-5 text-orange-500" />
                Difficulty
              </h3>
              <select
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  resetGame();
                }}
                className={`w-full ${darkMode ? 'bg-gray-700 text-white' : 'bg-gradient-to-r from-purple-100 to-pink-100 text-gray-800'} font-semibold rounded-lg p-2 border-2 border-purple-400`}
                disabled={!gameOver && board.some(cell => cell !== null)}
              >
                <option value="easy">Easy (Beatable)</option>
                <option value="medium">Medium (Hard)</option>
                <option value="impossible">Impossible (Unbeatable)</option>
              </select>
            </div>

            {/* Scoreboard */}
            <div className={`${cardClass} backdrop-blur-md rounded-xl p-5 shadow-2xl border-2`}>
              <h3 className={`${textClass} font-bold mb-3 flex items-center gap-2`}>
                <Trophy className="w-5 h-5 text-yellow-500" />
                Scoreboard
              </h3>
              <div className="space-y-2 font-medium">
                <div className={`flex justify-between ${darkMode ? 'bg-blue-900' : 'bg-blue-100'} p-2 rounded-lg`}>
                  <span className={`flex items-center gap-2 ${textClass}`}>
                    <User className="w-4 h-4 text-blue-600" /> Player
                  </span>
                  <span className="font-bold text-blue-600 text-xl">{scores.player}</span>
                </div>
                <div className={`flex justify-between ${darkMode ? 'bg-purple-900' : 'bg-purple-100'} p-2 rounded-lg`}>
                  <span className={`flex items-center gap-2 ${textClass}`}>
                    <Brain className="w-4 h-4 text-purple-600" /> AI
                  </span>
                  <span className="font-bold text-purple-600 text-xl">{scores.ai}</span>
                </div>
                <div className={`flex justify-between ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} p-2 rounded-lg`}>
                  <span className={textClass}>Draws</span>
                  <span className={`font-bold ${darkMode ? 'text-gray-300' : 'text-gray-600'} text-xl`}>{scores.draws}</span>
                </div>
              </div>
              <button
                onClick={resetScores}
                className="mt-3 w-full bg-gradient-to-r from-red-400 to-pink-500 hover:from-red-500 hover:to-pink-600 text-white font-semibold py-2 rounded-lg transition-all transform hover:scale-105 shadow-lg"
              >
                Reset Scores
              </button>
            </div>
          </div>

          {/* Center - Game Board */}
          <div className="md:col-span-2">
            <div className={`${cardClass} backdrop-blur-md rounded-xl p-6 shadow-2xl border-4`}>
              {/* Status */}
              <div className="mb-6 text-center">
                {gameOver ? (
                  <div className="text-3xl font-bold animate-bounce">
                    {winner === 'draw' ? (
                      <span className="text-orange-500 drop-shadow-lg">🤝 It's a Draw!</span>
                    ) : winner === 'X' ? (
                      <span className="text-green-500 drop-shadow-lg">🎉 You Win! Amazing!</span>
                    ) : (
                      <span className="text-red-500 drop-shadow-lg">🤖 AI Wins!</span>
                    )}
                  </div>
                ) : thinking ? (
                  <div className="text-xl text-purple-600 flex items-center justify-center gap-2 font-semibold">
                    <Brain className="w-6 h-6 animate-pulse" />
                    AI is thinking...
                  </div>
                ) : (
                  <div className={`text-xl font-bold ${textClass}`}>
                    {isPlayerTurn ? "🎮 Your turn (X)" : "🤖 AI's turn (O)"}
                  </div>
                )}
              </div>

              {/* Board */}
              <div className="grid grid-cols-3 gap-4 mb-6 max-w-md mx-auto">
                {board.map((cell, index) => {
                  const isWinningCell = winningLine && winningLine.includes(index);
                  return (
                    <button
                      key={index}
                      onClick={() => handleClick(index)}
                      disabled={!isPlayerTurn || gameOver || cell !== null}
                      className={`
                        aspect-square rounded-2xl text-6xl font-bold transition-all transform
                        ${cell === null && !gameOver && isPlayerTurn
                          ? darkMode 
                            ? 'bg-gradient-to-br from-purple-700 to-pink-700 hover:from-purple-600 hover:to-pink-600 cursor-pointer hover:scale-105 shadow-lg'
                            : 'bg-gradient-to-br from-blue-200 to-purple-200 hover:from-blue-300 hover:to-purple-300 cursor-pointer hover:scale-105 shadow-lg'
                          : darkMode
                            ? 'bg-gradient-to-br from-gray-700 to-gray-800 cursor-not-allowed'
                            : 'bg-gradient-to-br from-gray-100 to-gray-200 cursor-not-allowed'
                        }
                        ${lastMove === index ? 'ring-4 ring-yellow-400 scale-105' : ''}
                        ${isWinningCell ? 'ring-4 ring-green-400 animate-pulse' : ''}
                        border-4 ${darkMode ? 'border-gray-600' : 'border-white'} shadow-xl
                      `}
                    >
                      <span className={`${cell === 'X' ? 'text-blue-600' : 'text-purple-600'} drop-shadow-lg`}>
                        {cell}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Controls */}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={resetGame}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-8 py-3 rounded-xl transition-all transform hover:scale-105 font-bold shadow-xl"
                >
                  <RotateCcw className="w-5 h-5" />
                  New Game
                </button>
              </div>

              {/* Legend */}
              <div className="mt-6 flex justify-center gap-8 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">X</div>
                  <span className={`${textClass} font-semibold`}>You</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">O</div>
                  <span className={`${textClass} font-semibold`}>AI</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-white text-sm font-medium drop-shadow-lg">
          <p>🚀 Intelligent Game AI </p>
        </div>
      </div>
    </div>
  );
};

export default TicTacToeAI;