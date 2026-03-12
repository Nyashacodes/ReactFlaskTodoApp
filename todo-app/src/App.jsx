import { useState, useEffect } from "react";

const API = "http://localhost:8000";

const fetchTodos = () => fetch(`${API}/todos`).then(r => r.json());
const createTodo = (title) => fetch(`${API}/todos`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, completed: false }) }).then(r => r.json());
const updateTodo = (id, data) => fetch(`${API}/todos/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(r => r.json());
const deleteTodo = (id) => fetch(`${API}/todos/${id}`, { method: "DELETE" });

export default function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    fetchTodos()
      .then(setTodos)
      .catch(() => setError("Could not reach backend. Is it running on port 8000?"))
      .finally(() => setLoading(false));
  }, []);

  const add = async () => {
    if (!input.trim()) return;
    const todo = await createTodo(input.trim());
    setTodos(t => [...t, todo]);
    setInput("");
  };

  const toggle = async (todo) => {
    const updated = await updateTodo(todo.id, { ...todo, completed: !todo.completed });
    setTodos(t => t.map(x => x.id === todo.id ? updated : x));
  };

  const remove = async (id) => {
    await deleteTodo(id);
    setTodos(t => t.filter(x => x.id !== id));
  };

  const saveEdit = async (todo) => {
    if (!editText.trim()) return;
    const updated = await updateTodo(todo.id, { ...todo, title: editText.trim() });
    setTodos(t => t.map(x => x.id === todo.id ? updated : x));
    setEditId(null);
  };

  const visible = todos.filter(t =>
    filter === "all" ? true : filter === "active" ? !t.completed : t.completed
  );

  const done = todos.filter(t => t.completed).length;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f11",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Georgia', serif",
      padding: "2rem",
    }}>
      <div style={{ width: "100%", maxWidth: 560 }}>
        {/* Header */}
        <div style={{ marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "1rem" }}>
            <h1 style={{ fontSize: "3rem", fontWeight: 700, color: "#f5f0e8", margin: 0, letterSpacing: "-1px" }}>
              Tasks
            </h1>
            <span style={{ fontSize: "1rem", color: "#666", fontFamily: "monospace" }}>
              {done}/{todos.length} done
            </span>
          </div>
          <div style={{ height: 2, background: "linear-gradient(90deg, #c8a96e, transparent)", marginTop: "0.5rem" }} />
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && add()}
            placeholder="Add a new task..."
            style={{
              flex: 1,
              background: "#1a1a1f",
              border: "1px solid #333",
              borderRadius: 6,
              padding: "0.75rem 1rem",
              color: "#f5f0e8",
              fontSize: "1rem",
              fontFamily: "inherit",
              outline: "none",
            }}
          />
          <button onClick={add} style={{
            background: "#c8a96e",
            color: "#0f0f11",
            border: "none",
            borderRadius: 6,
            padding: "0.75rem 1.25rem",
            fontSize: "1.2rem",
            fontWeight: 700,
            cursor: "pointer",
          }}>+</button>
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1rem" }}>
          {["all", "active", "completed"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? "#c8a96e" : "transparent",
              color: filter === f ? "#0f0f11" : "#666",
              border: "1px solid " + (filter === f ? "#c8a96e" : "#333"),
              borderRadius: 4,
              padding: "0.3rem 0.8rem",
              fontSize: "0.8rem",
              cursor: "pointer",
              textTransform: "capitalize",
              fontFamily: "monospace",
            }}>{f}</button>
          ))}
        </div>

        {/* Status */}
        {error && (
          <div style={{ background: "#2a1515", border: "1px solid #c0392b", color: "#e74c3c", borderRadius: 6, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: "0.85rem", fontFamily: "monospace" }}>
            ⚠ {error}
          </div>
        )}

        {/* Todo list */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {loading ? (
            <div style={{ color: "#444", textAlign: "center", padding: "2rem", fontFamily: "monospace" }}>loading...</div>
          ) : visible.length === 0 ? (
            <div style={{ color: "#444", textAlign: "center", padding: "2rem", fontStyle: "italic" }}>
              {filter === "completed" ? "Nothing completed yet." : "No tasks. Add one above."}
            </div>
          ) : visible.map(todo => (
            <div key={todo.id} style={{
              background: "#1a1a1f",
              border: "1px solid #252528",
              borderRadius: 6,
              padding: "0.75rem 1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              transition: "border-color 0.2s",
            }}>
              {/* Checkbox */}
              <button onClick={() => toggle(todo)} style={{
                width: 20, height: 20, borderRadius: "50%",
                border: "2px solid " + (todo.completed ? "#c8a96e" : "#444"),
                background: todo.completed ? "#c8a96e" : "transparent",
                cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {todo.completed && <span style={{ fontSize: 10, color: "#0f0f11" }}>✓</span>}
              </button>

              {/* Title / Edit */}
              {editId === todo.id ? (
                <input
                  autoFocus
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") saveEdit(todo); if (e.key === "Escape") setEditId(null); }}
                  onBlur={() => saveEdit(todo)}
                  style={{
                    flex: 1, background: "transparent", border: "none", borderBottom: "1px solid #c8a96e",
                    color: "#f5f0e8", fontSize: "1rem", fontFamily: "inherit", outline: "none",
                  }}
                />
              ) : (
                <span
                  onDoubleClick={() => { setEditId(todo.id); setEditText(todo.title); }}
                  style={{
                    flex: 1, color: todo.completed ? "#555" : "#f5f0e8",
                    textDecoration: todo.completed ? "line-through" : "none",
                    fontSize: "1rem", cursor: "text",
                  }}
                >{todo.title}</span>
              )}

              {/* Delete */}
              <button onClick={() => remove(todo.id)} style={{
                background: "none", border: "none", color: "#444", cursor: "pointer",
                fontSize: "1rem", padding: "0 0.25rem", lineHeight: 1,
              }}>×</button>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div style={{ marginTop: "2rem", color: "#333", fontSize: "0.75rem", fontFamily: "monospace", textAlign: "center" }}>
          double-click to edit · enter to confirm · esc to cancel
        </div>

        {/* Backend info box */}
        <div style={{ marginTop: "2rem", background: "#13131a", border: "1px solid #252535", borderRadius: 8, padding: "1rem 1.25rem" }}>
          <div style={{ color: "#c8a96e", fontSize: "0.75rem", fontFamily: "monospace", marginBottom: "0.5rem" }}>BACKEND ENDPOINTS</div>
          {[
            ["GET", "/todos", "fetch all todos"],
            ["POST", "/todos", "create a todo"],
            ["PUT", "/todos/{id}", "update a todo"],
            ["DELETE", "/todos/{id}", "delete a todo"],
          ].map(([method, path, desc]) => (
            <div key={path + method} style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "0.25rem" }}>
              <span style={{ color: method === "GET" ? "#4caf86" : method === "POST" ? "#6eb5c8" : method === "PUT" ? "#c8a96e" : "#c86e6e", fontFamily: "monospace", fontSize: "0.7rem", width: 50 }}>{method}</span>
              <span style={{ color: "#aaa", fontFamily: "monospace", fontSize: "0.75rem", width: 130 }}>{path}</span>
              <span style={{ color: "#555", fontSize: "0.75rem" }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}