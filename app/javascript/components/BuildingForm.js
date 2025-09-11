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
            className="form-input"
          />
        );
      
      case 'enum':
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            className="form-select"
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
            className="form-input"
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="form-container">
      <h2 className="form-title">
        {building ? '✏️ Edit Building' : '➕ Create New Building'}
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            🏢 Client *
          </label>
          <select
            name="client_id"
            value={formData.client_id}
            onChange={handleInputChange}
            className="form-select"
          >
            <option value="">Select a client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          {errors.client_id && <div className="form-error">{errors.client_id}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">
            📍 Address *
          </label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="form-input"
          />
          {errors.address && <div className="form-error">{errors.address}</div>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">🏙️ City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">🗺️ State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">📮 Zip Code</label>
            <input
              type="text"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleInputChange}
              className="form-input"
            />
          </div>
        </div>

        {customFields.length > 0 && (
          <div className="custom-fields-section">
            <h3 className="custom-fields-title">⚙️ Custom Fields</h3>
            <div className="custom-fields-grid">
              {customFields.map(field => (
                <div key={field.name} className="custom-field-group">
                  <label className="form-label">
                    {field.label}
                  </label>
                  {renderCustomField(field)}
                  {errors[field.name] && <div className="form-error">{errors[field.name]}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {errors.submit && (
          <div className="form-error form-error-general">
            ⚠️ {errors.submit}
          </div>
        )}

        <div className="form-actions">
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-success"
          >
            {isLoading ? '⏳ Saving...' : (building ? '💾 Update Building' : '✨ Create Building')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BuildingForm;
