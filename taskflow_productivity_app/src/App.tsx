import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  StickyNote,
  Calculator,
  Settings,
  Search,
  Plus,
  Sun,
  Moon,
  Trash2,
  Pencil,
  Check,
  Clock3,
  ListTodo,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

type Task = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  due: string;
  done: boolean;
};

const seed: Task[] = [
  {
    id: '1',
    title: 'Finish project presentation',
    description: 'Prepare final slides and review notes',
    category: 'Work',
    priority: 'High',
    due: '2026-12-08',
    done: false
  },
  {
    id: '2',
    title: 'Revise data structures',
    description: 'Practice trees, graphs and sorting',
    category: 'Study',
    priority: 'Medium',
    due: '2026-12-09',
    done: false
  },
  {
    id: '3',
    title: 'Plan weekly goals',
    description: 'Organize personal priorities for the week',
    category: 'Personal',
    priority: 'Low',
    due: '2026-12-10',
    done: true
  }
];

const readTasks = (): Task[] => {
  try {
    const saved = localStorage.getItem('taskflow-tasks');
    return saved ? JSON.parse(saved) : seed;
  } catch {
    return seed;
  }
};

function App() {
  const [tasks, setTasks] = useState<Task[]>(readTasks);

  const [notes, setNotes] = useState(
    () => localStorage.getItem('taskflow-notes') || ''
  );

  const [dark, setDark] = useState(
    () => localStorage.getItem('taskflow-dark') === 'true'
  );

  const [page, setPage] = useState('Dashboard');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Work');
  const [priority, setPriority] =
    useState<Task['priority']>('Medium');
  const [due, setDue] = useState('');

  const [calc, setCalc] = useState('');
  const [calcResult, setCalcResult] = useState('');

  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('taskflow-notes', notes);
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('taskflow-dark', String(dark));
  }, [dark]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Completed' && t.done) ||
        (filter === 'Pending' && !t.done) ||
        t.category === filter;

      const matchesSearch =
        (t.title + ' ' + t.description)
          .toLowerCase()
          .includes(query.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, query]);

  const completed = tasks.filter((t) => t.done).length;

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategory('Work');
    setPriority('Medium');
    setDue('');
    setModal(true);
  };

  const openEdit = (t: Task) => {
    setEditing(t);
    setTitle(t.title);
    setDescription(t.description);
    setCategory(t.category);
    setPriority(t.priority);
    setDue(t.due);
    setModal(true);
  };

  const save = () => {
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    const item: Task = {
      id: editing?.id || crypto.randomUUID(),
      title: title.trim(),
      description,
      category,
      priority,
      due,
      done: editing?.done || false
    };

    setTasks((old) =>
      editing
        ? old.map((t) => (t.id === editing.id ? item : t))
        : [item, ...old]
    );

    setModal(false);
  };

  const toggle = (id: string) => {
    setTasks((old) =>
      old.map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      )
    );
  };

  const remove = (id: string) => {
    if (confirm('Delete this task?')) {
      setTasks((old) => old.filter((t) => t.id !== id));
    }
  };

  const clearData = () => {
    if (confirm('Clear all tasks and notes?')) {
      setTasks([]);
      setNotes('');
    }
  };

  const calculate = () => {
    try {
      if (!/^[0-9+\-*/().%\s]+$/.test(calc)) {
        throw new Error('Invalid expression');
      }

      const result = Function(
        '"use strict"; return (' + calc + ')'
      )();

      if (!Number.isFinite(result)) {
        throw new Error('Invalid result');
      }

      setCalcResult(String(result));
    } catch {
      setCalcResult('Invalid expression');
    }
  };

  const nav = [
    ['Dashboard', LayoutDashboard],
    ['Tasks', CheckSquare],
    ['Notes', StickyNote],
    ['Calculator', Calculator],
    ['Settings', Settings]
  ] as const;

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <aside className={'sidebar ' + (mobileMenu ? 'open' : '')}>
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>TaskFlow</span>
          <button
            className="close-menu"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {nav.map(([name, Icon]) => (
          <button
            key={name}
            className={'nav-item ' + (page === name ? 'active' : '')}
            onClick={() => {
              setPage(name);
              setMobileMenu(false);
            }}
          >
            <Icon size={19} />
            {name}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">Y</div>
            <div>
              <strong>Your workspace</strong>
              <small>Personal account</small>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="scrim"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main">
        <header>
          <button
            className="mobile-toggle"
            onClick={() => setMobileMenu(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <b>{page}</b>
          </div>

          <div className="header-actions">
            <button
              className="icon-btn"
              title="Toggle theme"
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="avatar">Y</div>
          </div>
        </header>

        <div className="content">
          {page === 'Dashboard' && (
            <>
              <div className="welcome">
                <div>
                  <p className="eyebrow">YOUR PRODUCTIVITY SPACE</p>
                  <h1>Good day! ✨</h1>
                  <p>Make today count. One task at a time.</p>
                </div>

                <button className="primary" onClick={openAdd}>
                  <Plus size={18} /> New task
                </button>
              </div>

              <div className="stats">
                <Stat
                  label="Total tasks"
                  value={tasks.length}
                  icon={<ListTodo />}
                  tone="purple"
                />
                <Stat
                  label="Completed"
                  value={completed}
                  icon={<CheckSquare />}
                  tone="green"
                />
                <Stat
                  label="In progress"
                  value={tasks.length - completed}
                  icon={<Clock3 />}
                  tone="orange"
                />
                <Stat
                  label="Completion rate"
                  value={
                    tasks.length
                      ? Math.round((completed / tasks.length) * 100) + '%'
                      : '0%'
                  }
                  icon={<Check />}
                  tone="blue"
                />
              </div>

              <div className="section-heading">
                <div>
                  <h2>My tasks</h2>
                  <p>Keep track of what matters most.</p>
                </div>
                <button
                  className="text-btn"
                  onClick={() => setPage('Tasks')}
                >
                  View all →
                </button>
              </div>

              <TaskList
                tasks={filtered.slice(0, 5)}
                toggle={toggle}
                remove={remove}
                edit={openEdit}
              />

              <div className="bottom-grid">
                <div className="panel">
                  <h3>Weekly progress</h3>
                  <p className="muted">Your completed tasks</p>
                  <div className="progress">
                    <div
                      style={{
                        width:
                          (tasks.length
                            ? (completed / tasks.length) * 100
                            : 0) + '%'
                      }}
                    />
                  </div>
                  <strong>
                    {completed} of {tasks.length} tasks completed
                  </strong>
                </div>

                <div className="panel quote">
                  <span>✦</span>
                  <h3>Small steps every day.</h3>
                  <p>Consistency turns goals into achievements.</p>
                </div>
              </div>
            </>
          )}

          {page === 'Tasks' && (
            <>
              <div className="page-title">
                <div>
                  <h1>All tasks</h1>
                  <p>Manage your tasks and stay on top of your goals.</p>
                </div>
                <button className="primary" onClick={openAdd}>
                  <Plus size={18} /> New task
                </button>
              </div>

              <div className="toolbar">
                <div className="search">
                  <Search size={17} />
                  <input
                    placeholder="Search tasks..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Work</option>
                  <option>Study</option>
                  <option>Personal</option>
                  <option>Project</option>
                </select>
              </div>

              <TaskList
                tasks={filtered}
                toggle={toggle}
                remove={remove}
                edit={openEdit}
              />
            </>
          )}

          {page === 'Notes' && (
            <>
              <div className="page-title">
                <div>
                  <h1>Quick notes</h1>
                  <p>Capture thoughts before they slip away.</p>
                </div>
              </div>

              <div className="panel notes">
                <div className="notes-head">
                  <StickyNote />
                  <strong>My notebook</strong>
                  <span>Autosaved</span>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write your notes here..."
                />
              </div>
            </>
          )}

          {page === 'Calculator' && (
            <>
              <div className="page-title">
                <div>
                  <h1>Calculator</h1>
                  <p>A simple calculator for everyday math.</p>
                </div>
              </div>

              <div className="panel calculator">
                <input
                  value={calc}
                  onChange={(e) => setCalc(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && calculate()}
                  placeholder="Example: (12 + 8) * 3"
                />
                <button className="primary" onClick={calculate}>
                  Calculate
                </button>
                <h2>{calcResult || 'Result appears here'}</h2>
                <p className="muted">
                  Supports +, -, *, /, parentheses and %.
                </p>
              </div>
            </>
          )}

          {page === 'Settings' && (
            <>
              <div className="page-title">
                <div>
                  <h1>Settings</h1>
                  <p>Personalize your TaskFlow workspace.</p>
                </div>
              </div>

              <div className="panel settings-row">
                <div>
                  <strong>Appearance</strong>
                  <p className="muted">
                    Switch between light and dark mode.
                  </p>
                </div>
                <button
                  className="secondary"
                  onClick={() => setDark(!dark)}
                >
                  {dark ? <Sun size={17} /> : <Moon size={17} />}
                  {dark ? 'Light mode' : 'Dark mode'}
                </button>
              </div>

              <div className="panel settings-row">
                <div>
                  <strong>Local data</strong>
                  <p className="muted">
                    Your tasks and notes are stored in this browser.
                  </p>
                </div>
                <button className="secondary" onClick={clearData}>
                  <Trash2 size={17} /> Clear data
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {modal && (
        <div
          className="modal-backdrop"
          onClick={() => setModal(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>{editing ? 'Edit task' : 'Create a task'}</h2>
              <button
                className="icon-btn"
                onClick={() => setModal(false)}
              >
                <X />
              </button>
            </div>

            <label>Task title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to get done?"
            />

            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a few details..."
            />

            <div className="form-grid">
              <div>
                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Work</option>
                  <option>Study</option>
                  <option>Personal</option>
                  <option>Project</option>
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as Task['priority'])
                  }
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            <label>Due date</label>
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />

            <div className="modal-actions">
              <button
                className="secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="primary" onClick={save}>
                {editing ? 'Save changes' : 'Create task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  tone
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <div className="stat-card">
      <div className={'stat-icon ' + tone}>{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function TaskList({
  tasks,
  toggle,
  remove,
  edit
}: {
  tasks: Task[];
  toggle: (id: string) => void;
  remove: (id: string) => void;
  edit: (task: Task) => void;
}) {
  return (
    <div className="task-list">
      {tasks.length === 0 ? (
        <div className="empty">
          <CheckSquare size={28} />
          <strong>No tasks found</strong>
          <p>Try another filter or create a new task.</p>
        </div>
      ) : (
        tasks.map((t) => (
          <div className="task-row" key={t.id}>
            <button
              className={'check ' + (t.done ? 'checked' : '')}
              onClick={() => toggle(t.id)}
            >
              {t.done && <Check size={14} />}
            </button>

            <div className="task-info">
              <strong className={t.done ? 'done' : ''}>
                {t.title}
              </strong>
              <p>{t.description || 'No description'}</p>

              <div className="task-meta">
                <span>{t.category}</span>
                {t.due && <span>Due {t.due}</span>}
                <span className={'priority ' + t.priority.toLowerCase()}>
                  {t.priority} priority
                </span>
              </div>
            </div>

            <div className="task-actions">
              <button title="Edit task" onClick={() => edit(t)}>
                <Pencil size={16} />
              </button>
              <button title="Delete task" onClick={() => remove(t.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
