import React from 'react';
import { BuildingCardProps } from '../../types';
import styles from './BuildingCard.module.scss';
import buttonStyles from '../Buttons/Buttons.module.scss';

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
    <div className={styles.buildingCard}>
      <div className={styles.buildingCardHeader}>
        <h3 className={styles.buildingAddress}>{building.address}</h3>
        <div className={styles.buildingActions}>
          <button 
            onClick={handleEdit}
            className={`${buttonStyles.btn} ${buttonStyles.btnPrimary}`}
          >
            ✏️ Edit
          </button>
          <button 
            onClick={handleDelete}
            className={`${buttonStyles.btn} ${buttonStyles.btnDanger}`}
          >
            🗑️ Delete
          </button>
        </div>
      </div>
      
      <div className={styles.buildingInfo}>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>🏢 Client:</span>
          <span className={styles.infoValue}>{building.client_name}</span>
        </div>
        
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>📍 Location:</span>
          <span className={styles.infoValue}>{building.city}, {building.state} {building.zip_code}</span>
        </div>
        
        {customFields.length > 0 && (
          <div className={styles.customFieldsSection}>
            <span className={styles.infoLabel}>⚙️ Custom Fields:</span>
            <div className={styles.customFieldsGrid}>
              {customFields.map(fieldName => (
                <div key={fieldName} className={styles.customFieldItem}>
                  <span className={styles.customFieldName}>{fieldName.replace(/_/g, ' ')}:</span>
                  <span className={styles.customFieldValue}>{building[fieldName as keyof typeof building] || 'N/A'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className={styles.buildingMeta}>
          <span className={styles.createdDate}>📅 Created: {new Date(building.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default BuildingCard;
