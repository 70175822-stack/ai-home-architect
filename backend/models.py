from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, model_validator


class DesignRequest(BaseModel):
    plot_area: float = Field(..., gt=100, le=100000, description="Plot area in selected unit or sq ft")
    plot_width: float = Field(..., ge=10, le=500, description="Plot width in feet")
    plot_length: float = Field(..., ge=15, le=500, description="Plot length in feet")
    unit: Literal["Square Feet", "Marla", "Kanal", "Square Yards"] = "Square Feet"
    floors: int = Field(..., ge=1, le=3)
    bedrooms: int = Field(..., ge=1, le=6)
    bathrooms: int = Field(..., ge=1, le=6)
    kitchens: int = Field(..., ge=1, le=2)
    living_rooms: int = Field(..., ge=1, le=2)
    drawing_room: bool = True
    car_parking: bool = True
    balcony: bool = True
    garden: bool = False
    style: str = Field(..., min_length=2, max_length=60)

    @model_validator(mode="after")
    def validate_dimensions(self) -> "DesignRequest":
        if self.plot_width * self.plot_length < 150:
            raise ValueError("Plot width x length must be at least 150 sq ft.")
        return self


class Opening(BaseModel):
    wall: Literal["top", "bottom", "left", "right"]
    offset: float = Field(..., ge=0.0, le=1.0, description="Normalized position along wall (0-1)")
    width: float = Field(..., gt=0, description="Width of door or window in feet")


class Room(BaseModel):
    name: str
    type: str
    floor: int
    x: float
    y: float
    width: float
    length: float
    area: float
    doors: List[Opening] = []
    windows: List[Opening] = []


class FloorPlan(BaseModel):
    floor_number: int
    label: str
    rooms: List[Room]
    built_area: float


class PlotDimensions(BaseModel):
    width: float
    length: float
    area_sqft: float
    display_area: float
    unit: str


class AreaUtilization(BaseModel):
    total_plot_area: float
    total_built_area: float
    open_area: float
    utilization_percentage: float


class DesignResponse(BaseModel):
    project_name: str
    plot_dimensions: PlotDimensions
    floors: List[FloorPlan]
    architectural_explanation: str
    design_recommendations: List[str]
    area_utilization: AreaUtilization
    style: str
    generation_source: str


class SaveProjectRequest(BaseModel):
    input_data: Dict[str, Any]
    design_data: Dict[str, Any]
