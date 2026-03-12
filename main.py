# main.py — FastAPI Todo Backend
# Run with: uvicorn main:app --reload

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

# ── CORS ──────────────────────────────────────────────────────────────────────
# This lets your React app (on port 5173) talk to this backend (on port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # In production, replace * with your frontend URL
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Data model ────────────────────────────────────────────────────────────────
# Pydantic validates incoming JSON automatically
class Todo(BaseModel):
    title: str
    completed: bool = False

class TodoInDB(Todo):
    id: int

# ── In-memory "database" ──────────────────────────────────────────────────────
# In a real app, replace this with SQLite / PostgreSQL
todos: dict[int, TodoInDB] = {}
next_id = 1

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/todos", response_model=list[TodoInDB])
def get_todos():
    """Return all todos."""
    return list(todos.values())


@app.post("/todos", response_model=TodoInDB, status_code=201)
def create_todo(todo: Todo):
    """Create a new todo. Body: { title, completed }"""
    global next_id
    new = TodoInDB(id=next_id, **todo.model_dump())
    todos[next_id] = new
    next_id += 1
    return new


@app.get("/todos/{todo_id}", response_model=TodoInDB)
def get_todo(todo_id: int):
    """Get a single todo by ID."""
    if todo_id not in todos:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todos[todo_id]


@app.put("/todos/{todo_id}", response_model=TodoInDB)
def update_todo(todo_id: int, todo: Todo):
    """Update title or completed status. Body: { title, completed }"""
    if todo_id not in todos:
        raise HTTPException(status_code=404, detail="Todo not found")
    updated = TodoInDB(id=todo_id, **todo.model_dump())
    todos[todo_id] = updated
    return updated


@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int):
    """Delete a todo by ID."""
    if todo_id not in todos:
        raise HTTPException(status_code=404, detail="Todo not found")
    del todos[todo_id]