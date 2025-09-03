import React, { useState, useEffect } from 'react';
import GameBoard from './GameBoard';
import GameStatus from './GameStatus';
import PlayerInfo from './PlayerInfo';
import { useGameLogic } from '../hooks/useGameLogic';
import { Player } from '../types/game';

interface AIGameProps {
  onBackToMenu: () => void;
}

const AIGame: React.FC<AIGameProps> = ({ onBackToMenu }) => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  
  const { calculateWinner, getWinningLine, getBestMove } = useGameLogic();
  
  const player: Player = {
    uuid: 'player',
    name: 'You',
    symbol: 'X'
  };
  
  const aiPlayer: Player = {
    uuid: 'ai',
    name: 'AI',
    symbol: 'O'
  };

  useEffect(() => {
    if (!isPlayerTurn && !gameOver && gameStarted) {
      const timer = setTimeout(() => {
        makeAIMove();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, gameOver, board, gameStarted]);

  const makeAIMove = () => {
    const bestMove = getBestMove([...board], difficulty);
    if (bestMove !== -1) {
      const newBoard = [...board];
      newBoard[bestMove] = 'O';
      setBoard(newBoard);
      
      const gameWinner = calculateWinner(newBoard);
      if (gameWinner) {
        setWinner(gameWinner);
        setGameOver(true);
        setWinningLine(getWinningLine(newBoard));
        if (gameWinner === 'O') {
          setAiScore(prev => prev + 1);
        }
      } else if (newBoard.every(cell => cell !== null)) {
        setGameOver(true);
      } else {
        setIsPlayerTurn(true);
      }
    }
  };

  const handleCellClick = (index: number) => {
    if (board[index] || gameOver || !isPlayerTurn || !gameStarted) return;
    
    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    
    const gameWinner = calculateWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
      setGameOver(true);
      setWinningLine(getWinningLine(newBoard));
      if (gameWinner === 'X') {
        setPlayerScore(prev => prev + 1);
      }
    } else if (newBoard.every(cell => cell !== null)) {
      setGameOver(true);
    } else {
      setIsPlayerTurn(false);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setGameOver(false);
    setWinner(null);
    setWinningLine(null);
    setGameStarted(true);
  };

  const getStatus = () => {
    if (winner === 'X') return "🎉 You Win!";
    if (winner === 'O') return "🤖 AI Wins!";
    if (gameOver) return "🤝 It's a Draw!";
    if (!gameStarted) return "Select difficulty and start playing!";
    return isPlayerTurn ? "🎯 Your Turn" : "🤖 AI is thinking...";
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20 max-w-md w-full">
          <h2 className="text-3xl font-bold text-white text-center mb-8">VS AI Mode</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-white font-semibold mb-3">Select Difficulty:</label>
              <div className="grid grid-cols-3 gap-2">
                {(['easy', 'medium', 'hard'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 ${
                      difficulty === level
                        ? 'bg-blue-500 text-white shadow-lg'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={resetGame}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105"
            >
              Start Game
            </button>
            
            <button
              onClick={onBackToMenu}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-xl transition-colors duration-200"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">VS AI Mode</h1>
          <div className="text-white/70">Difficulty: <span className="text-yellow-400 font-semibold">{difficulty.toUpperCase()}</span></div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <PlayerInfo 
            player={player} 
            isCurrentTurn={isPlayerTurn && !gameOver} 
            isYou={true}
            score={playerScore}
          />
          
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-2">VS</div>
              <div className="text-white/60 text-sm">{playerScore} - {aiScore}</div>
            </div>
          </div>
          
          <PlayerInfo 
            player={aiPlayer} 
            isCurrentTurn={!isPlayerTurn && !gameOver}
            score={aiScore}
          />
        </div>
        
        <GameStatus 
          status={getStatus()}
          winner={winner}
          isDraw={gameOver && !winner}
          isMyTurn={isPlayerTurn}
        />
        
        <div className="flex justify-center mb-8">
          <GameBoard
            board={board}
            onCellClick={handleCellClick}
            disabled={!isPlayerTurn || gameOver}
            winningLine={winningLine}
          />
        </div>
        
        <div className="flex justify-center space-x-4">
          {gameOver && (
            <button
              onClick={resetGame}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105"
            >
              🔄 Play Again
            </button>
          )}
          
          <button
            onClick={onBackToMenu}
            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl transition-colors duration-200"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIGame;