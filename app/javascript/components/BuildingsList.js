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
          style={{
            padding: '8px 12px',
            margin: '0 2px',
            border: '1px solid #ddd',
            backgroundColor: i === pagination.current_page ? '#007bff' : 'white',
            color: i === pagination.current_page ? 'white' : '#333',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {i}
        </button>
      );
    }

    return (
      <div style={{ textAlign: 'center', margin: '20px 0' }}>
        <button
          onClick={() => handlePageChange(pagination.current_page - 1)}
          disabled={pagination.current_page === 1}
          style={{
            padding: '8px 12px',
            margin: '0 2px',
            border: '1px solid #ddd',
            backgroundColor: 'white',
            borderRadius: '4px',
            cursor: pagination.current_page === 1 ? 'not-allowed' : 'pointer',
            opacity: pagination.current_page === 1 ? 0.5 : 1
          }}
        >
          Previous
        </button>
        
        {pages}
        
        <button
          onClick={() => handlePageChange(pagination.current_page + 1)}
          disabled={pagination.current_page === pagination.total_pages}
          style={{
            padding: '8px 12px',
            margin: '0 2px',
            border: '1px solid #ddd',
            backgroundColor: 'white',
            borderRadius: '4px',
            cursor: pagination.current_page === pagination.total_pages ? 'not-allowed' : 'pointer',
            opacity: pagination.current_page === pagination.total_pages ? 0.5 : 1
          }}
        >
          Next
        </button>
        
        <div style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
          Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_count} total buildings)
        </div>
      </div>
    );
  };

  if (loading && buildings.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div>Loading buildings...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ margin: 0, color: '#333' }}>Buildings Management</h1>
        <button
          onClick={handleCreateBuilding}
          style={{
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          + Create New Building
        </button>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '20px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
        </div>
      )}

      {showForm && (
        <BuildingForm
          building={editingBuilding}
          clients={clients}
          onSave={handleFormSave}
          onCancel={handleFormCancel}
        />
      )}

      <div style={{ marginBottom: '20px' }}>
        <h2>Buildings ({pagination.total_count})</h2>
        {buildings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
            No buildings found. Create your first building!
          </div>
        ) : (
          <div>
            {buildings.map(building => (
              <BuildingCard
                key={building.id}
                building={building}
                onEdit={handleEditBuilding}
                onDelete={handleDeleteBuilding}
              />
            ))}
          </div>
        )}
      </div>

      {renderPagination()}
    </div>
  );
};

export default BuildingsList;
