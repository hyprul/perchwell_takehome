import React, { useState, useEffect } from 'react';
import BuildingsAPI from '../services/buildingsAPI';

const BuildingForm = ({ building, onSave, onCancel, clients }) => {
  const [formData, setFormData] = useState({
    client_id: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    custom_field_values: {}
  });
  const [customFields, setCustomFields] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Custom field configurations for each client
  const customFieldConfigs = {
    1: [ // rock_walls_only
      { name: 'rock_wall_size', type: 'number', label: 'Rock Wall Size' },
      { name: 'rock_wall_length', type: 'number', label: 'Rock Wall Length' },
      { name: 'rock_type', type: 'enum', label: 'Rock Type', options: ['Granite', 'Limestone', 'Sandstone', 'Marble'] }
    ],
    2: [ // brick_walls_only
      { name: 'brick_color', type: 'freeform', label: 'Brick Color' },
      { name: 'brick_count', type: 'number', label: 'Brick Count' },
      { name: 'brick_pattern', type: 'enum', label: 'Brick Pattern', options: ['Running Bond', 'Flemish Bond', 'English Bond', 'Stack Bond'] }
    ],
    3: [ // luxury_homes
      { name: 'pool_size', type: 'number', label: 'Pool Size' },
      { name: 'interior_design_style', type: 'enum', label: 'Interior Design Style', options: ['Modern', 'Traditional', 'Contemporary', 'Mediterranean'] },
      { name: 'amenities', type: 'freeform', label: 'Amenities' }
    ],
    4: [ // commercial_properties
      { name: 'floor_count', type: 'number', label: 'Floor Count' },
      { name: 'parking_spaces', type: 'number', label: 'Parking Spaces' },
      { name: 'property_type', type: 'enum', label: 'Property Type', options: ['Office', 'Retail', 'Warehouse', 'Mixed-Use'] }
    ],
    5: [ // historic_buildings
      { name: 'year_built', type: 'number', label: 'Year Built' },
      { name: 'architectural_style', type: 'enum', label: 'Architectural Style', options: ['Victorian', 'Colonial', 'Art Deco', 'Gothic Revival'] },
      { name: 'historical_significance', type: 'freeform', label: 'Historical Significance' }
    ]
  };

  useEffect(() => {
    if (building) {
      // Editing existing building
      setFormData({
        client_id: building.client_id || '',
        address: building.address || '',
        city: building.city || '',
        state: building.state || '',
        zip_code: building.zip_code || '',
        custom_field_values: { ...building.custom_field_values }
      });
      
      // Load custom fields for the client
      if (building.client_id) {
        setCustomFields(customFieldConfigs[building.client_id] || []);
      }
    }
  }, [building]);

  useEffect(() => {
    if (formData.client_id) {
      setCustomFields(customFieldConfigs[formData.client_id] || []);
      // Only reset custom field values when creating a new building (not editing)
      if (!building) {
        setFormData(prev => ({
          ...prev,
          custom_field_values: {}
        }));
      }
    }
  }, [formData.client_id, building]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCustomFieldChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      custom_field_values: {
        ...prev.custom_field_values,
        [fieldName]: value
      }
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.client_id) newErrors.client_id = 'Client is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    
    // Validate custom fields
    customFields.forEach(field => {
      const value = formData.custom_field_values[field.name];
      if (field.type === 'number' && value && isNaN(parseFloat(value))) {
        newErrors[field.name] = 'Must be a valid number';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    try {
      if (building) {
        // Update existing building
        await BuildingsAPI.updateBuilding(building.id, formData);
      } else {
        // Create new building
        await BuildingsAPI.createBuilding(formData);
      }
      onSave();
    } catch (error) {
      console.error('Error saving building:', error);
      setErrors({ submit: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const renderCustomField = (field) => {
    const value = formData.custom_field_values[field.name] || '';
    
    switch (field.type) {
      case 'number':
        return (
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        );
      
      case 'enum':
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            <option value="">Select {field.label}</option>
            {field.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'freeform':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '20px',
      backgroundColor: '#f9f9f9',
      margin: '20px 0'
    }}>
      <h2 style={{ marginTop: 0, color: '#333' }}>
        {building ? 'Edit Building' : 'Create New Building'}
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
            Client *
          </label>
          <select
            name="client_id"
            value={formData.client_id}
            onChange={handleInputChange}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            <option value="">Select a client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          {errors.client_id && <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.client_id}</div>}
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
            Address *
          </label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          />
          {errors.address && <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors.address}</div>}
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>Zip Code</label>
            <input
              type="text"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>
        </div>

        {customFields.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ marginBottom: '12px', color: '#333' }}>Custom Fields</h3>
            {customFields.map(field => (
              <div key={field.name} style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: 'bold' }}>
                  {field.label}
                </label>
                {renderCustomField(field)}
                {errors[field.name] && <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>{errors[field.name]}</div>}
              </div>
            ))}
          </div>
        )}

        {errors.submit && (
          <div style={{ color: 'red', marginBottom: '16px', padding: '8px', backgroundColor: '#ffe6e6', borderRadius: '4px' }}>
            {errors.submit}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '4px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.6 : 1
            }}
          >
            {isLoading ? 'Saving...' : (building ? 'Update Building' : 'Create Building')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BuildingForm;
