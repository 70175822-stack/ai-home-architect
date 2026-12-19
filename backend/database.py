import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

try:
    import sqlite3

    HAS_SQLITE = True
except Exception:
    sqlite3 = None  # type: ignore
    HAS_SQLITE = False

DB_PATH = (
    Path("/tmp/projects.db")
    if os.getenv("K_SERVICE")
    else Path(__file__).parent / "projects.db"
)
JSON_FALLBACK_PATH = Path("/tmp/projects.json")


def _load_json_store() -> List[Dict[str, Any]]:
    if not JSON_FALLBACK_PATH.exists():
        return []
    try:
        return json.loads(JSON_FALLBACK_PATH.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_json_store(items: List[Dict[str, Any]]) -> None:
    JSON_FALLBACK_PATH.write_text(json.dumps(items), encoding="utf-8")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    if not HAS_SQLITE:
        if not JSON_FALLBACK_PATH.exists():
            _save_json_store([])
        return
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                project_name TEXT NOT NULL,
                style TEXT NOT NULL,
                plot_area REAL NOT NULL,
                plot_width REAL NOT NULL,
                plot_length REAL NOT NULL,
                unit TEXT NOT NULL,
                floors INTEGER NOT NULL,
                input_json TEXT NOT NULL,
                design_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_project(
    project_name: str,
    style: str,
    plot_area: float,
    plot_width: float,
    plot_length: float,
    unit: str,
    floors: int,
    input_data: Dict[str, Any],
    design_data: Dict[str, Any],
) -> Dict[str, Any]:
    project_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    record = {
        "id": project_id,
        "project_name": project_name,
        "style": style,
        "plot_area": plot_area,
        "plot_width": plot_width,
        "plot_length": plot_length,
        "unit": unit,
        "floors": floors,
        "input_data": input_data,
        "design_data": design_data,
        "created_at": created_at,
    }
    if not HAS_SQLITE:
        items = _load_json_store()
        items.insert(0, record)
        _save_json_store(items)
        return record

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO projects (
                id, project_name, style, plot_area, plot_width, plot_length,
                unit, floors, input_json, design_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                project_id,
                project_name,
                style,
                plot_area,
                plot_width,
                plot_length,
                unit,
                floors,
                json.dumps(input_data),
                json.dumps(design_data),
                created_at,
            ),
        )
        conn.commit()
    return record


def list_projects() -> List[Dict[str, Any]]:
    if not HAS_SQLITE:
        return _load_json_store()

    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM projects ORDER BY created_at DESC"
        ).fetchall()
    result = []
    for row in rows:
        result.append(
            {
                "id": row["id"],
                "project_name": row["project_name"],
                "style": row["style"],
                "plot_area": row["plot_area"],
                "plot_width": row["plot_width"],
                "plot_length": row["plot_length"],
                "unit": row["unit"],
                "floors": row["floors"],
                "input_data": json.loads(row["input_json"]),
                "design_data": json.loads(row["design_json"]),
                "created_at": row["created_at"],
            }
        )
    return result


def get_project(project_id: str) -> Optional[Dict[str, Any]]:
    if not HAS_SQLITE:
        for item in _load_json_store():
            if item.get("id") == project_id:
                return item
        return None

    with get_connection() as conn:
        row = conn.execute(
            "SELECT * FROM projects WHERE id = ?", (project_id,)
        ).fetchone()
    if not row:
        return None
    return {
        "id": row["id"],
        "project_name": row["project_name"],
        "style": row["style"],
        "plot_area": row["plot_area"],
        "plot_width": row["plot_width"],
        "plot_length": row["plot_length"],
        "unit": row["unit"],
        "floors": row["floors"],
        "input_data": json.loads(row["input_json"]),
        "design_data": json.loads(row["design_json"]),
        "created_at": row["created_at"],
    }


def delete_project(project_id: str) -> bool:
    if not HAS_SQLITE:
        items = _load_json_store()
        filtered = [item for item in items if item.get("id") != project_id]
        if len(filtered) == len(items):
            return False
        _save_json_store(filtered)
        return True

    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        conn.commit()
        return cursor.rowcount > 0
