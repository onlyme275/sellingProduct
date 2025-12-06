import React, { useState, useEffect } from 'react';
import { Terminal, Lock } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../store/Slice/authSlice';
import { useNavigate } from 'react-router-dom';

export default function HackingInterface() {
  const [showLogin, setShowLogin] = useState(false);
  const [terminalLines, setTerminalLines] = useState([]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading, error } = useSelector((state) => state.auth);

  const hackingTexts = [
    '> Initializing secure connection...',
    '> Bypassing firewall protocols...',
    '> Decrypting security layers...',
    '> Accessing mainframe database...',
    '> Establishing encrypted tunnel...',
    '> System breach in progress...',
    '> Loading authentication module...',
    '> Press any key to continue...'
  ];

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < hackingTexts.length) {
        setTerminalLines(prev => [...prev, hackingTexts[index]]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  // 🔥 Redirect based on role
  useEffect(() => {
    if (user) {
      if (user.role === "admin") navigate("/admin-dashboard");
      else if (user.role === "student") navigate("/student-dashboard");
      else if (user.role === "communication") navigate("/communication-dashboard");
    }
  }, [user, navigate]);

  const handleKeyClick = () => {
    setShowLogin(true);
  };

  const handleLogin = () => {
    if (!username || !password) {
      alert('Enter username & password');
      return;
    }

    dispatch(loginUser({ username, password }));
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      
      {/* Matrix Background */}
      <div className="absolute inset-0 opacity-10">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute text-green-500 font-mono text-xs animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`
            }}
          >
            {Math.random().toString(36).substring(7)}
          </div>
        ))}
      </div>

      {/* Terminal */}
      <div className="relative z-10 p-8">
        <div className="flex items-center gap-2 mb-6">
          <Terminal className="text-green-500" size={32} />
          <h1 className="text-green-500 font-mono text-2xl">SECURE ACCESS TERMINAL</h1>
        </div>

        <div className="bg-black bg-opacity-80 border-2 border-green-500 p-6 rounded-lg">
          {terminalLines.map((line, index) => (
            <div key={index} className="text-green-400 font-mono text-sm mb-2">
              {line}
            </div>
          ))}
          <div className="text-green-400 font-mono text-sm animate-pulse">█</div>
        </div>

        {/* Keyboard */}
        <div className="mt-8 max-w-4xl mx-auto">
          <h2 className="text-green-500 font-mono text-xl mb-4 text-center animate-pulse">
            AUTHENTICATION REQUIRED - CLICK ANY KEY
          </h2>

          <div className="bg-gray-900 border-2 border-green-500 p-6 rounded-lg">

            {/* Keyboard rows */}
            {[
              ['ESC', 'F1', 'F2', 'F3', 'F4'],
              ['1', '2', '3', '4', '5'],
              ['Q', 'W', 'E', 'R', 'T'],
              ['A', 'S', 'D', 'F', 'G'],
              ['Z', 'X', 'C', 'V', 'B'],
            ].map((row, rowIndex) => (
              <div key={rowIndex} className="flex justify-center gap-1 mb-1">
                {row.map((key, keyIndex) => (
                  <button
                    key={keyIndex}
                    onClick={handleKeyClick}
                    className="min-w-[40px] bg-gray-800 hover:bg-green-900 border border-green-500 text-green-400 font-mono text-xs px-2 py-2 rounded"
                  >
                    {key}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login Popup */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="bg-gray-900 border-2 border-green-500 rounded-lg p-8 max-w-md w-full mx-4">

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Lock className="text-green-500" size={24} />
                <h2 className="text-green-500 font-mono text-xl">SECURE LOGIN</h2>
              </div>
              <button onClick={() => setShowLogin(false)} className="text-red-500 bg-gray-800 h-8 w-8 rounded-2xl text-xl">✕</button>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-black border border-green-500 text-green-400 font-mono px-4 py-2 rounded"
                placeholder="USERNAME"
              />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black border border-green-500 text-green-400 font-mono px-4 py-2 rounded"
                placeholder="PASSWORD"
              />

              <button
                onClick={handleLogin}
                className="w-full bg-green-600 hover:bg-green-700 text-black font-mono font-bold py-3 rounded"
              >
                {loading ? 'AUTHENTICATING...' : 'ACCESS SYSTEM'}
              </button>

              {error && <p className="text-red-500 text-center font-mono">{error}</p>}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
