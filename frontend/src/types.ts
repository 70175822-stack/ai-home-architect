export type PageId = 'dashboard' | 'create' | 'results' | 'projects' | 'gallery' | 'about';

export type MeasurementUnit = 'Square Feet' | 'Marla' | 'Kanal' | 'Square Yards';

export interface DesignRequest {
  plot_area: number;
  plot_width: number;
  plot_length: number;
  unit: MeasurementUnit;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  kitchens: number;
  living_rooms: number;
  drawing_room: boolean;
  car_parking: boolean;
  balcony: boolean;
  garden: boolean;
  style: string;
}

export interface Opening {
  wall: 'top' | 'bottom' | 'left' | 'right';
  offset: number;
  width: number;
}

export interface Room {
  name: string;
  type: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  length: number;
  area: number;
  doors: Opening[];
  windows: Opening[];
}

export interface FloorPlan {
  floor_number: number;
  label: string;
  rooms: Room[];
  built_area: number;
}

export interface PlotDimensions {
  width: number;
  length: number;
  area_sqft: number;
  display_area: number;
  unit: string;
}

export interface AreaUtilization {
  total_plot_area: number;
  total_built_area: number;
  open_area: number;
  utilization_percentage: number;
}

export interface DesignResponse {
  project_name: string;
  plot_dimensions: PlotDimensions;
  floors: FloorPlan[];
  architectural_explanation: string;
  design_recommendations: string[];
  area_utilization: AreaUtilization;
  style: string;
  generation_source: string;
}

export interface SavedProject {
  id: string;
  project_name: string;
  style: string;
  plot_area: number;
  plot_width: number;
  plot_length: number;
  unit: string;
  floors: number;
  input_data: DesignRequest;
  design_data: DesignResponse;
  created_at: string;
}
