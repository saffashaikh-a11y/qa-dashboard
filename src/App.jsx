import { useEffect, useState } from 'react'

const MODES = {
  focus: { label: 'Focus', seconds: 25 * 60 },
  break: { label: 'Break', seconds: 5 * 60 },
}

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

function useLocalState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, setValue]
}

export default function App() {
  const [mode, setMode] = useState('focus')
  const [left, setLeft] = useState(MODES.focus.seconds)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useLocalState('sessions', 0)
  const [tasks, setTasks] = useLocalState('tasks', [])
  const [text, setText] = useState('')

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setLeft((l) => Math.max(l - 1, 0)), 1000)
    return () => clearInterval(id)
  }, [running])

  useEffect(() => {
    if (left !== 0 || !running) return
    setRunning(false)
    if (mode === 'focus') setSessions((n) => n + 1)
  }, [left, running, mode, setSessions])

  useEffect(() => {
    document.title = `${fmt(left)} · ${MODES[mode].label}`
  }, [left, mode])

  const switchMode = (m) => {
    setMode(m)
    setRunning(false)
    setLeft(MODES[m].seconds)
  }

  const addTask = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setTasks([...tasks, { id: Date.now(), text: t, done: false }])
    setText('')
  }

  const total = MODES[mode].seconds
  const pct = ((total - left) / total) * 100

  return (
    <main className={`app ${mode}`}>
      <h1>Focus Timer</h1>

      <div className="tabs">
        {Object.entries(MODES).map(([k, m]) => (
          <button key={k} className={mode === k ? 'active' : ''} onClick={() => switchMode(k)}>
            {m.label}
          </button>
        ))}
      </div>

      <div className="ring" style={{ '--pct': `${pct}%` }}>
        <span>{fmt(left)}</span>
      </div>

      <div className="controls">
        <button className="primary" onClick={() => setRunning(!running)}>
          {running ? 'Pause' : left === 0 ? 'Done' : 'Start'}
        </button>
        <button onClick={() => switchMode(mode)}>Reset</button>
      </div>
      <p className="muted">Sessions completed: {sessions}</p>

      <section className="tasks">
        <form onSubmit={addTask}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What are you working on?" />
          <button className="primary">Add</button>
        </form>
        <ul>
          {tasks.map((t) => (
            <li key={t.id} className={t.done ? 'done' : ''}>
              <label>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                />
                {t.text}
              </label>
              <button aria-label="Delete" onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}>×</button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
