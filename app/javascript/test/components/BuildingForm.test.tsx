import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BuildingForm from '../../components/BuildingForm';

// Mock the API service
jest.mock('../../services/buildingsAPI', () => ({
  createBuilding: jest.fn(),
  updateBuilding: jest.fn(),
  getClientCustomFields: jest.fn(),
}));

import BuildingsAPI from '../../services/buildingsAPI';

// Type the mocked functions
const mockBuildingsAPI = BuildingsAPI as jest.Mocked<typeof BuildingsAPI>;

describe('BuildingForm', () => {
  const mockClients = [
    { id: 1, name: 'rock_walls_only', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
    { id: 2, name: 'brick_walls_only', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' },
    { id: 3, name: 'luxury_homes', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' }
  ];

  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockBuildingsAPI.createBuilding.mockResolvedValue({ data: {} as any, status: 200 });
    mockBuildingsAPI.updateBuilding.mockResolvedValue({ data: {} as any, status: 200 });
    mockBuildingsAPI.getClientCustomFields.mockResolvedValue([
      { 
        id: 1, 
        client_id: 1, 
        name: 'rock_wall_size', 
        field_type: 'number',
        label: 'Rock Wall Size', 
        type: 'number',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z'
      },
      { 
        id: 2, 
        client_id: 1, 
        name: 'rock_wall_length', 
        field_type: 'number',
        label: 'Rock Wall Length', 
        type: 'number',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z'
      },
      { 
        id: 3, 
        client_id: 1, 
        name: 'rock_type', 
        field_type: 'enum',
        label: 'Rock Type', 
        type: 'enum', 
        options: ['Limestone', 'Granite', 'Marble'],
        enum_values: 'Limestone,Granite,Marble',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z'
      }
    ]);
  });

  describe('Create Mode', () => {
    it('renders create form correctly', () => {
      render(
        <BuildingForm 
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('➕ Create New Building')).toBeInTheDocument();
      expect(screen.getByText('✨ Create Building')).toBeInTheDocument();
    });

    it('shows custom fields when client is selected', async () => {
      const user = userEvent.setup();
      
      render(
        <BuildingForm 
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Select rock_walls_only client
      await user.selectOptions(screen.getByDisplayValue('Select a client'), '1');
      
      await waitFor(() => {
        expect(screen.getByText('Rock Wall Size')).toBeInTheDocument();
        expect(screen.getByText('Rock Wall Length')).toBeInTheDocument();
        expect(screen.getByText('Rock Type')).toBeInTheDocument();
      });
    });

    it('validates required fields', async () => {
      const user = userEvent.setup();
      
      render(
        <BuildingForm 
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Try to submit without filling required fields
      await user.click(screen.getByText('✨ Create Building'));

      expect(screen.getByText('Client is required')).toBeInTheDocument();
      expect(screen.getByText('Address is required')).toBeInTheDocument();
    });

    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      
      render(
        <BuildingForm 
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Fill out the form
      await user.selectOptions(screen.getByDisplayValue('Select a client'), '1');
      await user.type(screen.getAllByRole('textbox')[0], '123 Test St');
      await user.type(screen.getAllByRole('textbox')[1], 'Test City');
      await user.type(screen.getAllByRole('textbox')[2], 'TS');
      await user.type(screen.getAllByRole('textbox')[3], '12345');

      // Wait for custom fields to appear and fill them
      await waitFor(() => {
        expect(screen.getByText('Rock Wall Size')).toBeInTheDocument();
      });

      await user.type(screen.getAllByRole('spinbutton')[0], '10');
      await user.type(screen.getAllByRole('spinbutton')[1], '20');
      await user.selectOptions(screen.getByDisplayValue('Select Rock Type'), 'Granite');

      // Submit the form
      await user.click(screen.getByText('✨ Create Building'));

      await waitFor(() => {
        expect(BuildingsAPI.createBuilding).toHaveBeenCalledWith({
          client_id: '1',
          address: '123 Test St',
          city: 'Test City',
          state: 'TS',
          zip_code: '12345',
          custom_field_values: {
            'rock_wall_size': '10',
            'rock_wall_length': '20',
            'rock_type': 'Granite'
          }
        });
        expect(mockOnSave).toHaveBeenCalled();
      });
    });

    it('handles API errors', async () => {
      const user = userEvent.setup();
      mockBuildingsAPI.createBuilding.mockRejectedValue(new Error('API Error'));
      
      render(
        <BuildingForm 
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Fill out minimal required fields
      await user.selectOptions(screen.getByDisplayValue('Select a client'), '1');
      await user.type(screen.getAllByRole('textbox')[0], '123 Test St');

      // Submit the form
      await user.click(screen.getByText('✨ Create Building'));

      await waitFor(() => {
        expect(screen.getByText('⚠️ API Error')).toBeInTheDocument();
      });
    });
  });

  describe('Edit Mode', () => {
    const mockBuilding = {
      id: 1,
      client_id: 1,
      client_name: 'rock_walls_only',
      address: '123 Existing St',
      city: 'Existing City',
      state: 'ES',
      zip_code: '54321',
      custom_field_values: {"rock_wall_size": "15", "rock_wall_length": "25", "rock_type": "Limestone"},
      created_at: '2025-01-01T00:00:00.000Z',
      updated_at: '2025-01-01T00:00:00.000Z'
    };

    it('renders edit form with existing data', () => {
      render(
        <BuildingForm 
          building={mockBuilding}
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText('✏️ Edit Building')).toBeInTheDocument();
      expect(screen.getByDisplayValue('123 Existing St')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Existing City')).toBeInTheDocument();
      expect(screen.getByDisplayValue('ES')).toBeInTheDocument();
      expect(screen.getByDisplayValue('54321')).toBeInTheDocument();
    });

    it('prepopulates custom fields with existing values', async () => {
      render(
        <BuildingForm 
          building={mockBuilding}
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Wait for custom fields to load and check that they are prepopulated
      await waitFor(() => {
        expect(screen.getByDisplayValue('15')).toBeInTheDocument(); // rock_wall_size
        expect(screen.getByDisplayValue('25')).toBeInTheDocument(); // rock_wall_length
        expect(screen.getByDisplayValue('Limestone')).toBeInTheDocument(); // rock_type
      });
    });

    it('updates building when form is submitted', async () => {
      const user = userEvent.setup();
      
      render(
        <BuildingForm 
          building={mockBuilding}
          clients={mockClients}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      // Update the address
      await user.clear(screen.getByDisplayValue('123 Existing St'));
      await user.type(screen.getAllByRole('textbox')[0], '456 Updated St');

      // Submit the form
      await user.click(screen.getByText('💾 Update Building'));

      await waitFor(() => {
        expect(mockBuildingsAPI.updateBuilding).toHaveBeenCalledWith(1, expect.objectContaining({
          address: '456 Updated St'
        }));
        expect(mockOnSave).toHaveBeenCalled();
      });
    });
  });

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <BuildingForm 
        clients={mockClients}
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    await user.click(screen.getByText('❌ Cancel'));
    expect(mockOnCancel).toHaveBeenCalled();
  });
});
