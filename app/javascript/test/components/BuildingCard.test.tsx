import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BuildingCard from '../../components/BuildingCard';

describe('BuildingCard', () => {
  const mockBuilding = {
    id: 1,
    client_id: 1,
    client_name: 'test_client',
    address: '123 Test St',
    city: 'Test City',
    state: 'TS',
    zip_code: '12345',
    custom_field_values: {"custom_field_1": "value1", "custom_field_2": "value2"},
    created_at: '2025-01-01T00:00:00.000Z',
    updated_at: '2025-01-01T00:00:00.000Z',
    custom_field_1: 'value1',
    custom_field_2: 'value2'
  };

  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders building information correctly', () => {
    render(
      <BuildingCard 
        building={mockBuilding} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
      />
    );

    expect(screen.getByText('123 Test St')).toBeInTheDocument();
    expect(screen.getByText('test_client')).toBeInTheDocument();
    expect(screen.getByText(/Test City/)).toBeInTheDocument();
    expect(screen.getByText(/TS/)).toBeInTheDocument();
    expect(screen.getByText(/12345/)).toBeInTheDocument();
    expect(screen.getByText('value1')).toBeInTheDocument();
    expect(screen.getByText('value2')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    render(
      <BuildingCard 
        building={mockBuilding} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
      />
    );

    fireEvent.click(screen.getByText('✏️ Edit'));
    expect(mockOnEdit).toHaveBeenCalledWith(mockBuilding);
  });

  it('calls onDelete when delete button is clicked and confirmed', () => {
    render(
      <BuildingCard 
        building={mockBuilding} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
      />
    );

    fireEvent.click(screen.getByText('🗑️ Delete'));
    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it('does not call onDelete when delete is cancelled', () => {
    global.confirm = jest.fn(() => false);
    
    render(
      <BuildingCard 
        building={mockBuilding} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
      />
    );

    fireEvent.click(screen.getByText('🗑️ Delete'));
    expect(mockOnDelete).not.toHaveBeenCalled();
  });

  it('handles buildings without custom fields', () => {
    const buildingWithoutCustomFields = {
      id: 1,
      client_id: 1,
      client_name: 'test_client',
      address: '123 Test St',
      city: 'Test City',
      state: 'TS',
      zip_code: '12345',
      custom_field_values: {},
      created_at: '2025-01-01T00:00:00.000Z',
      updated_at: '2025-01-01T00:00:00.000Z'
    };

    render(
      <BuildingCard 
        building={buildingWithoutCustomFields} 
        onEdit={mockOnEdit} 
        onDelete={mockOnDelete} 
      />
    );

    expect(screen.getByText('123 Test St')).toBeInTheDocument();
    expect(screen.getByText('test_client')).toBeInTheDocument();
    expect(screen.queryByText('Custom Fields:')).not.toBeInTheDocument();
  });
});
