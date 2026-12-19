import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import database
from generator import generate_design
from models import DesignRequest, SaveProjectRequest

load_dotenv()

app = FastAPI(title="AI Home Architect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    database.init_db()


@app.get("/api/health")
def health_check() -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_configured = bool(api_key and api_key != "your_gemini_api_key_here")
    return {
        "status": "ok",
        "gemini_configured": gemini_configured,
    }


@app.post("/api/generate")
def create_design(req: DesignRequest) -> dict:
    design = generate_design(req)
    return design.model_dump()


@app.get("/api/projects")
def get_projects() -> list:
    return database.list_projects()


@app.get("/api/projects/{project_id}")
def get_project(project_id: str) -> dict:
    proj = database.get_project(project_id)
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    return proj


@app.post("/api/projects")
def save_project(req: SaveProjectRequest) -> dict:
    design = req.design_data
    plot = design.get("plot_dimensions", {})
    saved = database.save_project(
        project_name=design.get("project_name", "Untitled Residence"),
        style=design.get("style", "Modern"),
        plot_area=float(plot.get("area_sqft", 0)),
        plot_width=float(plot.get("width", 0)),
        plot_length=float(plot.get("length", 0)),
        unit=str(plot.get("unit", "Square Feet")),
        floors=len(design.get("floors", [])) or 1,
        input_data=req.input_data,
        design_data=design,
    )
    return saved


from pathlib import Path
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles


@app.delete("/api/projects/{project_id}")
def remove_project(project_id: str) -> dict:
    deleted = database.delete_project(project_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"deleted": True, "id": project_id}


STATIC_DIR = Path(__file__).parent / "static"
if STATIC_DIR.exists():
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        candidate = STATIC_DIR / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(STATIC_DIR / "index.html")

