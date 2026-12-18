# React + FastAPI Task Manager

A small CRUD app with a React/Vite frontend, a FastAPI backend, and a local SQLite database. Tasks can be created, listed, edited, marked complete, and deleted.

## Run locally

Start the API in one terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Start the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). The API docs are available at `http://localhost:8000/docs`. SQLite creates `backend/tasks.db` automatically when the API starts.

Set `VITE_API_URL` in the frontend environment if the API runs at a different URL.
