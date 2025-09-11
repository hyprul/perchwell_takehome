import React, { useState, useEffect } from 'react';
import BuildingsAPI from '../../services/buildingsAPI';
import BuildingCard from '../BuildingCard';
import BuildingForm from '../BuildingForm';
import { Building, Client, Pagination } from '../../types';
import styles from './BuildingsList.module.scss';
import buttonStyles from '../Buttons/Buttons.module.scss';

const BuildingsList: React.FC = () => {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    current_page: 1,
    total_pages: 1,
    total_count: 0,
    per_page: 10
  });

  // Load initial data
  useEffect(() => {
    loadBuildings();
    loadClients();
  }, []);

  const loadBuildings = async (page: number = 1): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await BuildingsAPI.getBuildings(page, pagination.per_page);
      
      if (response.status === 'success') {
        setBuildings(response.buildings);
        setPagination(response.pagination);
      } else {
        setError('Failed to load buildings');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError('Error loading buildings: ' + errorMessage);
      console.error('Error loading buildings:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async (): Promise<void> => {
    try {
      const clientsData = await BuildingsAPI.getClients();
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading clients:', err);
    }
  };

  const handleCreateBuilding = (): void => {
    setEditingBuilding(null);
    setShowForm(true);
  };

  const handleEditBuilding = (building: Building): void => {
    setEditingBuilding(building);
    setShowForm(true);
  };

  const handleDeleteBuilding = async (buildingId: string): Promise<void> => {
    try {
      await BuildingsAPI.deleteBuilding(buildingId);
      // Reload buildings after deletion
      loadBuildings(pagination.current_page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError('Error deleting building: ' + errorMessage);
      console.error('Error deleting building:', err);
    }
  };

  const handleFormSave = (): void => {
    setShowForm(false);
    setEditingBuilding(null);
    // Reload buildings after save
    loadBuildings(pagination.current_page);
  };

  const handleFormCancel = (): void => {
    setShowForm(false);
    setEditingBuilding(null);
  };

  const handlePageChange = (newPage: number): void => {
    loadBuildings(newPage);
  };

  const renderPagination = (): JSX.Element | null => {
    if (pagination.total_pages <= 1) return null;

    const pages: JSX.Element[] = [];
    const startPage = Math.max(1, pagination.current_page - 2);
    const endPage = Math.min(pagination.total_pages, pagination.current_page + 2);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`${buttonStyles.btn} ${i === pagination.current_page ? buttonStyles.btnPrimary : buttonStyles.btnSecondary}`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className={styles.paginationContainer}>
        <div className={styles.paginationButtons}>
          <button
            onClick={() => handlePageChange(pagination.current_page - 1)}
            disabled={pagination.current_page === 1}
            className={`${buttonStyles.btn} ${buttonStyles.btnSecondary}`}
          >
            ← Previous
          </button>
          
          {pages}
          
          <button
            onClick={() => handlePageChange(pagination.current_page + 1)}
            disabled={pagination.current_page === pagination.total_pages}
            className={`${buttonStyles.btn} ${buttonStyles.btnSecondary}`}
          >
            Next →
          </button>
        </div>
        
        <div className={styles.paginationInfo}>
          Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_count} total buildings)
        </div>
      </div>
    );
  };

  if (loading && buildings.length === 0) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}>⏳ Loading buildings...</div>
      </div>
    );
  }

  return (
    <div className={styles.buildingsList}>
      <div className={styles.buildingsListHeader}>
        <h1 className={styles.buildingsTitle}>🏢 Buildings Management</h1>
        <button
          onClick={handleCreateBuilding}
          className={`${buttonStyles.btn} ${buttonStyles.btnAdd}`}
        >
          ➕ Create New Building
        </button>
      </div>

      {error && (
        <div className={styles.errorMessage}>
          ⚠️ {error}
        </div>
      )}

      <div className={styles.buildingsContent}>
        <h2 className={styles.buildingsSubtitle}>Buildings ({pagination.total_count})</h2>
        {buildings.length === 0 ? (
          <div className={styles.emptyState}>
            🏗️ No buildings found. Create your first building!
          </div>
        ) : (
          <div className={styles.buildingsGrid}>
            {buildings.map(building => {
              // If this building is being edited, show the form instead of the card
              if (editingBuilding && editingBuilding.id === building.id) {
                return (
                  <BuildingForm
                    key={`form-${building.id}`}
                    building={editingBuilding}
                    clients={clients}
                    onSave={handleFormSave}
                    onCancel={handleFormCancel}
                  />
                );
              }
              
              // Otherwise show the building card
              return (
                <BuildingCard
                  key={building.id}
                  building={building}
                  onEdit={handleEditBuilding}
                  onDelete={handleDeleteBuilding}
                />
              );
            })}
            
            {/* If creating a new building, show the form at the end */}
            {showForm && !editingBuilding && (
              <BuildingForm
                key="new-building-form"
                building={null}
                clients={clients}
                onSave={handleFormSave}
                onCancel={handleFormCancel}
              />
            )}
          </div>
        )}
      </div>

      {renderPagination()}
    </div>
  );
};

export default BuildingsList;
