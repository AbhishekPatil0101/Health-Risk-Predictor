import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Predict from './pages/Predict';
import Report from './pages/Report';
import './App.css';

function PrivateRoute({ children }) {
  const user = localStorage.getItem('hrp_user');
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"         element={<Navigate to="/login" />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/predict"   element={<PrivateRoute><Predict /></PrivateRoute>} />
        <Route path="/report"    element={<PrivateRoute><Report /></PrivateRoute>} />
      </Routes>
    </Router>
  );
}

export default App;