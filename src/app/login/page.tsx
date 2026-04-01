'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { getApiUrl } from '@/lib/config';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const endpoint = isLogin ? '/auth/login' : '/auth/signup';
    try {
      const res = await fetch(`${getApiUrl()}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      if (isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        localStorage.setItem('userId', data.userId);
        router.push('/game');
      } else {
        setIsLogin(true);
        alert('Account created! Please log in.');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="login-split">
      <div className="login-brand">
        <div className="login-logo-row">
          <div className="login-logo-box">TT</div>
          <h1 className="login-title">Trigno Tower</h1>
        </div>
        <p className="login-desc">
          The ultimate math-based multiplayer building challenge. Stack your blocks, master the concepts, and conquer the world.
        </p>
      </div>

      <div className="login-form-area">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="login-card"
        >
          <h2 className="login-card-title">Welcome back</h2>
          <p className="login-card-subtitle">Please sign in to your account</p>
          
          <form onSubmit={handleSubmit}>
            <input 
              className="input-field"
              type="text" 
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input 
              className="input-field"
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            
            {error && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
            
            <button type="submit" className="submit-btn">
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
          
          <p className="login-switch-text">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
            <span 
              className="login-switch-link"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Join now' : 'Sign in'}
            </span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
