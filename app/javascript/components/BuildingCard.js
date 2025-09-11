import React from 'react';

const BuildingCard = ({ building, onEdit, onDelete }) => {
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
    <div style={{
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '16px',
      margin: '8px 0',
      backgroundColor: '#fff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <h3 style={{ margin: 0, color: '#333' }}>{building.address}</h3>
        <div>
          <button 
            onClick={handleEdit}
            style={{
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '4px',
              marginRight: '8px',
              cursor: 'pointer'
            }}
          >
            Edit
          </button>
          <button 
            onClick={handleDelete}
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Delete
          </button>
        </div>
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Client:</strong> {building.client_name}
      </div>
      
      <div style={{ marginBottom: '8px' }}>
        <strong>Location:</strong> {building.city}, {building.state} {building.zip_code}
      </div>
      
      {customFields.length > 0 && (
        <div>
          <strong>Custom Fields:</strong>
          <div style={{ marginTop: '8px' }}>
            {customFields.map(fieldName => (
              <div key={fieldName} style={{ marginBottom: '4px' }}>
                <span style={{ fontWeight: 'bold' }}>{fieldName.replace(/_/g, ' ')}:</span> {building[fieldName] || 'N/A'}
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
        Created: {new Date(building.created_at).toLocaleDateString()}
      </div>
    </div>
  );
};

export default BuildingCard;
