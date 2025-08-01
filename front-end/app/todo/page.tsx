"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getTodos, addTodo, updateTodo, deleteTodo } from "../../services/api";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt?: string;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [animating, setAnimating] = useState<Record<number, boolean>>({});
  const [nextId, setNextId] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [filter, setFilter] = useState('all');
  const [userEmail, setUserEmail] = useState("");
  const [token, setToken] = useState("");
  const [pageLoaded, setPageLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const t = localStorage.getItem("token");
    const email = localStorage.getItem("userEmail") || "";
    setUserEmail(email);
    if (!t) {
      router.push("/auth/sign-in");
      return;
    }
    setToken(t);
    fetchTodos(t);
    
    // Add entrance animation
    setTimeout(() => setPageLoaded(true), 100);
  }, []);

  async function fetchTodos(t: string) {
    try {
      const data = await getTodos(t);
      if (Array.isArray(data)) {
        setTodos(data);
        setNextId(data.length ? Math.max(...data.map(td => td.id)) + 1 : 1);
      } else if (data.error) {
        router.push("/auth/sign-in");
      }
    } catch {
      router.push("/auth/sign-in");
    }
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const res = await addTodo(token, input.trim());
    if (res && res.id) {
      setTodos([res, ...todos]);
      setInput("");
      setNextId(res.id + 1);
      setTimeout(() => {
        setAnimating(a => ({ ...a, [res.id]: true }));
      }, 10);
    }
  };

  const handleToggle = async (idx: number) => {
    const todo = todos[idx];
    const res = await updateTodo(token, todo.id, { completed: !todo.completed, title: todo.title });
    if (res && res.id) {
      setTodos(todos => todos.map((t, i) => i === idx ? res : t));
    }
  };

  const handleRemove = async (idx: number) => {
    const id = todos[idx].id;
    setAnimating(a => ({ ...a, [id]: false }));
    setTimeout(async () => {
      await deleteTodo(token, id);
      setTodos(todos => todos.filter((_, i) => i !== idx));
    }, 250);
  };

  const startEdit = (id: number, text: string) => {
    setEditingId(id);
    setEditingText(text);
  };

  const saveEdit = async (id: number) => {
    const res = await updateTodo(token, id, { title: editingText });
    if (res && res.id) {
      setTodos(todos => todos.map(t => t.id === id ? res : t));
      setEditingId(null);
      setEditingText("");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const active = total - completed;

  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    router.push("/auth/sign-in");
  };

  return (
    <main style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      minHeight: '100vh', 
      padding: '2rem 0', 
      background: '#f5f5f5',
      opacity: pageLoaded ? 1 : 0,
      transform: pageLoaded ? 'translateY(0)' : 'translateY(20px)',
      transition: 'opacity 0.6s ease-out, transform 0.6s ease-out'
    }}>
      {/* Navigation/Profile Section */}
      <nav style={{ 
        width: '100%', 
        maxWidth: '480px', 
        margin: '0 auto 1.5rem auto', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        padding: '0.5rem 1rem',
        opacity: pageLoaded ? 1 : 0,
        transform: pageLoaded ? 'translateY(0)' : 'translateY(-20px)',
        transition: 'opacity 0.8s ease-out 0.2s, transform 0.8s ease-out 0.2s'
      }}>
        <button
          onClick={handleSignOut}
          style={{
            background: '#e53935',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.5rem 1rem',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            cursor: 'pointer',
            transition: 'background 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem'
          }}
          title="Sign Out"
        >
          <span style={{ fontSize: '1rem' }}>🚪</span>
          Sign Out
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '8px', padding: '0.5rem 1rem', boxShadow: '0 2px 8px #e5e7eb' }}>
          <span style={{ fontSize: '1.3rem', color: '#888' }}>👤</span>
          <span style={{ fontWeight: 500, color: '#222', fontSize: '1rem' }}>{userEmail || "Not signed in"}</span>
        </div>
      </nav>
      <div style={{
        background: '#fff',
        border: '2px solid #e5e7eb',
        borderRadius: '16px',
        boxShadow: '0 4px 24px #0001',
        padding: '2.5rem 2rem 2rem 2rem',
        maxWidth: '480px',
        width: '100%',
        margin: '2rem 0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: pageLoaded ? 1 : 0,
        transform: pageLoaded ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
        transition: 'opacity 0.8s ease-out 0.4s, transform 0.8s ease-out 0.4s'
      }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.7rem', color: '#222', fontWeight: 700, letterSpacing: '1px' }}>
          To-Do List!
        </h1>
        {/* Dashboard */}
        <div style={{ marginBottom: '1.5rem', textAlign: 'center', width: '100%' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#333' }}>Task Stats</div>
          <div style={{ marginTop: '0.3rem', color: '#333', fontSize: '1rem' }}>
            Total: {total} &nbsp;|&nbsp; Completed: {completed} &nbsp;|&nbsp; Active: {active}
          </div>
        </div>
        {/* Filter */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button onClick={() => setFilter('all')} style={{ fontWeight: filter === 'all' ? 'bold' : 'normal', background: filter === 'all' ? '#222' : '#fff', color: filter === 'all' ? '#fff' : '#222', border: '1.5px solid #bbb', borderRadius: '6px', padding: '0.4rem 1.1rem', cursor: 'pointer', transition: 'background 0.2s' }}>All</button>
          <button onClick={() => setFilter('active')} style={{ fontWeight: filter === 'active' ? 'bold' : 'normal', background: filter === 'active' ? '#222' : '#fff', color: filter === 'active' ? '#fff' : '#222', border: '1.5px solid #bbb', borderRadius: '6px', padding: '0.4rem 1.1rem', cursor: 'pointer', transition: 'background 0.2s' }}>Active</button>
          <button onClick={() => setFilter('completed')} style={{ fontWeight: filter === 'completed' ? 'bold' : 'normal', background: filter === 'completed' ? '#222' : '#fff', color: filter === 'completed' ? '#fff' : '#222', border: '1.5px solid #bbb', borderRadius: '6px', padding: '0.4rem 1.1rem', cursor: 'pointer', transition: 'background 0.2s' }}>Completed</button>
        </div>
        {/* Add Task */}
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', width: '100%', maxWidth: '400px' }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Add a new task..."
            style={{ flex: 1, padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem', outline: 'none', transition: 'border 0.2s' }}
          />
          <button
            type="submit"
            style={{ padding: '0.75rem 1.2rem', background: '#222', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', transition: 'background 0.2s' }}
          >
            Add
          </button>
        </form>
        {/* To-Do List */}
        <ul style={{ listStyle: 'none', padding: 0, width: '100%', maxWidth: '400px' }}>
          {filteredTodos.length === 0 && (
            <li style={{ color: '#aaa', textAlign: 'center', marginTop: '2rem' }}>No tasks yet. Add one!</li>
          )}
          {filteredTodos.map((todo, idx) => {
            const realIdx = todos.findIndex(t => t.id === todo.id);
            return (
              <li
                key={todo.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: todo.completed ? '#f3f4f6' : '#fff',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: '8px',
                  marginBottom: '0.75rem',
                  padding: '0.75rem 1rem',
                  boxShadow: todo.completed ? '0 2px 8px #e5e7eb' : '0 1px 4px #e5e7eb',
                  transition: 'background 0.2s, box-shadow 0.2s, opacity 0.25s, transform 0.25s, scale 0.25s',
                  cursor: 'pointer',
                  position: 'relative',
                  opacity: animating[todo.id] === false ? 0 : 1,
                  transform: animating[todo.id] === false
                    ? 'translateX(40px) scale(0.8)'
                    : 'translateX(0) scale(1)',
                }}
                onClick={() => handleToggle(realIdx)}
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggle(realIdx)}
                  style={{ marginRight: '1rem', width: '1.2rem', height: '1.2rem', accentColor: '#00c853' }}
                  onClick={e => e.stopPropagation()}
                />
                {editingId === todo.id ? (
                  <>
                    <span
                      style={{
                        flex: 1,
                        color: '#222',
                        fontSize: '1.08rem',
                        fontWeight: 'bold',
                        background: '#fffbe7',
                        borderRadius: '6px',
                        padding: '0.5rem',
                        marginRight: '0.5rem',
                      }}
                    >
                      {todo.title}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        saveEdit(todo.id);
                      }}
                      style={{ background: '#00c853', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.4rem 0.8rem', fontWeight: 'bold', marginRight: '0.3rem', cursor: 'pointer' }}
                      title="Save"
                    >
                      Save
                    </button>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        cancelEdit();
                      }}
                      style={{ background: '#eee', color: '#333', border: 'none', borderRadius: '6px', padding: '0.4rem 0.8rem', fontWeight: 'bold', cursor: 'pointer' }}
                      title="Cancel"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <span
                      style={{
                        flex: 1,
                        textDecoration: todo.completed ? 'line-through' : 'none',
                        color: todo.completed ? '#888' : '#222',
                        fontSize: '1.08rem',
                        transition: 'color 0.2s',
                      }}
                      onDoubleClick={e => {
                        e.stopPropagation();
                        startEdit(todo.id, todo.title);
                      }}
                      title="Double-click to edit"
                    >
                      {todo.title}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        startEdit(todo.id, todo.title);
                      }}
                      style={{ marginLeft: '0.5rem', background: '#fffbe7', border: 'none', color: '#bfa100', fontWeight: 'bold', fontSize: '1.1rem', borderRadius: '6px', cursor: 'pointer', transition: 'color 0.2s', padding: '0.3rem 0.7rem' }}
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleRemove(realIdx);
                      }}
                      style={{
                        marginLeft: '1rem',
                        background: 'transparent',
                        border: 'none',
                        color: '#e53935',
                        fontWeight: 'bold',
                        fontSize: '1.1rem',
                        cursor: 'pointer',
                        transition: 'color 0.2s',
                      }}
                      title="Remove"
                    >
                      ✕
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}