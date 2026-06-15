import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Login from './pages/Login';
import Produtos from './pages/Produtos'; 

function App() {
  return (
    <Router>
      <Header /> 
      
      <Routes>
        <Route path="/login" element={<Login />} />
        {/* Agora a rota aponta para o seu arquivo novo */}
        <Route path="/produtos" element={<Produtos />} /> 
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;