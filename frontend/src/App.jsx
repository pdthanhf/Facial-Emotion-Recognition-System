import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import { ThemeProvider } from './ThemeContext'; //  THÊM

import Login from './pages/Login';
import CameraView from './pages/CameraView';
import ManageDishes from './pages/ManageDishes';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import ReviewData from './pages/ReviewData';
import './index.css';

function App() {
  return (
    <ThemeProvider> {/*BỌC */}
      <Router>
        <Routes>
          
          <Route path="/login" element={<Login />} />

          <Route path="/" element={
            <>
              <Navbar />
              <CameraView />
            </>
          } />

          <Route path="/dishes" element={
            <>
              <Navbar />
              <ManageDishes />
            </>
          } />

          <Route path="/dashboard" element={
            <>
              <Navbar />
              <Dashboard />
            </>
          } />

          <Route path="/review" element={
            <>
              <Navbar />
              <ReviewData />
            </>
          } />

          <Route path="/history" element={
            <>
              <Navbar />
              <History />
            </>
          } />

        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;