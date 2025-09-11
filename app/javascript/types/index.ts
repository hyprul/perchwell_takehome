// Type definitions for the Building Management System

export interface Client {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface CustomField {
  id: number;
  client_id: number;
  name: string;
  field_type: 'number' | 'freeform' | 'enum';
  enum_values?: string;
  created_at: string;
  updated_at: string;
  // Additional properties used in forms
  label?: string;
  options?: string[];
  type?: 'number' | 'freeform' | 'enum';
}

export interface Building {
  id: number;
  client_id: number;
  client_name: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  custom_field_values: Record<string, any>; // Parsed JSON object from API
  created_at: string;
  updated_at: string;
  // Dynamic custom fields will be added as properties
  [key: string]: any;
}

export interface BuildingFormData {
  client_id: number | string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  custom_field_values: Record<string, any>;
}

export interface CustomFieldConfig {
  type: 'number' | 'freeform' | 'enum';
  enum_values?: string[];
}

export interface ClientWithCustomFields extends Client {
  custom_fields: CustomField[];
  custom_field_config: Record<string, CustomFieldConfig>;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface ApiError {
  error: string;
  details?: string;
  status: number;
}

// Component Props types
export interface BuildingCardProps {
  building: Building;
  onEdit: (building: Building) => void;
  onDelete: (buildingId: number) => void;
}

export interface BuildingFormProps {
  building?: Building | null;
  clients: Client[];
  onSave: () => void;
  onCancel: () => void;
}

export interface BuildingsListProps {
  // This component doesn't take props currently, but we define it for consistency
}
