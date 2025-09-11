// API service functions for buildings
import { Building, Client, CustomField, BuildingFormData, ApiResponse } from '../types';

const API_BASE_URL = '/api';

interface BuildingsResponse {
  status: string;
  buildings: Building[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_count: number;
    per_page: number;
  };
}

class BuildingsAPI {
  // Fetch all buildings with pagination
  static async getBuildings(page: number = 1, perPage: number = 10): Promise<BuildingsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/buildings?page=${page}&per_page=${perPage}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching buildings:', error);
      throw error;
    }
  }

  // Fetch a single building by ID
  static async getBuilding(id: number): Promise<ApiResponse<Building>> {
    try {
      const response = await fetch(`${API_BASE_URL}/buildings/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching building:', error);
      throw error;
    }
  }

  // Create a new building
  static async createBuilding(buildingData: BuildingFormData): Promise<ApiResponse<Building>> {
    try {
      const response = await fetch(`${API_BASE_URL}/buildings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ building: buildingData }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating building:', error);
      throw error;
    }
  }

  // Update an existing building
  static async updateBuilding(id: number, buildingData: BuildingFormData): Promise<ApiResponse<Building>> {
    try {
      const response = await fetch(`${API_BASE_URL}/buildings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ building: buildingData }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating building:', error);
      throw error;
    }
  }

  // Delete a building
  static async deleteBuilding(id: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/buildings/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting building:', error);
      throw error;
    }
  }

  // Fetch clients for the form dropdown
  static async getClients(): Promise<Client[]> {
    try {
      // For now, we'll use a hardcoded list since we don't have a clients endpoint
      // In a real app, this would be an API call
      return [
        { id: 1, name: 'rock_walls_only', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
        { id: 2, name: 'brick_walls_only', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
        { id: 3, name: 'luxury_homes', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
        { id: 4, name: 'commercial_properties', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
        { id: 5, name: 'historic_buildings', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' }
      ];
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw error;
    }
  }

  // Fetch custom field configurations for a specific client
  static async getClientCustomFields(clientId: number | string): Promise<CustomField[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/clients/${clientId}/custom_fields`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.custom_fields;
    } catch (error) {
      console.error('Error fetching client custom fields:', error);
      throw error;
    }
  }
}

export default BuildingsAPI;
