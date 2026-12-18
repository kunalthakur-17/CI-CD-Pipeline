import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function formatApiError(detail, fallback) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => item?.msg)
      .filter(Boolean);
    if (messages.length > 0) return messages.join("; ");
  }
  return fallback;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = formatApiError(body.detail, message);
    } catch {
      // Keep the HTTP status message when the response has no JSON body.
    }
    throw new Error(message);
  }

  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadTasks() {
    setError("");
    try {
      setTasks(await request("/tasks"));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  function resetForm() {
    setTitle("");
    setDescription("");
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const task = { title: title.trim(), description: description.trim() };

    try {
      if (editingId === null) {
        await request("/tasks", {
          method: "POST",
          body: JSON.stringify(task),
        });
      } else {
        await request(`/tasks/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(task),
        });
      }
      resetForm();
      await loadTasks();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleTask(task) {
    setError("");
    try {
      await request(`/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed }),
      });
      await loadTasks();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function deleteTask(task) {
    setError("");
    try {
      await request(`/tasks/${task.id}`, { method: "DELETE" });
      await loadTasks();
      if (editingId === task.id) resetForm();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="page">
      <header className="page-header">
        <div className="eyebrow">YOUR PERSONAL WORKSPACE</div>
        <h1>Make room for <span>what matters.</span></h1>
        <p>A simple place to capture tasks and keep moving forward.</p>
      </header>

      <section className="task-panel" aria-label="Task manager">
        <form className="task-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <div>
              <span className="section-label">{editingId === null ? "NEW TASK" : "EDIT TASK"}</span>
              <h2>{editingId === null ? "What needs doing?" : "Update your task"}</h2>
            </div>
            {editingId !== null && (
              <button className="text-button" type="button" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>

          <label htmlFor="task-title">Task name</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Plan the week"
            maxLength={120}
            required
          />

          <label htmlFor="task-description">Details <span className="optional">(optional)</span></label>
          <textarea
            id="task-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a few details..."
            rows={3}
            maxLength={1000}
          />

          {error && <p className="error-message" role="alert">{error}</p>}

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId === null ? "Add task" : "Save changes"}
          </button>
        </form>

        <section className="task-list" aria-labelledby="list-heading">
          <div className="list-heading">
            <div>
              <span className="section-label">YOUR LIST</span>
              <h2 id="list-heading">Tasks <span className="task-count">{tasks.length}</span></h2>
            </div>
            {tasks.length > 0 && (
              <span className="progress-label">{completedCount} of {tasks.length} done</span>
            )}
          </div>

          {loading ? (
            <p className="empty-state">Loading your tasks...</p>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">✦</span>
              <p>No tasks yet. Add one above to get started.</p>
            </div>
          ) : (
            <ul className="task-items">
              {tasks.map((task) => (
                <li className={`task-item${task.completed ? " is-completed" : ""}`} key={task.id}>
                  <input
                    className="task-checkbox"
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                    aria-label={`${task.completed ? "Mark incomplete" : "Complete"}: ${task.title}`}
                  />
                  <div className="task-content">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                  </div>
                  <div className="task-actions">
                    <button className="icon-button" type="button" onClick={() => startEditing(task)} aria-label={`Edit ${task.title}`}>
                      Edit
                    </button>
                    <button className="icon-button delete-button" type="button" onClick={() => deleteTask(task)} aria-label={`Delete ${task.title}`}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
      <footer>Small steps add up.</footer>
    </main>
  );
}
