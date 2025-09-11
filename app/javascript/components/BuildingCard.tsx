import React from 'react';
import { BuildingCardProps } from '../types';

const BuildingCard: React.FC<BuildingCardProps> = ({ building, onEdit, onDelete }) => {
  const handleEdit = () => {
    onEdit(building);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this building?')) {
      onDelete(building.id);
    }
  };

  // Extract custom fields (exclude standard fields and custom_field_values object)
  const standardFields = ['id', 'client_id', 'client_name', 'address', 'city', 'state', 'zip_code', 'created_at', 'updated_at', 'custom_field_values'];
  const customFields = Object.keys(building).filter(key => !standardFields.includes(key));

  return (
    <div className="building-card">
      <div className="building-card-header">
        <h3 className="building-address">{building.address}</h3>
        <div className="building-actions">
          <button 
            onClick={handleEdit}
            className="btn btn-primary"
          >
            ✏️ Edit
          </button>
          <button 
            onClick={handleDelete}
            className="btn btn-danger"
          >
            🗑️ Delete
          </button>
        </div>
      </div>
      
      <div className="building-info">
        <div className="info-item">
          <span className="info-label">🏢 Client:</span>
          <span className="info-value">{building.client_name}</span>
        </div>
        
        <div className="info-item">
          <span className="info-label">📍 Location:</span>
          <span className="info-value">{building.city}, {building.state} {building.zip_code}</span>
        </div>
        
        {customFields.length > 0 && (
          <div className="custom-fields-section">
            <span className="info-label">⚙️ Custom Fields:</span>
            <div className="custom-fields-grid">
              {customFields.map(fieldName => (
                <div key={fieldName} className="custom-field-item">
                  <span className="custom-field-name">{fieldName.replace(/_/g, ' ')}:</span>
                  <span className="custom-field-value">{building[fieldName] || 'N/A'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="building-meta">
          <span className="created-date">📅 Created: {new Date(building.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default BuildingCard;
