import React, { useState, useEffect } from 'react';

function App() {
  // User Authentication / Onboarding State
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('cyber_user_profile');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Sign In Form States
  const [formData, setFormData] = useState({ name: '', age: '', dob: '' });

  // Core App States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  
  // Stats Trackers (Starts from 0)
  const [focusTimeTotal, setFocusTimeTotal] = useState(() => {
    return parseFloat(localStorage.getItem('cyber_focus_hours') || '0');
  });
  const [streak, setStreak] = useState(() => {
    return parseInt(localStorage.getItem('cyber_streak') || '0');
  });
  const [dailyGoalProgress, setDailyGoalProgress] = useState(0);

  // Tasks Engine State
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('cyber_tasks_clean');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputTask, setInputTask] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskCategory, setTaskCategory] = useState('Design');
  const [hoveredBar, setHoveredBar] = useState(null);

  // Dynamic Weekly Activity Graph Math
  const weeklyData = [
    { day: 'Mon', hours: focusTimeTotal },
    { day: 'Tue', hours: 0 },
    { day: 'Wed', hours: 0 },
    { day: 'Thu', hours: 0 },
    { day: 'Fri', hours: 0 },
    { day: 'Sat', hours: 0 },
    { day: 'Sun', hours: 0 },
  ];

  // Global Sync to Local Storage
  useEffect(() => {
    localStorage.setItem('cyber_tasks_clean', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('cyber_focus_hours', focusTimeTotal.toString());
  }, [focusTimeTotal]);

  useEffect(() => {
    localStorage.setItem('cyber_streak', streak.toString());
  }, [streak]);

  // Pomodoro Countdown Logic
  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            setIsActive(false);
            if (!isBreak) {
              setFocusTimeTotal(prev => prev + 0.4);
              setDailyGoalProgress(prev => Math.min(100, prev + 25));
              setIsBreak(true);
              setMinutes(5);
              alert("Focus Protocol Complete! Initializing Break Mode.");
            } else {
              setIsBreak(false);
              setMinutes(25);
              alert("Break Protocol Expired. Re-initializing Focus Core.");
            }
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, seconds, minutes, isBreak]);

  // Actions
  const handleSignIn = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.age || !formData.dob) {
      alert("Please fill out all credentials!");
      return;
    }
    localStorage.setItem('cyber_user_profile', JSON.stringify(formData));
    setUser(formData);
    setStreak(1); 
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!inputTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: inputTask, priority: taskPriority, category: taskCategory, completed: false }]);
    setInputTask('');
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setTasks([]);
    setFocusTimeTotal(0);
    setStreak(0);
    setDailyGoalProgress(0);
  };

  // Premium Stylesheet Setup
  const styles = {
    layout: { display: 'flex', minHeight: '100vh', background: '#070709', color: '#f4f4f5' },
    sidebar: { width: '260px', background: '#0b0b0d', borderRight: '1px solid #141417', padding: '28px', display: 'flex', flexDirection: 'column', gap: '32px' },
    mainContent: { flex: 1, padding: '40px', overflowY: 'auto' },
    logo: { fontSize: '20px', fontWeight: '700', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'Space Grotesk' },
    navButton: (active) => ({
      width: '100%', padding: '14px 18px', borderRadius: '12px', background: active ? '#141417' : 'transparent',
      color: active ? '#4ade80' : '#71717a', border: 'none', textAlign: 'left', fontSize: '15px', fontWeight: '600', cursor: 'pointer', transition: '0.3s'
    }),
    card: { background: '#0b0b0d', border: '1px solid #141417', borderRadius: '20px', padding: '26px' },
    input: { background: '#111113', border: '1px solid #1e1e24', color: '#fff', padding: '14px', borderRadius: '12px', fontSize: '14px', outline: 'none', width: '100%', marginBottom: '16px' },
    badge: (priority) => ({
      fontSize: '11px', padding: '4px 10px', borderRadius: '8px', fontWeight: '700',
      background: priority === 'High' ? 'rgba(239,68,68,0.08)' : 'rgba(234,179,8,0.08)',
      color: priority === 'High' ? '#f87171' : '#fbbf24', border: '1px solid rgba(255,255,255,0.05)'
    })
  };

  // 1. DYNAMIC ONBOARDING / SIGN IN SCREEN
  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#070709' }}>
        <div className="fade-in AuthCard" style={{ ...styles.card, width: '100%', maxWidth: '420px', padding: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '26px', fontFamily: 'Space Grotesk', marginBottom: '8px' }}>Initialize Core Profile ⚡</h2>
          <p style={{ color: '#71717a', fontSize: '14px', marginBottom: '32px' }}>Setup your clean development workspace identity.</p>
          
          <form onSubmit={handleSignIn} style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '11px', color: '#71717a', fontWeight: '700', display: 'block', marginBottom: '6px' }}>FULL USERNAME</label>
            <input type="text" placeholder="Enter name..." value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={styles.input} className="cyber-input" />
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '11px', color: '#71717a', fontWeight: '700', display: 'block', marginBottom: '6px' }}>AGE</label>
                <input type="number" placeholder="Years" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} style={styles.input} className="cyber-input" />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '11px', color: '#71717a', fontWeight: '700', display: 'block', marginBottom: '6px' }}>DATE OF BIRTH</label>
                <input type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} style={{ ...styles.input, colorScheme: 'dark' }} className="cyber-input" />
              </div>
            </div>

            <button type="submit" style={{ width: '100%', background: '#4ade80', color: '#070709', border: 'none', padding: '14px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', marginTop: '10px', boxShadow: '0 4px 20px rgba(74,222,128,0.2)' }}>
              Boot Terminal System ❖
            </button>
          </form>
        </div>
        <style>{`
          .fade-in { animation: loadIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
          @keyframes loadIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
          .cyber-input:focus { border-color: #4ade80 !important; box-shadow: 0 0 10px rgba(74, 222, 128, 0.1); }
        `}</style>
      </div>
    );
  }

  // 2. MAIN APP HUB
  return (
    <div style={styles.layout}>
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#4ade80', boxShadow: '0 0 10px #4ade80' }}></div>
          Prodly_Cyber
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
          <button style={styles.navButton(activeTab === 'dashboard')} onClick={() => setActiveTab('dashboard')}>❖ Dashboard Core</button>
          <button style={styles.navButton(activeTab === 'tasks')} onClick={() => setActiveTab('tasks')}>📋 Task Protocols</button>
        </nav>
        <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid #1e1e24', color: '#f43f5e', padding: '12px', borderRadius: '12px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', transition: '0.2s' }}>
          Flush Configuration
        </button>
      </aside>

      {/* SYSTEM MAIN WORKSPACE */}
      <main style={styles.mainContent}>
        <header style={{ marginBottom: '36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '30px', fontWeight: '700', fontFamily: 'Space Grotesk' }}>Welcome, {user.name}! 👋</h1>
            <p style={{ color: '#71717a', fontSize: '14px', marginTop: '2px' }}>Age Status: {user.age} // Operational Sync Unit Active</p>
          </div>
          <span style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px', background: '#141417', color: '#4ade80', fontWeight: '700', border: '1px solid rgba(74,222,128,0.1)' }}>⚡ CORE ONLINE</span>
        </header>

        {activeTab === 'dashboard' && (
          <div className="fade-in">
            {/* GRID ANALYTICS COUNTERS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}>
              <div className="float-card" style={styles.card}>
                <p style={{ color: '#71717a', fontSize: '13px', fontWeight: '700' }}>TOTAL SYSTEM FOCUS</p>
                <h3 style={{ fontSize: '28px', marginTop: '10px', color: '#4ade80' }}>{focusTimeTotal.toFixed(1)}h</h3>
                <div style={{ height: '5px', background: '#141417', borderRadius: '10px', marginTop: '14px', overflow: 'hidden' }}>
                  <div style={{ width: `${dailyGoalProgress}%`, height: '100%', background: '#4ade80', transition: 'width 0.5s ease-in-out' }}></div>
                </div>
              </div>
              <div className="float-card" style={styles.card}>
                <p style={{ color: '#71717a', fontSize: '13px', fontWeight: '700' }}>STREAK ENGINE</p>
                <h3 style={{ fontSize: '28px', marginTop: '10px', color: '#f43f5e', textShadow: '0 0 10px rgba(244,63,94,0.1)' }}>{streak} Days 🔥</h3>
              </div>
            </div>

            {/* LOWER HARDWARE METERS AREA */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
              
              {/* CYBER GLOW POMODORO CORE */}
              <div className="glow-card" style={{ ...styles.card, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '44px' }}>
                <span style={{ fontSize: '11px', color: '#4ade80', fontWeight: '800', marginBottom: '24px', letterSpacing: '2px' }}>{isBreak ? 'BREAK INTERVAL' : 'FOCUS OPERATIONS'}</span>
                <div style={{ position: 'relative', width: '190px', height: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg style={{ position: 'absolute', transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                    <circle cx="95" cy="95" r="85" stroke="#111113" strokeWidth="6" fill="none"/>
                    <circle cx="95" cy="95" r="85" stroke={isBreak ? '#f43f5e' : '#4ade80'} strokeWidth="6" fill="none"
                      strokeDasharray="534" strokeDashoffset={534 - (534 * ((minutes * 60 + seconds) / (isBreak ? 300 : 1500)))} style={{ transition: 'stroke-dashoffset 1s linear' }} strokeLinecap="round" />
                  </svg>
                  <h2 style={{ fontSize: '40px', fontWeight: '700', fontFamily: 'Space Grotesk' }}>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</h2>
                </div>
                <div style={{ display: 'flex', gap: '14px', marginTop: '36px' }}>
                  <button onClick={() => setIsActive(!isActive)} style={{ background: '#4ade80', color: '#070709', border: 'none', padding: '12px 26px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }}>
                    {isActive ? 'Pause System' : 'Initialize Focus'}
                  </button>
                  <button onClick={() => { setIsActive(false); setMinutes(25); setSeconds(0); }} style={{ background: '#111113', color: '#a1a1aa', border: '1px solid #1e1e24', padding: '12px 22px', borderRadius: '12px', cursor: 'pointer' }}>Reset</button>
                </div>
              </div>

              {/* LIVE ANALYTICS WEEKLY PERFORMANCE GRAPH */}
              <div style={styles.card}>
                <h4 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '24px' }}>Weekly Performance Matrix</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '140px', padding: '0 10px' }}>
                  {weeklyData.map((d, index) => (
                    <div key={index} onMouseEnter={() => setHoveredBar(index)} onMouseLeave={() => setHoveredBar(null)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '32px', position: 'relative' }}>
                      <div style={{
                        position: 'absolute', top: '-25px', background: '#1e1e24', color: '#fff', fontSize: '11px', padding: '2px 6px', borderRadius: '4px',
                        opacity: hoveredBar === index && d.hours > 0 ? 1 : 0, transition: 'opacity 0.2s'
                      }}>{d.hours.toFixed(1)}h</div>
                      <div style={{ width: '100%', height: `${Math.max(8, (d.hours / 8) * 100)}px`, background: d.hours > 0 ? '#4ade80' : '#141417', borderRadius: '6px', transition: 'all 0.3s' }}></div>
                      <span style={{ fontSize: '11px', color: '#71717a', marginTop: '8px', fontWeight: '500' }}>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TASK PROTOCOLS MANAGEMENT PAGE */}
        {activeTab === 'tasks' && (
          <div className="fade-in" style={{ ...styles.card, maxWidth: '750px', margin: '0 auto' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '4px' }}>Task Core Processor</h3>
            <p style={{ color: '#71717a', fontSize: '13px', marginBottom: '24px' }}>Deploy, control and eliminate real-time study goals.</p>
            <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <input type="text" placeholder="Deploy new target objective..." value={inputTask} onChange={(e) => setInputTask(e.target.value)} style={{ ...styles.input, marginBottom: 0 }} className="cyber-input" />
              <select value={taskCategory} onChange={(e) => setTaskCategory(e.target.value)} style={{ background: '#111113', border: '1px solid #1e1e24', color: '#fff', borderRadius: '12px', padding: '0 12px' }}>
                <option value="Design">Design</option>
                <option value="System">System</option>
                <option value="Data">Data</option>
              </select>
              <button type="submit" style={{ background: '#4ade80', color: '#070709', border: 'none', borderRadius: '12px', padding: '0 26px', fontWeight: '700', cursor: 'pointer' }}>Deploy</button>
            </form>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasks.length === 0 ? (
                <p style={{ color: '#71717a', fontSize: '14px', textAlign: 'center', padding: '20px' }}>No active protocols injected. System clear.</p>
              ) : (
                tasks.map(t => (
                  <div key={t.id} className="task-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: '#111113', borderRadius: '14px', border: '1px solid #18181c', transition: '0.2s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <input type="checkbox" checked={t.completed} onChange={() => setTasks(tasks.map(tk => tk.id === t.id ? {...tk, completed: !tk.completed} : tk))} style={{ accentColor: '#4ade80', width: '18px', height: '18px', cursor: 'pointer' }} />
                      <span style={{ textDecoration: t.completed ? 'line-through' : 'none', color: t.completed ? '#3f3f46' : '#fff', fontSize: '14px' }}>{t.text} <small style={{ color: '#71717a', marginLeft: '6px' }}>// {t.category.toLowerCase()}</small></span>
                    </div>
                    <button onClick={() => setTasks(tasks.filter(tk => tk.id !== t.id))} style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* MICROMOTION EMBEDDED SYSTEM */}
      <style>{`
        .fade-in { animation: sectionEntrance 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
        @keyframes sectionEntrance { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .float-card { animation: floatAnim 4s ease-in-out infinite alternate; }
        @keyframes floatAnim { from { transform: translateY(0px); } to { transform: translateY(-4px); } }
        .glow-card:hover { border-color: rgba(74, 222, 128, 0.2) !important; box-shadow: 0 0 25px rgba(74, 222, 128, 0.05); }
        .task-row:hover { border-color: #27272a !important; background: #141417 !important; }
        .cyber-input:focus { border-color: #4ade80 !important; box-shadow: 0 0 10px rgba(74, 222, 128, 0.1); }
      `}</style>
    </div>
  );
}

export default App;