// Type definitions for the Building Management System

export interface Building {
  id: string;
  client_id: number;
  client_name: string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  created_at: string;
  updated_at: string;
  custom_field_values: Record<string, any>;
  // Allow for additional custom fields
  [key: string]: any;
}

export interface Client {
  id: number;
  name: string;
}

export type CustomFieldType = 'number' | 'freeform' | 'enum';

export interface CustomField {
  name: string;
  type: CustomFieldType;
  label: string;
  options?: string[];
}

export interface FormData {
  client_id: number | string;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  custom_field_values: Record<string, any>;
}

export interface Pagination {
  current_page: number;
  total_pages: number;
  total_count: number;
  per_page: number;
}

export type ApiStatus = 'success' | 'error';

export interface ApiResponse<T> {
  status: ApiStatus;
  message?: string;
  errors?: string[];
  data?: T;
}

export interface BuildingsResponse {
  status: ApiStatus;
  buildings: Building[];
  pagination: Pagination;
}

export interface CustomFieldsResponse {
  status: ApiStatus;
  custom_fields: CustomField[];
}

// Component Props
export interface BuildingCardProps {
  building: Building;
  onEdit: (building: Building) => void;
  onDelete: (buildingId: string) => void;
}

export interface BuildingFormProps {
  building?: Building | null;
  onSave: () => void;
  onCancel: () => void;
  clients: Client[];
}

export interface BuildingsListProps {
  // This component doesn't take props, but we can define it for consistency
}

// API Error types
export interface ApiError extends Error {
  status?: number;
  response?: Response;
}

// Form validation types
export interface FormErrors {
  [key: string]: string;
}

// Event handler types
export type FormSubmitHandler = (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
export type InputChangeHandler = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
export type ButtonClickHandler = (e: React.MouseEvent<HTMLButtonElement>) => void;
