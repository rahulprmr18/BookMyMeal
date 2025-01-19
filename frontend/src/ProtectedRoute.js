// frontend/src/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector((state) => state.auth.token !== null); // Adjust based on your auth state logic

  return isAuthenticated ? children : <Navigate to="/" />;
};

export default ProtectedRoute;
