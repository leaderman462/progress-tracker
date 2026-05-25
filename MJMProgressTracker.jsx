import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'mjmTrackerTasks';
const USERS_KEY = 'mjmTrackerUsers';
const CURRENT_USER_KEY = 'mjmTrackerCurrentUser';

const tasksKeyForUser = (username) => `mjmTrackerTasks_${username}`;

const getStoredUsers = () => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveStoredUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const sampleTasks = [
  {
    id: 1,
    title: 'Fabricate conveyor head (drive end)',
    assignee: ['Ahmad'],
    location: 'Inside mill compound',
    dueDate: '2026-05-28',
    daysOfWork: '5',
    description: 'Prepare and weld the conveyor head assembly, include mounting brackets and drive coupling alignment.',
    status: 'in progress',
    comments: [{ text: 'Cut metal parts and welded frame. Ready for alignment.', time: new Date().toISOString() }],
  },
  {
    id: 2,
    title: 'Install new safety guard on belt transfer',
    assignee: ['Siti'],
    location: 'Outside compound',
    dueDate: '2026-05-25',
    daysOfWork: '2',
    description: 'Fit and secure protective guarding around the belt transfer point, check fasteners.',
    status: 'pending',
    comments: [],
  },
  {
    id: 3,
    title: 'Repair leaking pipe support bracket',
    assignee: ['Razak'],
    location: 'Inside mill compound',
    dueDate: '2026-05-22',
    daysOfWork: '3',
    description: 'Cut, grind and weld reinforcement plates to fix the bracket beneath the pipe run.',
    status: 'completed',
    comments: [{ text: 'Bracket repair finished and inspected by supervisor.', time: new Date().toISOString() }],
  },
];

const assigneeGroups = [
  {
    label: 'Affis team',
    members: ['Affis', 'Melbin', 'Peter', 'Chai', 'Ari'],
  },
  {
    label: 'Johnny team',
    members: ['Johnny', 'Alfred', 'Seli', 'Nurochim', 'Hisamuddin'],
  },
  {
    label: 'Electrical team',
    members: ['Develin', 'Kaswadi', 'Nahasan', 'Afarina'],
  },
  {
    label: 'Heavy Machinery team',
    members: ['Yusuf', 'Nazi', 'Alexander', 'Mac'],
  },
  {
    label: 'Machinist team',
    members: ['Danggat', 'Nelson'],
  },
];

const locationOptions = [
  {
    label: 'FFB Reception Station',
    items: ['Transfer Carriage', 'Sterilizer', 'Tippler', 'Indexer', 'FFB Reception Others'],
  },
  {
    label: 'Press Station',
    items: ['Thresher', 'Press', 'Digester', 'Vibrating Screen', 'Conveyor', 'Press Station Others'],
  },
  {
    label: 'EFB Press Station',
    items: ['EFB Press', 'Shredder', 'Conveyor', 'Cutter', 'EFB Press Station Others'],
  },
  {
    label: 'Kernel Station',
    items: ['Nut Polishing Drum', 'LTDS', 'Fibre Cyclone', 'Hydrocyclone', 'Conveyor', 'Kernel Station Others'],
  },
  {
    label: 'Clarification and Oil Recovery Station',
    items: ['Decanter', 'Vacuum Dryer', 'Precleaner', 'Separator', 'Condensate Pit', 'Pump', 'Clarification Station Others'],
  },
  {
    label: 'Effluent Treatment',
    items: ['TETP', 'Ponds', 'Effluent Treatment Others'],
  },
  {
    label: 'Boiler Station',
    items: ['Boiler 1', 'Boiler 2', 'Deaerator', 'Moving Floor', 'Turbine', 'Generator', 'Water Treatment', 'Boiler Station Others'],
  },
];

const statusClasses = {
  pending: 'status-pending',
  'in progress': 'status-progress',
  completed: 'status-completed',
};

export default function MJMProgressTracker() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return localStorage.getItem(CURRENT_USER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [role, setRole] = useState('engineer');
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState([]);
  const [location, setLocation] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [daysOfWork, setDaysOfWork] = useState('');
  const [description, setDescription] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [tasks, setTasks] = useState(() => {
    try {
      const savedUser = localStorage.getItem(CURRENT_USER_KEY) || '';
      if (!savedUser) return [];
      const stored = localStorage.getItem(tasksKeyForUser(savedUser));
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState('all');
  const [authMode, setAuthMode] = useState('login');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirm, setAuthConfirm] = useState('');
  const [authCode, setAuthCode] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(CURRENT_USER_KEY, currentUser);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      setTasks([]);
      return;
    }

    const stored = localStorage.getItem(tasksKeyForUser(currentUser));
    setTasks(stored ? JSON.parse(stored) : []);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    localStorage.setItem(tasksKeyForUser(currentUser), JSON.stringify(tasks));
  }, [tasks, currentUser]);

  const handleLogin = () => {
    setAuthMessage('');
    if (!authUsername.trim() || !authPassword.trim()) {
      setAuthMessage('Username and password are required.');
      return;
    }
    const user = getStoredUsers().find((item) => item.username === authUsername.trim());
    if (!user) {
      setAuthMessage('User not found. Please register first.');
      return;
    }
    if (user.password !== authPassword) {
      setAuthMessage('Incorrect password.');
      return;
    }
    setCurrentUser(user.username);
    setAuthUsername('');
    setAuthPassword('');
    setAuthConfirm('');
    setAuthMessage('');
  };

  const handleRegister = () => {
    setAuthMessage('');
    if (!authUsername.trim() || !authPassword.trim()) {
      setAuthMessage('Username and password are required.');
      return;
    }
    if (authPassword !== authConfirm) {
      setAuthMessage('Passwords do not match.');
      return;
    }
    if (!authCode.trim()) {
      setAuthMessage('Verification code is required to register.');
      return;
    }
    if (authCode.trim() !== '654321') {
      setAuthMessage('Invalid verification code. Registration is restricted.');
      return;
    }
    const username = authUsername.trim();
    const users = getStoredUsers();
    if (users.some((item) => item.username === username)) {
      setAuthMessage('Username already exists. Please choose another.');
      return;
    }
    const newUsers = [...users, { username, password: authPassword }];
    saveStoredUsers(newUsers);
    localStorage.setItem(tasksKeyForUser(username), JSON.stringify([]));
    setCurrentUser(username);
    setAuthUsername('');
    setAuthPassword('');
    setAuthConfirm('');
    setAuthCode('');
    setAuthMessage('');
  };

  const handleAuthSubmit = (event) => {
    event.preventDefault();
    authMode === 'login' ? handleLogin() : handleRegister();
  };

  const handleLogout = () => {
    setCurrentUser('');
    localStorage.removeItem(CURRENT_USER_KEY);
    setTasks([]);
  };

  const totalTasks = tasks.length;
  const inProgressTasks = tasks.filter((task) => task.status === 'in progress').length;
  const completedTasks = tasks.filter((task) => task.status === 'completed').length;

  const handleAddTask = () => {
    if (!title.trim() || assignee.length === 0 || !description.trim()) {
      alert('Please complete the task title, select at least one assignee, and add a description before saving.');
      return;
    }

    if (editingTaskId) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title: title.trim(),
                assignee,
                location: location || 'Mill site',
                dueDate,
                daysOfWork: daysOfWork.trim() || '0',
                description: description.trim(),
              }
            : task
        )
      );
      setEditingTaskId(null);
    } else {
      const newTask = {
        id: Date.now(),
        title: title.trim(),
        assignee,
        location: location || 'Mill site',
        dueDate,
        daysOfWork: daysOfWork.trim() || '0',
        description: description.trim(),
        status: 'pending',
        comments: [],
      };

      setTasks((current) => [newTask, ...current]);
    }

    setTitle('');
    setAssignee([]);
    setLocation('');
    setDueDate('');
    setDaysOfWork('');
    setDescription('');
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setTitle('');
    setAssignee([]);
    setLocation('');
    setDueDate('');
    setDaysOfWork('');
    setDescription('');
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task.id);
    setTitle(task.title || '');
    setAssignee(Array.isArray(task.assignee) ? task.assignee : [task.assignee]);
    setLocation(task.location || '');
    setDueDate(task.dueDate || '');
    setDaysOfWork(task.daysOfWork || '');
    setDescription(task.description || '');
  };

  const handleLoadSampleTasks = () => {
    setTasks(sampleTasks);
  };

  const updateTaskStatus = (taskId) => {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus = task.status === 'pending' ? 'in progress' : task.status === 'in progress' ? 'completed' : 'pending';
        return { ...task, status: nextStatus };
      })
    );
  };

  const addNoteToTask = (taskId) => {
    const note = prompt('Add a progress note for this task:', 'Work completed today / waiting on materials / equipment installed');
    if (!note || !note.trim()) return;
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? { ...task, comments: [...task.comments, { text: note.trim(), time: new Date().toISOString() }] }
          : task
      )
    );
  };

  const visibleTasks = tasks.filter((task) => filter === 'all' || task.status === filter);

  const renderTaskCard = (task) => {
    const assigneeText = Array.isArray(task.assignee) ? task.assignee.join(', ') : task.assignee;

    return (
      <article className="task-card" key={task.id}>
        <div className="task-row">
          <div className="task-title">{task.title}</div>
          <span className={`status-pill ${statusClasses[task.status]}`}>{task.status === 'pending' ? 'Pending' : task.status === 'in progress' ? 'In progress' : 'Completed'}</span>
        </div>
        <div className="task-meta">
          Assigned to <strong>{assigneeText}</strong> · {task.location} · {task.daysOfWork} day(s) · Due {task.dueDate || 'not set'}
        </div>
        <p style={{ color: '#55606a' }}>{task.description}</p>
        <div className="task-meta">
          <strong>Progress notes:</strong> {task.comments.length} update(s)
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="small-button" type="button" onClick={() => updateTaskStatus(task.id)}>
            {task.status === 'completed' ? 'Mark pending' : task.status === 'pending' ? 'Start work' : 'Mark completed'}
          </button>
          <button className="small-button" type="button" onClick={() => addNoteToTask(task.id)}>
            Add note
          </button>
          <button className="small-button" type="button" onClick={() => handleEditTask(task)}>
            Edit
          </button>
          <button className="small-button" type="button" onClick={() => alert(task.comments.length === 0 ? 'No progress notes yet for this task.' : task.comments.map((note, index) => `${index + 1}. ${note.text}`).join('\n\n'))}>
            View notes
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="container">
      <style>{`
        :root {
          --bg: #f4faf2;
          --surface: #ffffff;
          --surface-alt: #f8fdf6;
          --text: #1f2937;
          --muted: #55606a;
          --accent: #0f766e;
          --shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
          --radius: 24px;
        }

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: radial-gradient(circle at top, #f9fff8, #f4faf2 42%, #e7f1ea 100%);
          color: var(--text);
        }

        .container {
          max-width: 1180px;
          margin: 0 auto;
          padding: 24px;
        }

        header {
          text-align: center;
          margin-bottom: 28px;
        }

        header h1 {
          font-size: clamp(2.4rem, 3.1vw, 3.8rem);
          margin-bottom: 12px;
        }

        header p {
          color: var(--muted);
          font-size: 1rem;
          max-width: 760px;
          margin: 0 auto;
        }

        .top-panel {
          background: var(--surface);
          border-radius: var(--radius);
          box-shadow: var(--shadow);
          padding: 28px;
          margin-bottom: 26px;
          display: grid;
          gap: 20px;
        }

        .top-panel .group {
          display: grid;
          gap: 14px;
        }

        .top-panel label {
          font-weight: 600;
          color: var(--text);
        }

        .top-panel select,
        .top-panel input,
        .top-panel textarea {
          width: 100%;
          border-radius: 14px;
          border: 1px solid #dbe7df;
          background: var(--surface-alt);
          padding: 14px 16px;
          color: var(--text);
          font-size: 0.98rem;
        }

        .top-panel textarea {
          min-height: 100px;
          resize: vertical;
        }

        .form-row {
          display: grid;
          gap: 18px;
        }

        .action-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: flex-end;
        }

        .button,
        .small-button {
          border: none;
          border-radius: 999px;
          cursor: pointer;
          font-weight: 700;
          transition: transform 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
        }

        .button {
          background: var(--accent);
          color: white;
          padding: 14px 22px;
          box-shadow: 0 14px 24px rgba(15, 118, 110, 0.18);
        }

        .button:hover {
          transform: translateY(-1px);
          background: #0f5f57;
        }

        .small-button {
          background: #e2f6ee;
          color: var(--accent);
          padding: 10px 16px;
        }

        .small-button:hover {
          background: #d1fae5;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(180px, 1fr));
          gap: 16px;
          margin-bottom: 26px;
        }

        .stat-card {
          background: var(--surface);
          border-radius: 22px;
          padding: 20px;
          box-shadow: var(--shadow);
          min-height: 120px;
        }

        .stat-card strong {
          display: block;
          font-size: 2.1rem;
          margin-bottom: 8px;
        }

        .stat-card span {
          color: var(--muted);
          font-size: 0.95rem;
        }

        .main-grid {
          display: grid;
          gap: 22px;
          width: 100%;
          min-width: 0;
        }

        .board,
        .task-list,
        .task-card {
          width: 100%;
          min-width: 0;
        }

        .board {
          display: grid;
          gap: 18px;
        }

        .board-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .board-header h2 {
          font-size: 1.4rem;
        }

        .task-list {
          display: grid;
          gap: 16px;
        }

        .task-card {
          background: var(--surface);
          border: 1px solid #e4eee6;
          border-radius: 24px;
          padding: 22px;
          box-shadow: var(--shadow);
          display: grid;
          gap: 14px;
        }

        .task-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 16px;
          align-items: center;
        }

        .task-title {
          font-size: 1.1rem;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .task-meta {
          color: var(--muted);
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 0.95rem;
        }

        .status-pill {
          padding: 8px 12px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.87rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .status-pending { background: #fef9c3; color: #92400e; }
        .status-progress { background: #d1fae5; color: #065f46; }
        .status-completed { background: #dbeafe; color: #1e3a8a; }

        .review-card {
          background: var(--surface-alt);
          border-radius: 20px;
          padding: 16px;
          border: 1px solid #dbe7df;
        }

        .review-card h3 {
          margin-bottom: 10px;
          font-size: 1rem;
        }

        .comment-count {
          color: var(--muted);
          font-size: 0.95rem;
        }

        .empty-state {
          color: var(--muted);
          padding: 28px;
          border: 2px dashed #d4e7dd;
          border-radius: 24px;
          text-align: center;
          font-size: 1rem;
          background: rgba(15, 118, 110, 0.04);
        }

        footer {
          margin-top: 32px;
          text-align: center;
          color: var(--muted);
          font-size: 0.95rem;
        }

        @media (min-width: 980px) {
          .main-grid {
            grid-template-columns: 2.3fr 1fr;
          }
        }
      `}</style>

      <header>
        <h1>MJM Palm Oil Mill Progress Tracker</h1>
        <p>Track fabrication, welding, cutting, installation and site jobs for your mill team in Miri, Sarawak. Workers can update progress and supervisors can review every task.</p>
      </header>

      {!currentUser ? (
        <section className="top-panel">
          <div className="group">
            <label htmlFor="authMode">Account action</label>
            <select id="authMode" value={authMode} onChange={(e) => setAuthMode(e.target.value)}>
              <option value="login">Login</option>
              <option value="register">Register</option>
            </select>
          </div>
          <form onSubmit={(e) => {
              e.preventDefault();
              authMode === 'login' ? handleLogin() : handleRegister();
            }}>
            <div className="group">
              <label htmlFor="authUsername">Username</label>
              <input id="authUsername" type="text" value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} placeholder="Enter username" />
            </div>
            <div className="form-row">
              <div>
                <label htmlFor="authPassword">Password</label>
                <input id="authPassword" type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Enter password" />
              </div>
              {authMode === 'register' && (
                <>
                  <div>
                    <label htmlFor="authConfirm">Confirm password</label>
                    <input id="authConfirm" type="password" value={authConfirm} onChange={(e) => setAuthConfirm(e.target.value)} placeholder="Confirm password" />
                  </div>
                  <div>
                    <label htmlFor="authCode">Verification code</label>
                    <input id="authCode" type="password" value={authCode} onChange={(e) => setAuthCode(e.target.value)} placeholder="Enter verification code" />
                  </div>
                </>
              )}
            </div>
            {authMessage && <div style={{ color: '#b91c1c', fontWeight: 600 }}>{authMessage}</div>}
            <div className="action-row">
              <button className="button" type="submit">
                {authMode === 'login' ? 'Login' : 'Register'}
              </button>
            </div>
            <div style={{ color: '#55606a', fontSize: '0.95rem' }}>
              Your tasks are saved per account in this browser profile.
            </div>
          </form>
        </section>
      ) : (
        <>
          <section className="top-panel">
            <div className="group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div>
                  <div style={{ fontWeight: 700, marginBottom: '6px' }}>Signed in as</div>
                  <div style={{ color: '#065f46' }}>{currentUser}</div>
                </div>
                <button className="small-button" type="button" onClick={handleLogout} style={{ background: '#fee2e2', color: '#991b1b' }}>
                  Logout
                </button>
              </div>
            </div>
            <div className="group">
              <label htmlFor="roleSelect">I am currently using this as</label>
              <select id="roleSelect" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="worker">Worker</option>
                <option value="engineer">Engineer</option>
                <option value="supervisor">Supervisor</option>
              </select>
            </div>

        <div className="form-row">
          <div>
            <label htmlFor="titleInput">Task title</label>
            <input id="titleInput" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Fabricate conveyor head (drive end)" />
          </div>
          <div>
            <label htmlFor="assigneeInput">Assigned to (select one or more)</label>
            <select
              id="assigneeInput"
              multiple
              size={8}
              value={assignee}
              onChange={(e) => setAssignee(Array.from(e.target.selectedOptions, (opt) => opt.value))}
            >
              {assigneeGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.members.map((member) => (
                    <option key={member} value={member}>
                      {member}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="locationInput">Location</label>
            <select id="locationInput" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Select location</option>
              {locationOptions.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((item) => (
                    <option key={`${group.label}-${item}`} value={item}>
                      {item}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dueInput">Due date</label>
            <input id="dueInput" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="daysInput">Days of work</label>
            <input id="daysInput" type="number" min="0" value={daysOfWork} onChange={(e) => setDaysOfWork(e.target.value)} placeholder="Expected days to complete" />
          </div>
        </div>

        <div className="group">
          <label htmlFor="descriptionInput">Task description</label>
          <textarea id="descriptionInput" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the work for this task, including welding, cutting, installation, etc."></textarea>
        </div>

        <div className="action-row">
          <button className="button" type="button" onClick={handleAddTask}>
            {editingTaskId ? 'Save task' : 'Add task'}
          </button>
          {editingTaskId && (
            <button className="small-button" type="button" onClick={handleCancelEdit}>
              Cancel edit
            </button>
          )}
          <button className="small-button" type="button" onClick={handleLoadSampleTasks}>
            Load sample tasks
          </button>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <strong>{totalTasks}</strong>
          <span>Total tasks</span>
        </div>
        <div className="stat-card">
          <strong>{inProgressTasks}</strong>
          <span>In progress</span>
        </div>
        <div className="stat-card">
          <strong>{completedTasks}</strong>
          <span>Completed</span>
        </div>
      </div>

      <div className="main-grid">
        <section className="board">
          <div className="board-header">
            <h2>Task board</h2>
            <div>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">Filter: All statuses</option>
                <option value="pending">Pending</option>
                <option value="in progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="task-list">
            {visibleTasks.length === 0 ? (
              <div className="empty-state">No tasks match this filter. Add a new task or clear the filter to see all items.</div>
            ) : (
              visibleTasks.map(renderTaskCard)
            )}
          </div>
        </section>

        <aside>
          <div className="review-card">
            <h3>Quick review</h3>
            <p className="comment-count">
              {totalTasks === 0
                ? 'No tasks yet. Add tasks to begin tracking team progress.'
                : `${totalTasks} tasks tracked. ${inProgressTasks} currently in progress, ${completedTasks} completed.`}
            </p>
          </div>
          <div className="review-card" style={{ marginTop: 16 }}>
            <h3>Instructions</h3>
            <p className="comment-count">Workers update task status and add progress comments. Engineers and supervisors can review completed work and follow up on overdue items.</p>
          </div>
          <div className="review-card" style={{ marginTop: 16 }}>
            <h3>Team hierarchy</h3>
            <p className="comment-count">Affis → Melbin (Senior Fitter/Technician) → Peter, Chai (Fitter/Technician) → Ari (Apprentice Fitter/Technician)</p>
            <p className="comment-count">Johnny → Alfred, Seli (Senior Fitter/Technician) → Nurochim, Hisamuddin (Fitter/Technician)</p>
            <p className="comment-count">Electrical team: Develin, Kaswadi (Chargeman) → Nahasan, Afarina (Electrician)</p>
            <p className="comment-count">Heavy Machinery team: Yusuf (Chief Mechanic) → Nazi (Mechanic) → Alexander, Mac (Apprentice Mechanics)</p>
            <p className="comment-count">Machinist team: Danggat, Nelson</p>
          </div>
        </aside>
      </div>

      <footer>Prototype dashboard for MJM Palm Oil Mill Sdn Bhd. Data is stored in your browser memory for this demo.</footer>
        </>
      )}
    </div>
  );
}
