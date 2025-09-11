import React, { useState, useEffect } from 'react';
import BuildingsAPI from '../../services/buildingsAPI';
import { BuildingFormProps, FormData, CustomField } from '../../types';
import styles from './BuildingForm.module.scss';
import buttonStyles from '../Buttons/Buttons.module.scss';

const BuildingForm: React.FC<BuildingFormProps> = ({ building, onSave, onCancel, clients }) => {
  const [formData, setFormData] = useState<FormData>({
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
        custom_field_values: { ...building.custom_field_values }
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
      loadCustomFields(Number(formData.client_id));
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
  const loadCustomFields = async (clientId: number): Promise<void> => {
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
    customFields?.forEach(field => {
      const value = formData.custom_field_values[field.name];
      if (field.type === 'number' && value && isNaN(parseFloat(value))) {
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
      // Convert formData to match API expectations
      const apiData = {
        ...formData,
        client_id: Number(formData.client_id)
      };
      
      if (building) {
        // Update existing building
        await BuildingsAPI.updateBuilding(building.id, apiData);
      } else {
        // Create new building
        await BuildingsAPI.createBuilding(apiData);
      }
      onSave();
    } catch (error) {
      console.error('Error saving building:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred while saving the building';
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const renderCustomField = (field: CustomField): JSX.Element | null => {
    const value = formData.custom_field_values[field.name] || '';
    
    switch (field.type) {
      case 'number':
        return (
          <input
            type="number"
            step="any"
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            className={styles.formInput}
          />
        );
      
      case 'enum':
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
            className={styles.formSelect}
          >
            <option value="">Select {field.label}</option>
            {field.options?.map(option => (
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
            className={styles.formInput}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={styles.formContainer}>
      <h2 className={styles.formTitle}>
        {building ? '✏️ Edit Building' : '➕ Create New Building'}
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel}>
            🏢 Client *
          </label>
          <select
            name="client_id"
            value={formData.client_id}
            onChange={handleInputChange}
            className={styles.formSelect}
          >
            <option value="">Select a client</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
          {errors.client_id && <div className={styles.formError}>{errors.client_id}</div>}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel}>
            📍 Address *
          </label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className={styles.formInput}
          />
          {errors.address && <div className={styles.formError}>{errors.address}</div>}
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>🏙️ City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className={styles.formInput}
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>🗺️ State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className={styles.formInput}
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>📮 Zip Code</label>
            <input
              type="text"
              name="zip_code"
              value={formData.zip_code}
              onChange={handleInputChange}
              className={styles.formInput}
            />
          </div>
        </div>

        {customFields && customFields.length > 0 && (
          <div className={styles.customFieldsSection}>
            <h3 className={styles.customFieldsTitle}>⚙️ Custom Fields</h3>
            <div className={styles.customFieldsGrid}>
              {customFields.map(field => (
                <div key={field.name} className={styles.customFieldGroup}>
                  <label className={styles.formLabel}>
                    {field.label}
                  </label>
                  {renderCustomField(field)}
                  {errors[field.name] && <div className={styles.formError}>{errors[field.name]}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {errors.submit && (
          <div className={styles.formErrorGeneral}>
            ⚠️ {errors.submit}
          </div>
        )}

        <div className={styles.formActions}>
          <button 
            type="submit" 
            disabled={isLoading}
            className={`${buttonStyles.btn} ${buttonStyles.btnSuccess}`}
          >
            {isLoading ? '⏳ Saving...' : (building ? '💾 Update Building' : '✨ Create Building')}
          </button>
          <button 
            type="button" 
            onClick={onCancel}
            className={`${buttonStyles.btn} ${buttonStyles.btnSecondary}`}
          >
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BuildingForm;
