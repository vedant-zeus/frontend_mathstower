'use client';
import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { generateQuestion, Question } from '@/lib/math';
import { Heart, Trophy, ArrowUp, LogOut, LayoutDashboard, Globe, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getApiUrl } from '@/lib/config';

export default function GamePage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<{username: string, userId: string} | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [timer, setTimer] = useState(10);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [towerHeight, setTowerHeight] = useState(0);
  const [leaderboard, setLeaderboard] = useState<any[]>([]); // Status: Live Players
  const [globalScores, setGlobalScores] = useState<any[]>([]); // Status: All-time Global
  const [lbView, setLbView] = useState<'live' | 'global'>('live'); // UI Toggle
  const [blocks, setBlocks] = useState<{id: number, color: string}[]>([]);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const userId = localStorage.getItem('userId');
    
    if (!token || !username || !userId) {
      router.push('/login');
      return;
    }
    
    setUser({ username, userId });
    
    const apiUrl = getApiUrl();
    const newSocket = io(apiUrl);

    setSocket(newSocket);
    
    newSocket.emit('join-game', { userId, username });
    
    newSocket.on('leaderboard-update', (data) => {
      setLeaderboard(data);
    });

    fetchGlobalScores();
    setQuestion(generateQuestion());
    
    return () => {
      newSocket.disconnect();
    };
  }, [router]);

  useEffect(() => {
    if (timer > 0 && lives > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(t);
    } else if (timer === 0 && lives > 0) {
      handleWrong();
    }
  }, [timer, lives]);

  const fetchGlobalScores = async () => {
    try {
      const res = await fetch(`${getApiUrl()}/scores/leaderboard`);
      const data = await res.json();
      if (res.ok) setGlobalScores(data);
    } catch (err) {
      console.error('Failed to fetch global leaderboard', err);
    }
  };

  const handleAnswer = (ans: string) => {
    if (ans === question?.answer) {
      const newHeight = towerHeight + 1;
      const newScore = score + (timer * 10);
      setTowerHeight(newHeight);
      setScore(newScore);
      setBlocks([...blocks, { id: Date.now(), color: getRandomColor() }]);
      socket?.emit('block-placed', { towerHeight: newHeight, score: newScore });
      nextQuestion();
    } else {
      handleWrong();
    }
  };

  const handleWrong = () => {
    const newLives = lives - 1;
    setLives(newLives);
    if (newLives <= 0) {
      finishGame();
    } else {
      nextQuestion();
    }
  };

  const nextQuestion = () => {
    setQuestion(generateQuestion());
    setTimer(10);
  };

  const finishGame = async () => {
    if (user) {
      await fetch(`${getApiUrl()}/scores/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.userId,
          username: user.username,
          score,
          towerHeight,
          timeTaken: 0 
        })
      });
      fetchGlobalScores(); // Refresh global leaderboard
    }
    alert(`Game Over! Score: ${score}, Height: ${towerHeight}`);
    router.push('/login');
  };

  const getRandomColor = () => {
    const colors = ['#10b981', '#3b82f6', '#facc15', '#f43f5e', '#a855f7'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  return (
    <div className="app-container">
      {/* Navbar Section */}
      <nav className="navbar">
        <div className="nav-logo">
          <div className="logo-box">TT</div>
          <span className="nav-title">Trigno Tower</span>
        </div>
        
        <div className="stats-container">
           <div className="badge"><Trophy size={16} color="#eab308" /> {score}</div>
           <div className="badge"><ArrowUp size={16} color="#10b981" /> {towerHeight}m</div>
           <div className="lives-row">
             {[...Array(3)].map((_, i) => (
                <Heart key={i} className={`heart-icon ${i < lives ? "active" : ""}`} />
             ))}
           </div>
           <button onClick={handleLogout} className="logout-btn">
              <LogOut size={20} color="#94a3b8" />
           </button>
        </div>
      </nav>

      <div className="main-view">
        {/* Left Side: Quiz Panel */}
        <section className="side-panel quiz-panel">
          <div className={`timer-text ${timer < 4 ? 'text-red-500' : ''}`}>00:{timer < 10 ? `0${timer}` : timer}</div>
          
          <AnimatePresence mode='wait'>
            {question && (
              <motion.div 
                 key={question.id}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}
              >
                <div className="question-card">{question.text}</div>
                <div className="options-grid">
                  {question.options.map((opt, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAnswer(opt)}
                      className="option-btn"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div /> {/* Spacer */}
        </section>

        {/* Right Side: Tower Section */}
        <section className="side-panel tower-panel">
           <div className="tower-area">
              <div className="tower-base" /> 
              <div className="tower-stack">
                {blocks.map((block) => (
                   <motion.div 
                    key={block.id}
                    initial={{ y: -600, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="tower-block"
                    style={{ backgroundColor: block.color }}
                   />
                ))}
              </div>
           </div>
           
           {/* Leaderboard Section - Updated with Global Scores */}
           <div className="leaderboard-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '3px', borderRadius: '10px' }}>
                  <button 
                    onClick={() => setLbView('live')}
                    style={{ 
                      padding: '8px 16px', fontSize: '0.75rem', fontWeight: '800', borderRadius: '8px', border: 'none', cursor: 'pointer',
                      background: lbView === 'live' ? 'white' : 'transparent', boxShadow: lbView === 'live' ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
                      color: lbView === 'live' ? '#1e293b' : '#94a3b8'
                    }}
                  >
                    <Users size={14} style={{ marginRight: '4px' }} /> Live
                  </button>
                  <button 
                    onClick={() => setLbView('global')}
                    style={{ 
                      padding: '8px 16px', fontSize: '0.75rem', fontWeight: '800', borderRadius: '8px', border: 'none', cursor: 'pointer',
                      background: lbView === 'global' ? 'white' : 'transparent', boxShadow: lbView === 'global' ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
                      color: lbView === 'global' ? '#1e293b' : '#94a3b8'
                    }}
                  >
                    <Globe size={14} style={{ marginRight: '4px' }} /> Global
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                 {(lbView === 'live' ? leaderboard : globalScores).length === 0 && (
                   <div style={{ textAlign: 'center', padding: '1rem', color: '#94a3b8', fontSize: '0.875rem' }}>No scores yet</div>
                 )}
                 {(lbView === 'live' ? leaderboard : globalScores).map((p, i) => (
                   <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                          {lbView === 'global' ? i + 1 : (p.username[0]?.toUpperCase() || '?')}
                        </div>
                        <span style={{ fontSize: '0.875rem', fontWeight: p.username === user?.username ? '700' : '500', color: p.username === user?.username ? '#10b981' : '#475569' }}>
                          {p.username}
                        </span>
                     </div>
                     <span style={{ fontSize: '0.875rem', fontWeight: '800', color: '#94a3b8' }}>
                       {lbView === 'global' ? (p.score || 0) : `${p.towerHeight}m`}
                     </span>
                   </div>
                 ))}
              </div>
           </div>
        </section>
      </div>
    </div>
  );
}
