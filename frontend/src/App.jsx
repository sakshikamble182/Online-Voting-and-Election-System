import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';

import Navbar from './components/common/Navbar';

// Public Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Voter Pages
import VoterDashboard from './pages/voter/VoterDashboard';
import ActiveElections from './pages/voter/ActiveElections';
import VoteCasting from './pages/voter/VoteCasting';
import VoteConfirmation from './pages/voter/VoteConfirmation';
import VoterResults from './pages/voter/VoterResults';
import Profile from './pages/voter/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageVoters from './pages/admin/ManageVoters';
import ManageElections from './pages/admin/ManageElections';
import ManageCandidates from './pages/admin/ManageCandidates';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Voter Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/voter/dashboard" element={<VoterDashboard />} />
                <Route path="/voter/elections" element={<ActiveElections />} />
                <Route path="/voter/elections/:electionId/vote" element={<VoteCasting />} />
                <Route path="/voter/confirmation" element={<VoteConfirmation />} />
                <Route path="/voter/profile" element={<Profile />} />
                <Route path="/elections/:electionId/results" element={<VoterResults />} />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<AdminRoute />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/voters" element={<ManageVoters />} />
                <Route path="/admin/elections" element={<ManageElections />} />
                <Route path="/admin/candidates" element={<ManageCandidates />} />
              </Route>

              {/* Catch-all Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
