import json
import os
import re
from typing import Any, Dict, List, Optional, Tuple

from models import (
    AreaUtilization,
    DesignRequest,
    DesignResponse,
    FloorPlan,
    Opening,
    PlotDimensions,
    Room,
)

UNIT_TO_SQFT = {
    "Square Feet": 1.0,
    "Marla": 272.25,
    "Kanal": 5445.0,
    "Square Yards": 9.0,
}

STYLE_NOTES = {
    "Modern": (
        "clean rectilinear volumes, open-plan living-dining flow, floor-to-ceiling glazing, "
        "and efficient circulation minimizing dead corridor space"
    ),
    "Luxury": (
        "generous room proportions, formal reception zoning, en-suite bedroom privacy, "
        "and seamless indoor-outdoor entertainment transitions"
    ),
    "Minimalist": (
        "uncluttered spatial hierarchy, multi-functional central living core, crisp sightlines, "
        "and maximized natural daylighting with minimal partitions"
    ),
    "Traditional Pakistani": (
        "clear separation between the formal guest Drawing Room and private family TV Lounge, "
        "dedicated Car Porch at the street frontage, and cross-ventilated rear bedrooms"
    ),
    "Modern Pakistani": (
        "a contemporary Pakistani residential layout balancing a street-facing Drawing Room and Car Porch "
        "with an open family TV Lounge, practical kitchen placement, and private en-suite bedrooms"
    ),
    "Contemporary": (
        "asymmetrical spatial balance, flexible living zones, integrated balcony/terrace connections, "
        "and passive solar orientation"
    ),
}


def _round1(val: float) -> float:
    return round(float(val), 1)


def _add_schematic_openings(room: Room, plot_w: float, plot_l: float) -> Room:
    """Attach schematic doors and windows based on room type and exterior wall contact."""
    doors: List[Opening] = []
    windows: List[Opening] = []

    touches_top = room.y <= 0.25
    touches_bottom = (room.y + room.length) >= (plot_l - 0.25)
    touches_left = room.x <= 0.25
    touches_right = (room.x + room.width) >= (plot_w - 0.25)

    # Windows for habitable rooms on exterior walls
    if room.type in {"bedroom", "living", "drawing", "kitchen"}:
        win_w = min(4.0, max(2.0, room.width * 0.35))
        if touches_top:
            windows.append(Opening(wall="top", offset=0.5, width=_round1(win_w)))
        elif touches_bottom:
            windows.append(Opening(wall="bottom", offset=0.5, width=_round1(win_w)))
        elif touches_left:
            windows.append(Opening(wall="left", offset=0.5, width=_round1(min(4.0, room.length * 0.35))))
        elif touches_right:
            windows.append(Opening(wall="right", offset=0.5, width=_round1(min(4.0, room.length * 0.35))))
    elif room.type == "bathroom":
        vent_w = min(2.0, max(1.2, room.width * 0.3))
        if touches_top:
            windows.append(Opening(wall="top", offset=0.5, width=_round1(vent_w)))
        elif touches_left:
            windows.append(Opening(wall="left", offset=0.5, width=_round1(vent_w)))
        elif touches_right:
            windows.append(Opening(wall="right", offset=0.5, width=_round1(vent_w)))

    # Doors: place on an interior-facing wall (or front wall for entrance/parking)
    if room.type == "parking":
        doors.append(Opening(wall="bottom", offset=0.5, width=_round1(min(9.0, room.width * 0.75))))
    elif room.type not in {"garden", "balcony"}:
        door_w = 2.5 if room.type == "bathroom" else 3.0
        if not touches_bottom:
            doors.append(Opening(wall="bottom", offset=0.25, width=door_w))
        elif not touches_top:
            doors.append(Opening(wall="top", offset=0.25, width=door_w))
        elif not touches_left:
            doors.append(Opening(wall="left", offset=0.25, width=door_w))
        else:
            doors.append(Opening(wall="right", offset=0.25, width=door_w))

    room.doors = doors
    room.windows = windows
    return room


def _rooms_overlap(a: Room, b: Room, tol: float = 0.15) -> bool:
    if a.x + a.width <= b.x + tol or b.x + b.width <= a.x + tol:
        return False
    if a.y + a.length <= b.y + tol or b.y + b.length <= a.y + tol:
        return False
    return True


def _validate_design(design: DesignResponse, req: DesignRequest) -> bool:
    w = req.plot_width
    l = req.plot_length
    if not design.floors:
        return False
    for fl in design.floors:
        if not fl.rooms:
            return False
        for i, r in enumerate(fl.rooms):
            if r.x < -0.1 or r.y < -0.1 or r.width < 2.5 or r.length < 2.5:
                return False
            if r.x + r.width > w + 0.15 or r.y + r.length > l + 0.15:
                return False
            for j in range(i + 1, len(fl.rooms)):
                if _rooms_overlap(r, fl.rooms[j]):
                    return False
    return True


def _split_band_horizontally(
    items: List[Tuple[str, str, float]],
    x_start: float,
    y_start: float,
    total_w: float,
    band_h: float,
    floor_num: int,
    plot_w: float,
    plot_l: float,
) -> List[Room]:
    """Place a list of (name, type, weight) items side-by-side inside [x_start, x_start+total_w] x [y_start, y_start+band_h]."""
    if not items or band_h <= 0 or total_w <= 0:
        return []
    total_weight = sum(max(0.1, it[2]) for it in items)
    rooms: List[Room] = []
    cur_x = x_start
    for idx, (name, rtype, weight) in enumerate(items):
        if idx == len(items) - 1:
            rw = (x_start + total_w) - cur_x
        else:
            rw = total_w * (max(0.1, weight) / total_weight)
        room = Room(
            name=name,
            type=rtype,
            floor=floor_num,
            x=_round1(cur_x),
            y=_round1(y_start),
            width=_round1(rw),
            length=_round1(band_h),
            area=_round1(rw * band_h),
        )
        rooms.append(_add_schematic_openings(room, plot_w, plot_l))
        cur_x += rw
    return rooms


def _build_bedroom_bath_band(
    bed_count: int,
    bath_count: int,
    bed_start_idx: int,
    bath_start_idx: int,
    y_start: float,
    band_h: float,
    plot_w: float,
    plot_l: float,
    floor_num: int,
) -> List[Room]:
    """Create a clean horizontal band of bedrooms with attached/adjacent bathrooms."""
    rooms: List[Room] = []
    if bed_count <= 0 and bath_count <= 0:
        return rooms

    if bed_count == 0:
        items = [(f"Bathroom {bath_start_idx + i}", "bathroom", 1.0) for i in range(bath_count)]
        return _split_band_horizontally(items, 0.0, y_start, plot_w, band_h, floor_num, plot_w, plot_l)

    # Distribute bathrooms among bedrooms (or place a shared bath column)
    col_w = plot_w / bed_count
    remaining_baths = bath_count
    bath_idx = bath_start_idx

    for b in range(bed_count):
        cx = b * col_w
        cw = (plot_w - cx) if b == bed_count - 1 else col_w
        bed_label = "Master Bedroom" if (floor_num == 1 and b == 0 and bed_start_idx == 1) else f"Bedroom {bed_start_idx + b}"

        if remaining_baths > 0:
            if band_h >= 13.0:
                # Put attached bath at the bottom of the bedroom cell
                bath_h = min(max(4.5, band_h * 0.32), band_h - 8.0)
                bed_h = band_h - bath_h
                bed_room = Room(
                    name=bed_label,
                    type="bedroom",
                    floor=floor_num,
                    x=_round1(cx),
                    y=_round1(y_start),
                    width=_round1(cw),
                    length=_round1(bed_h),
                    area=_round1(cw * bed_h),
                )
                rooms.append(_add_schematic_openings(bed_room, plot_w, plot_l))

                bath_room = Room(
                    name=f"Bath {bath_idx}",
                    type="bathroom",
                    floor=floor_num,
                    x=_round1(cx),
                    y=_round1(y_start + bed_h),
                    width=_round1(cw),
                    length=_round1(bath_h),
                    area=_round1(cw * bath_h),
                )
                rooms.append(_add_schematic_openings(bath_room, plot_w, plot_l))
            else:
                # Put attached bath beside the bedroom so bedroom keeps full depth
                bath_w = min(max(4.0, cw * 0.32), cw - 6.0) if cw >= 10.0 else cw * 0.34
                bed_w = cw - bath_w
                bed_room = Room(
                    name=bed_label,
                    type="bedroom",
                    floor=floor_num,
                    x=_round1(cx),
                    y=_round1(y_start),
                    width=_round1(bed_w),
                    length=_round1(band_h),
                    area=_round1(bed_w * band_h),
                )
                rooms.append(_add_schematic_openings(bed_room, plot_w, plot_l))

                bath_room = Room(
                    name=f"Bath {bath_idx}",
                    type="bathroom",
                    floor=floor_num,
                    x=_round1(cx + bed_w),
                    y=_round1(y_start),
                    width=_round1(bath_w),
                    length=_round1(band_h),
                    area=_round1(bath_w * band_h),
                )
                rooms.append(_add_schematic_openings(bath_room, plot_w, plot_l))
            bath_idx += 1
            remaining_baths -= 1
        else:
            bed_room = Room(
                name=bed_label,
                type="bedroom",
                floor=floor_num,
                x=_round1(cx),
                y=_round1(y_start),
                width=_round1(cw),
                length=_round1(band_h),
                area=_round1(cw * band_h),
            )
            rooms.append(_add_schematic_openings(bed_room, plot_w, plot_l))

    return rooms


def generate_local_layout(req: DesignRequest) -> DesignResponse:
    """Deterministic, style-aware architectural partitioning engine."""
    w = float(req.plot_width)
    l = float(req.plot_length)
    sqft_factor = UNIT_TO_SQFT.get(req.unit, 1.0)
    plot_sqft = _round1(w * l)

    # Distribute bedrooms, bathrooms, kitchens, living rooms across floors
    floors_out: List[FloorPlan] = []
    num_floors = req.floors

    # Allocate bedrooms across floors (preferring 1-2 on ground if multi-floor, rest upstairs)
    beds_per_floor = [0] * num_floors
    baths_per_floor = [0] * num_floors
    for i in range(req.bedrooms):
        if num_floors == 1:
            beds_per_floor[0] += 1
        elif num_floors == 2:
            # Ground gets 1-2, First gets rest
            idx = 0 if (i == 0 or (req.bedrooms >= 4 and i == 1)) else 1
            beds_per_floor[idx] += 1
        else:
            idx = 0 if i == 0 else (1 if i <= (req.bedrooms // 2) else 2)
            beds_per_floor[idx] += 1

    for i in range(req.bathrooms):
        # Match bedrooms first, then round-robin
        placed = False
        for f in range(num_floors):
            if baths_per_floor[f] < beds_per_floor[f]:
                baths_per_floor[f] += 1
                placed = True
                break
        if not placed:
            baths_per_floor[i % num_floors] += 1

    bed_counter = 1
    bath_counter = 1
    kitchen_counter = 1
    living_counter = 1

    floor_labels = {1: "Ground Floor", 2: "First Floor", 3: "Second Floor"}

    for f_idx in range(num_floors):
        floor_num = f_idx + 1
        f_beds = beds_per_floor[f_idx]
        f_baths = baths_per_floor[f_idx]
        f_kitchens = 1 if (f_idx == 0 or (req.kitchens == 2 and f_idx == 1)) else 0
        f_living = 1 if (f_idx == 0 or (req.living_rooms == 2 and f_idx == 1)) else 0

        rooms: List[Room] = []

        # Determine horizontal bands from Rear (y=0) to Front (y=L)
        # Band 1 (Rear): Bedrooms + attached baths (split into 2 rows if f_beds >= 3)
        # Band 2 (Middle): Living / TV Lounge + Kitchen + Staircase + extra bath
        # Band 3 (Front): Drawing Room, Car Parking, Garden (Ground) or Balcony/Terrace (Upper / 1-floor)
        has_front_band = (
            (floor_num == 1 and (req.drawing_room or req.car_parking or req.garden or req.balcony))
            or (floor_num > 1 and req.balcony)
        )

        front_h = 0.0
        if has_front_band:
            if floor_num == 1:
                front_h = _round1(max(10.0, min(16.0, l * 0.28)))
            else:
                front_h = _round1(max(5.0, min(8.0, l * 0.16)))

        remaining_l = l - front_h

        # Split remaining_l between Rear (bedrooms) and Middle (living/kitchen)
        has_mid = (f_living > 0 or f_kitchens > 0 or num_floors > 1 or (f_baths > f_beds))
        if f_beds > 0 and has_mid:
            rear_ratio = 0.56 if f_beds >= 3 else 0.45
            rear_h = _round1(remaining_l * rear_ratio)
            mid_h = _round1(remaining_l - rear_h)
        elif f_beds > 0:
            rear_h = _round1(remaining_l)
            mid_h = 0.0
        else:
            rear_h = 0.0
            mid_h = _round1(remaining_l)

        cur_y = 0.0

        # 1. Rear Band(s): Bedrooms + attached Baths
        if f_beds > 0 and rear_h > 0:
            extra_baths = max(0, f_baths - f_beds)
            attached_baths = f_baths - extra_baths

            if f_beds >= 3 and rear_h >= 18.0:
                # Two bedroom rows for spacious proportions
                row1_beds = (f_beds + 1) // 2
                row2_beds = f_beds - row1_beds
                row1_baths = min(row1_beds, attached_baths)
                row2_baths = attached_baths - row1_baths
                row1_h = _round1(rear_h * 0.52)
                row2_h = _round1(rear_h - row1_h)

                rooms.extend(
                    _build_bedroom_bath_band(
                        row1_beds, row1_baths, bed_counter, bath_counter, cur_y, row1_h, w, l, floor_num
                    )
                )
                bed_counter += row1_beds
                bath_counter += row1_baths

                rooms.extend(
                    _build_bedroom_bath_band(
                        row2_beds, row2_baths, bed_counter, bath_counter, cur_y + row1_h, row2_h, w, l, floor_num
                    )
                )
                bed_counter += row2_beds
                bath_counter += row2_baths
            else:
                rooms.extend(
                    _build_bedroom_bath_band(
                        f_beds, attached_baths, bed_counter, bath_counter, cur_y, rear_h, w, l, floor_num
                    )
                )
                bed_counter += f_beds
                bath_counter += attached_baths

            cur_y += rear_h

        # 2. Middle Band: Living / TV Lounge, Kitchen, Staircase, Extra Bath
        if mid_h > 0:
            mid_items: List[Tuple[str, str, float]] = []
            if f_living > 0:
                label = "TV Lounge / Living" if "Pakistani" in req.style else "Living Room"
                if living_counter > 1:
                    label = f"{label} {living_counter}"
                mid_items.append((label, "living", 2.2))
                living_counter += 1
            if f_kitchens > 0:
                k_label = "Kitchen" if kitchen_counter == 1 else f"Kitchen {kitchen_counter}"
                mid_items.append((k_label, "kitchen", 1.1))
                kitchen_counter += 1
            if num_floors > 1:
                mid_items.append(("Staircase Lobby", "staircase", 0.7))

            extra_baths = max(0, f_baths - f_beds)
            for _ in range(extra_baths):
                mid_items.append((f"Common Bath {bath_counter}", "bathroom", 0.75))
                bath_counter += 1

            if not mid_items:
                mid_items.append(("Family Lounge", "living", 1.0))

            rooms.extend(_split_band_horizontally(mid_items, 0.0, cur_y, w, mid_h, floor_num, w, l))
            cur_y += mid_h

        # 3. Front Band: Drawing Room, Car Parking, Garden, Balcony
        if has_front_band and front_h > 0:
            front_items: List[Tuple[str, str, float]] = []
            if floor_num == 1:
                if req.car_parking:
                    front_items.append(("Car Porch / Parking", "parking", 1.25))
                if req.drawing_room:
                    front_items.append(("Drawing Room", "drawing", 1.5))
                if req.garden:
                    front_items.append(("Front Lawn / Garden", "garden", 0.9))
                if req.balcony and num_floors == 1:
                    front_items.append(("Front Veranda / Balcony", "balcony", 0.75))
            else:
                if req.balcony:
                    front_items.append(("Front Balcony / Terrace", "balcony", 2.0))

            if front_items:
                rooms.extend(_split_band_horizontally(front_items, 0.0, cur_y, w, front_h, floor_num, w, l))

        built_area = _round1(
            sum(r.area for r in rooms if r.type not in {"garden", "balcony"})
        )
        floors_out.append(
            FloorPlan(
                floor_number=floor_num,
                label=floor_labels.get(floor_num, f"Floor {floor_num}"),
                rooms=rooms,
                built_area=built_area,
            )
        )

    total_built = _round1(sum(fl.built_area for fl in floors_out))
    ground_built = floors_out[0].built_area if floors_out else plot_sqft
    open_area = _round1(max(0.0, plot_sqft - ground_built))
    utilization_pct = _round1(min(100.0, (ground_built / plot_sqft) * 100.0))

    style_desc = STYLE_NOTES.get(req.style, "balanced modern residential proportions and functional zoning")
    project_name = f"{req.style} {int(w)}x{int(l)} Residence"

    explanation = (
        f"This {req.floors}-story {req.style} home is designed on a {int(w)} ft × {int(l)} ft "
        f"({plot_sqft} sq ft) plot. The layout prioritizes {style_desc}. "
        f"Private bedrooms are zoned toward the quieter rear of the floor plan with attached bathrooms, "
        f"while the central living core connects the kitchen and circulation spaces to the street-facing front zone."
    )

    recommendations = [
        f"Maintain a minimum 3 ft side/rear ventilation duct or window shaft for natural cross-ventilation in {req.bedrooms} bedrooms.",
        "Use light-reflective exterior finishes and recessed window shading to reduce afternoon solar heat gain.",
        f"Align wet walls (kitchen and {req.bathrooms} bathrooms) vertically across floors to optimize plumbing runs.",
        "Consider a 4.5-inch interior partition wall and 9-inch exterior load-bearing/insulated wall thickness during detailed CAD drafting.",
    ]
    if req.car_parking:
        recommendations.append("Slope the Car Porch slab 1.5% toward the street gate for rainwater drainage.")

    return DesignResponse(
        project_name=project_name,
        plot_dimensions=PlotDimensions(
            width=w,
            length=l,
            area_sqft=plot_sqft,
            display_area=_round1(plot_sqft / sqft_factor),
            unit=req.unit,
        ),
        floors=floors_out,
        architectural_explanation=explanation,
        design_recommendations=recommendations,
        area_utilization=AreaUtilization(
            total_plot_area=plot_sqft,
            total_built_area=total_built,
            open_area=open_area,
            utilization_percentage=utilization_pct,
        ),
        style=req.style,
        generation_source="local-architect-engine",
    )


def generate_with_gemini(req: DesignRequest) -> Optional[DesignResponse]:
    """Call Gemini API for structured floor plan JSON; return None if unavailable or invalid."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        return None

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        prompt = f"""
You are an expert residential architect. Generate a realistic, non-overlapping 2D floor plan JSON for a house with these exact specifications:
- Plot Width: {req.plot_width} ft (x from 0 to {req.plot_width})
- Plot Length: {req.plot_length} ft (y from 0 to {req.plot_length}; y=0 is rear, y={req.plot_length} is street front)
- Plot Area: {req.plot_width * req.plot_length} sq ft ({req.plot_area} {req.unit})
- Floors: {req.floors}
- Total Bedrooms: {req.bedrooms}
- Total Bathrooms: {req.bathrooms}
- Kitchens: {req.kitchens}
- Living Rooms: {req.living_rooms}
- Drawing Room: {"Yes" if req.drawing_room else "No"}
- Car Parking: {"Yes" if req.car_parking else "No"}
- Balcony: {"Yes" if req.balcony else "No"}
- Garden: {"Yes" if req.garden else "No"}
- Architectural Style: {req.style}

CRITICAL GEOMETRY RULES:
1. Every room MUST satisfy: x >= 0, y >= 0, x + width <= {req.plot_width}, y + length <= {req.plot_length}.
2. Rooms on the same floor MUST NOT overlap.
3. Room widths and lengths must be at least 3.5 ft.
4. Set area = width * length.
5. Room types must be one of: "bedroom", "bathroom", "kitchen", "living", "drawing", "parking", "balcony", "garden", "staircase".

Return ONLY valid JSON matching this structure:
{{
  "project_name": "string",
  "floors": [
    {{
      "floor_number": 1,
      "label": "Ground Floor",
      "rooms": [
        {{"name": "Master Bedroom", "type": "bedroom", "floor": 1, "x": 0, "y": 0, "width": 12, "length": 14, "area": 168}}
      ]
    }}
  ],
  "architectural_explanation": "string",
  "design_recommendations": ["string", "string", "string"]
}}
"""
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        raw_text = response.text or ""
        # Strip markdown fences if present
        raw_text = re.sub(r"^```json\s*|\s*```$", "", raw_text.strip(), flags=re.MULTILINE)
        data = json.loads(raw_text)

        w = float(req.plot_width)
        l = float(req.plot_length)
        sqft_factor = UNIT_TO_SQFT.get(req.unit, 1.0)
        plot_sqft = _round1(w * l)

        parsed_floors: List[FloorPlan] = []
        for fl in data.get("floors", []):
            fnum = int(fl.get("floor_number", 1))
            fl_rooms: List[Room] = []
            for rm in fl.get("rooms", []):
                rw = _round1(rm["width"])
                rl = _round1(rm["length"])
                room_obj = Room(
                    name=str(rm["name"]),
                    type=str(rm.get("type", "living")).lower(),
                    floor=fnum,
                    x=_round1(rm["x"]),
                    y=_round1(rm["y"]),
                    width=rw,
                    length=rl,
                    area=_round1(rw * rl),
                )
                fl_rooms.append(_add_schematic_openings(room_obj, w, l))
            built_area = _round1(sum(r.area for r in fl_rooms if r.type not in {"garden", "balcony"}))
            parsed_floors.append(
                FloorPlan(
                    floor_number=fnum,
                    label=str(fl.get("label", f"Floor {fnum}")),
                    rooms=fl_rooms,
                    built_area=built_area,
                )
            )

        total_built = _round1(sum(fl.built_area for fl in parsed_floors))
        ground_built = parsed_floors[0].built_area if parsed_floors else plot_sqft
        open_area = _round1(max(0.0, plot_sqft - ground_built))
        utilization_pct = _round1(min(100.0, (ground_built / plot_sqft) * 100.0))

        result = DesignResponse(
            project_name=str(data.get("project_name", f"{req.style} Residence")),
            plot_dimensions=PlotDimensions(
                width=w,
                length=l,
                area_sqft=plot_sqft,
                display_area=_round1(plot_sqft / sqft_factor),
                unit=req.unit,
            ),
            floors=parsed_floors,
            architectural_explanation=str(data.get("architectural_explanation", "")),
            design_recommendations=[str(x) for x in data.get("design_recommendations", [])][:5],
            area_utilization=AreaUtilization(
                total_plot_area=plot_sqft,
                total_built_area=total_built,
                open_area=open_area,
                utilization_percentage=utilization_pct,
            ),
            style=req.style,
            generation_source="gemini",
        )

        if _validate_design(result, req):
            return result
        return None
    except Exception:
        return None


def generate_design(req: DesignRequest) -> DesignResponse:
    gemini_result = generate_with_gemini(req)
    if gemini_result is not None:
        return gemini_result
    return generate_local_layout(req)
