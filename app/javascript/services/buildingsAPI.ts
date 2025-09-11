// API service functions for buildings
import { BuildingsResponse, Building, CustomFieldsResponse, CustomField, Client } from '../types';

const API_BASE_URL = '/api';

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
  static async getBuilding(id: string): Promise<{ status: string; building: Building }> {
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
  static async createBuilding(buildingData: Partial<Building>): Promise<{ status: string; message: string; building: Building }> {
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
  static async updateBuilding(id: string, buildingData: Partial<Building>): Promise<{ status: string; message: string; building: Building }> {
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
  static async deleteBuilding(id: string): Promise<{ status: string; message: string }> {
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
        { id: 1, name: 'rock_walls_only' },
        { id: 2, name: 'brick_walls_only' },
        { id: 3, name: 'luxury_homes' },
        { id: 4, name: 'commercial_properties' },
        { id: 5, name: 'historic_buildings' }
      ];
    } catch (error) {
      console.error('Error fetching clients:', error);
      throw error;
    }
  }

  // Fetch custom field configurations for a specific client
  static async getClientCustomFields(clientId: number): Promise<CustomField[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/clients/${clientId}/custom_fields`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: CustomFieldsResponse = await response.json();
      return data.custom_fields;
    } catch (error) {
      console.error('Error fetching client custom fields:', error);
      throw error;
    }
  }
}

export default BuildingsAPI;
