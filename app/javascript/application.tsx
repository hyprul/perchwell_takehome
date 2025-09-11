// Entry point for the build script in your package.json
import React from 'react';
import { createRoot } from 'react-dom/client';
import BuildingsList from './components/BuildingsList';

document.addEventListener('DOMContentLoaded', () => {
  const node = document.getElementById('react-root');
  if (node) {
    const root = createRoot(node);
    root.render(<BuildingsList />);
  }
});
