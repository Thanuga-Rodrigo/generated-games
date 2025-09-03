"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import GameBoard from './components/GameBoard';
import PlayerCard from './components/PlayerCard';
import GameStatus from './components/GameStatus';
import MainMenu from './components/MainMenu';
import { useGameLogic } from './hooks/useGameLogic';
import { Player, GameRoom } from './types/game';

function GameContent() {
  const searchParams = useSearchParams();
  const { calculateWinner, getBestMove, updateStats, gameStats } = useGameLogic();
  
  // Game State
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState<string>('');
  const [winner, setWinner] = useState<string | null>(null);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [opponent, setOpponent] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');
  const [gameMode, setGameMode] = useState<'multiplayer' | 'ai' | 'menu'>('menu');
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);
  
  const socketRef = useRef<Socket | null>(null);
  const gameSessionUuid = searchParams?.get('gameSessionUuid');
  const playerUuid = searchParams?.get('uuid');

  // Initialize multiplayer game
  useEffect(() => {
    if (gameSessionUuid && playerUuid) {
      setGameMode('multiplayer');
      initializeMultiplayerGame();
    } else {
      setLoading(false);
    }
  }, [gameSessionUuid, playerUuid]);

  // WebSocket connection for multiplayer
  useEffect(() => {
    if (gameMode === 'multiplayer' && gameSessionUuid && playerUuid) {
      const socket = io({ path: '/api/socket' });
      socketRef.current = socket;

      socket.on('connect', () => {
        setConnectionStatus('Connected');
        socket.emit('join-game', { gameSessionUuid, playerUuid });
      });

      socket.on('player-joined', ({ playerUuid: joinedPlayerUuid }) => {
        console.log(`Player joined: ${joinedPlayerUuid}`);
        if (!opponent) {
          initializeMultiplayerGame();
        }
      });

      socket.on('move-made', ({ playerUuid: movePlayer, position, gameBoard, currentTurn }) => {
        setBoard(gameBoard);
        setCurrentTurn(currentTurn);
        const result = calculateWinner(gameBoard);
        if (result.winner) {
          setWinner(result.winner);
          setWinningLine(result.line);
          setGameOver(true);
        } else if (gameBoard.every((square: string | null) => square !== null)) {
          setGameOver(true);
        }
      });

      socket.on('game-ended', ({ winner }) => {
        setWinner(winner);
        setGameOver(true);
      });

      socket.on('disconnect', () => {
        setConnectionStatus('Disconnected');
      });

      socket.on('connect_error', () => {
        setConnectionStatus('Connection Error');
      });

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    }
  }, [gameMode, gameSessionUuid, playerUuid]);

  const initializeMultiplayerGame = async () => {
    try {
      const response = await fetch(`/api/get-room?gameSessionUuid=${gameSessionUuid}`);
      const data = await response.json();

      if (data.status && data.payload) {
        setRoom(data.payload);
        setBoard(data.payload.gameBoard || Array(9).fill(null));
        setCurrentTurn(data.payload.currentTurn);
        setWinner(data.payload.winner);

        const current = data.payload.players.find((p: Player) => p.uuid === playerUuid);
        const opp = data.payload.players.find((p: Player) => p.uuid !== playerUuid);

        setCurrentPlayer(current || null);
        setOpponent(opp || null);

        if (data.payload.winner || data.payload.gameBoard?.every((square: string | null) => square !== null)) {
          setGameOver(true);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching room data:', error);
      setLoading(false);
      setConnectionStatus('Connection Error');
    }
  };

  const initializeAIGame = () => {
    const humanPlayer: Player = {
      uuid: 'human',
      name: 'You',
      symbol: 'X',
      score: gameStats.wins
    };
    
    const aiPlayer: Player = {
      uuid: 'ai',
      name: 'AI',
      symbol: 'O',
      score: gameStats.losses
    };

    setCurrentPlayer(humanPlayer);
    setOpponent(aiPlayer);
    setCurrentTurn('human');
    setBoard(Array(9).fill(null));
    setWinner(null);
    setGameOver(false);
    setWinningLine(null);
    setConnectionStatus('AI Mode');
    setLoading(false);
  };

  const handleModeSelect = (mode: 'multiplayer' | 'ai') => {
    setGameMode(mode);
    if (mode === 'ai') {
      initializeAIGame();
    }
  };

  const handleSquareClick = (i: number) => {
    if (gameMode === 'multiplayer') {
      handleMultiplayerMove(i);
    } else if (gameMode === 'ai') {
      handleAIMove(i);
    }
  };

  const handleMultiplayerMove = (i: number) => {
    const result = calculateWinner(board);
    if (result.winner || board[i] || gameOver || currentTurn !== playerUuid || !socketRef.current?.connected) {
      return;
    }

    const symbol = room?.players[0].uuid === playerUuid ? 'X' : 'O';
    const newBoard = [...board];
    newBoard[i] = symbol;
    const newCurrentTurn = opponent?.uuid || '';

    setBoard(newBoard);
    setCurrentTurn(newCurrentTurn);

    socketRef.current?.emit('make-move', {
      gameSessionUuid,
      playerUuid,
      position: i,
      gameBoard: newBoard,
      currentTurn: newCurrentTurn,
    });

    const gameResult = calculateWinner(newBoard);
    if (gameResult.winner) {
      const winnerPlayer = gameResult.winner === 'X' ? room?.players[0] : room?.players[1];
      setWinner(gameResult.winner);
      setWinningLine(gameResult.line);
      setGameOver(true);
      sendWinnerData(winnerPlayer?.uuid || '');
      socketRef.current?.emit('game-won', { gameSessionUuid, winner: gameResult.winner });
    } else if (newBoard.every((square: string | null) => square !== null)) {
      setGameOver(true);
      socketRef.current?.emit('game-won', { gameSessionUuid, winner: null });
    }
  };

  const handleAIMove = async (i: number) => {
    const result = calculateWinner(board);
    if (result.winner || board[i] || gameOver || currentTurn !== 'human') {
      return;
    }

    // Human move
    const newBoard = [...board];
    newBoard[i] = 'X';
    setBoard(newBoard);
    setCurrentTurn('ai');

    const humanWin = calculateWinner(newBoard);
    if (humanWin.winner) {
      setWinner(humanWin.winner);
      setWinningLine(humanWin.line);
      setGameOver(true);
      updateStats('win');
      return;
    }

    if (newBoard.every(square => square !== null)) {
      setGameOver(true);
      updateStats('draw');
      return;
    }

    // AI move
    setIsAIThinking(true);
    setTimeout(() => {
      const aiMove = getBestMove(newBoard);
      if (aiMove.position !== -1) {
        newBoard[aiMove.position] = 'O';
        setBoard([...newBoard]);
        
        const aiWin = calculateWinner(newBoard);
        if (aiWin.winner) {
          setWinner(aiWin.winner);
          setWinningLine(aiWin.line);
          setGameOver(true);
          updateStats('loss');
        } else if (newBoard.every(square => square !== null)) {
          setGameOver(true);
          updateStats('draw');
        } else {
          setCurrentTurn('human');
        }
      }
      setIsAIThinking(false);
    }, 1000);
  };

  const sendWinnerData = async (winnerUuid: string) => {
    try {
      const response = await fetch('/api/send-winner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameSessionUuid, winner: winnerUuid }),
      });
      const result = await response.json();
      console.log('Winner data sent:', result);
    } catch (error) {
      console.error('Error sending winner data:', error);
    }
  };

  const resetGame = () => {
    if (gameMode === 'ai') {
      initializeAIGame();
    } else {
      window.location.reload();
    }
  };

  const backToMenu = () => {
    setGameMode('menu');
    setLoading(false);
  };

  // Render main menu
  if (gameMode === 'menu') {
    return <MainMenu onSelectMode={handleModeSelect} />;
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <div className="text-2xl font-bold text-white mb-2">Loading game...</div>
          <div className="text-white/70">{connectionStatus}</div>
        </motion.div>
      </div>
    );
  }

  // Error state
  if (gameMode === 'multiplayer' && (!room || !currentPlayer || !opponent)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          className="text-center p-8 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <div className="text-6xl mb-4">⚠️</div>
          <div className="text-2xl font-bold text-white mb-4">Connection Error</div>
          <div className="text-white/70 mb-6">Could not load game data</div>
          <button
            onClick={backToMenu}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-colors"
          >
            Back to Menu
          </button>
        </motion.div>
      </div>
    );
  }

  // Game logic
  const gameResult = calculateWinner(board);
  const isDraw = !gameResult.winner && board.every(square => square !== null);
  const isMyTurn = gameMode === 'multiplayer' ? currentTurn === playerUuid : currentTurn === 'human';

  let status = '';
  if (gameResult.winner) {
    if (gameMode === 'multiplayer') {
      const winnerPlayer = gameResult.winner === 'X' ? room?.players[0] : room?.players[1];
      status = `🎉 ${winnerPlayer?.name} Wins!`;
    } else {
      status = gameResult.winner === 'X' ? '🎉 You Win!' : '🤖 AI Wins!';
    }
  } else if (isDraw) {
    status = '🤝 Game Draw!';
  } else {
    if (gameMode === 'multiplayer') {
      const currentPlayerName = room?.players.find((p: Player) => p.uuid === currentTurn)?.name;
      status = isMyTurn ? '🎯 Your Turn!' : `⏳ ${currentPlayerName}&apos;s Turn`;
    } else {
      status = isMyTurn ? '🎯 Your Turn!' : isAIThinking ? '🤖 AI Thinking...' : '🤖 AI Turn';
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl sm:text-5xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {gameMode === 'multiplayer' ? '🌐 Multiplayer' : '🤖 VS AI'}
          </h1>
          {gameMode === 'multiplayer' && gameSessionUuid && (
            <p className="text-white/60 text-sm">Room: {gameSessionUuid.slice(-8)}</p>
          )}
        </motion.div>

        {/* Game Status */}
        <GameStatus
          status={status}
          isMyTurn={isMyTurn}
          gameOver={gameOver}
          connectionStatus={connectionStatus}
        />

        {/* Players Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-8 mt-8">
          <PlayerCard
            player={currentPlayer!}
            isCurrentTurn={gameMode === 'multiplayer' ? currentTurn === currentPlayer?.uuid : currentTurn === 'human'}
            isCurrentUser={true}
            gameOver={gameOver}
            isWinner={gameResult.winner === currentPlayer?.symbol}
          />
          <PlayerCard
            player={opponent!}
            isCurrentTurn={gameMode === 'multiplayer' ? currentTurn === opponent?.uuid : currentTurn === 'ai'}
            isCurrentUser={false}
            gameOver={gameOver}
            isWinner={gameResult.winner === opponent?.symbol}
          />
        </div>

        {/* Game Board */}
        <div className="flex justify-center mb-8">
          <GameBoard
            board={board}
            onSquareClick={handleSquareClick}
            isMyTurn={isMyTurn && !isAIThinking}
            gameOver={gameOver}
            winningLine={winningLine}
          />
        </div>

        {/* Game Over Actions */}
        <AnimatePresence>
          {gameOver && (
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5 }}
            >
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 inline-block border border-white/20">
                <div className="text-2xl font-bold mb-6 text-white">
                  {gameResult.winner ? (
                    <span className="text-green-400">
                      🎉 Game Over!
                    </span>
                  ) : (
                    <span className="text-yellow-400">🤝 It&apos;s a Draw!</span>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.button
                    onClick={resetGame}
                    className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🔄 Play Again
                  </motion.button>
                  
                  <motion.button
                    onClick={backToMenu}
                    className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-bold rounded-xl transition-all duration-300 border border-white/30"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    🏠 Main Menu
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Mode Stats */}
        {gameMode === 'ai' && (
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 inline-block border border-white/20">
              <div className="text-white/80 text-sm space-x-6">
                <span>Wins: {gameStats.wins}</span>
                <span>Losses: {gameStats.losses}</span>
                <span>Draws: {gameStats.draws}</span>
                <span>Win Rate: {gameStats.winRate}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <motion.div
        className="text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <div className="text-2xl font-bold text-white mb-2">Loading...</div>
      </motion.div>
    </div>
  );
}

export default function Game() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <GameContent />
    </Suspense>
  );
}