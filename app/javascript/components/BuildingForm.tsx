import React, { useState, useEffect } from 'react';
import BuildingsAPI from '../services/buildingsAPI';
import { BuildingFormProps, BuildingFormData, Client, CustomField } from '../types';

const BuildingForm: React.FC<BuildingFormProps> = ({ building, clients, onSave, onCancel }) => {
  const [formData, setFormData] = useState<BuildingFormData>({
    client_id: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    custom_field_values: {}
  });
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Load custom fields when building changes (edit mode)
  useEffect(() => {
    if (building) {
      // Editing existing building
      setFormData({
        client_id: building.client_id || '',
        address: building.address || '',
        city: building.city || '',
        state: building.state || '',
        zip_code: building.zip_code || '',
        custom_field_values: building.custom_field_values || {}
      });
      
      // Load custom fields for the client
      if (building.client_id) {
        loadCustomFields(building.client_id);
      }
    }
  }, [building]);

  // Load custom fields when client changes (create mode)
  useEffect(() => {
    if (formData.client_id) {
      loadCustomFields(formData.client_id);
      // Only reset custom field values when creating a new building (not editing)
      if (!building) {
        setFormData(prev => ({
          ...prev,
          custom_field_values: {}
        }));
      }
    }
  }, [formData.client_id, building]);

  // Function to load custom fields from API
  const loadCustomFields = async (clientId: number | string): Promise<void> => {
    try {
      const fields = await BuildingsAPI.getClientCustomFields(clientId);
      setCustomFields(fields);
    } catch (error) {
      console.error('Error loading custom fields:', error);
      setCustomFields([]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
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

  const handleCustomFieldChange = (fieldName: string, value: string): void => {
    setFormData(prev => ({
      ...prev,
      custom_field_values: {
        ...prev.custom_field_values,
        [fieldName]: value
      }
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.client_id) newErrors.client_id = 'Client is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    
    // Validate custom fields
    customFields.forEach(field => {
      const value = formData.custom_field_values[field.name];
      const fieldType = field.type || field.field_type;
      if (fieldType === 'number' && value && isNaN(parseFloat(value))) {
        newErrors[field.name] = 'Must be a valid number';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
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
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const renderCustomField = (field: CustomField): JSX.Element | null => {
    const value = formData.custom_field_values[field.name] || '';
    const fieldType = field.type || field.field_type;
    
    switch (fieldType) {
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
        const options = field.options || (field.enum_values ? field.enum_values.split(',').map(v => v.trim()) : []);
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            className="form-select"
          >
            <option value="">Select {field.label || field.name}</option>
            {options.map(option => (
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
                    {field.label || field.name}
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
