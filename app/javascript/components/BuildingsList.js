import React, { useState, useEffect } from 'react';
import BuildingsAPI from '../services/buildingsAPI';
import BuildingCard from './BuildingCard';
import BuildingForm from './BuildingForm';

const BuildingsList = () => {
  const [buildings, setBuildings] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);
  const [pagination, setPagination] = useState({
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

  const loadBuildings = async (page = 1) => {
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
      setError('Error loading buildings: ' + err.message);
      console.error('Error loading buildings:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      const clientsData = await BuildingsAPI.getClients();
      setClients(clientsData);
    } catch (err) {
      console.error('Error loading clients:', err);
    }
  };

  const handleCreateBuilding = () => {
    setEditingBuilding(null);
    setShowForm(true);
  };

  const handleEditBuilding = (building) => {
    setEditingBuilding(building);
    setShowForm(true);
  };

  const handleDeleteBuilding = async (buildingId) => {
    try {
      await BuildingsAPI.deleteBuilding(buildingId);
      // Reload buildings after deletion
      loadBuildings(pagination.current_page);
    } catch (err) {
      setError('Error deleting building: ' + err.message);
      console.error('Error deleting building:', err);
    }
  };

  const handleFormSave = () => {
    setShowForm(false);
    setEditingBuilding(null);
    // Reload buildings after save
    loadBuildings(pagination.current_page);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingBuilding(null);
  };

  const handlePageChange = (newPage) => {
    loadBuildings(newPage);
  };

  const renderPagination = () => {
    if (pagination.total_pages <= 1) return null;

    const pages = [];
    const startPage = Math.max(1, pagination.current_page - 2);
    const endPage = Math.min(pagination.total_pages, pagination.current_page + 2);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`btn ${i === pagination.current_page ? 'btn-primary' : 'btn-secondary'}`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="pagination-container">
        <div className="pagination-buttons">
          <button
            onClick={() => handlePageChange(pagination.current_page - 1)}
            disabled={pagination.current_page === 1}
            className="btn btn-secondary"
          >
            ← Previous
          </button>
          
          {pages}
          
          <button
            onClick={() => handlePageChange(pagination.current_page + 1)}
            disabled={pagination.current_page === pagination.total_pages}
            className="btn btn-secondary"
          >
            Next →
          </button>
        </div>
        
        <div className="pagination-info">
          Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_count} total buildings)
        </div>
      </div>
    );
  };

  if (loading && buildings.length === 0) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">⏳ Loading buildings...</div>
      </div>
    );
  }

  return (
    <div className="buildings-list">
      <div className="buildings-list-header">
        <h1 className="buildings-title">🏢 Buildings Management</h1>
        <button
          onClick={handleCreateBuilding}
          className="btn btn-add"
        >
          ➕ Create New Building
        </button>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="buildings-content">
        <h2 className="buildings-subtitle">Buildings ({pagination.total_count})</h2>
        {buildings.length === 0 ? (
          <div className="empty-state">
            🏗️ No buildings found. Create your first building!
          </div>
        ) : (
          <div className="buildings-grid">
            {/* If creating a new building, show the form at the beginning */}
            {showForm && !editingBuilding && (
              <BuildingForm
                key="new-building-form"
                building={null}
                clients={clients}
                onSave={handleFormSave}
                onCancel={handleFormCancel}
              />
            )}
            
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
          </div>
        )}
      </div>

      {renderPagination()}
    </div>
  );
};

export default BuildingsList;
