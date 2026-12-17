import React, { useState, useEffect } from 'react';
import api from '../../api/axios';

const ManageVoters = () => {
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchVoters = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/voters');
      if (res.data.success) {
        setVoters(res.data.data);
      }
    } catch (err) {
      setError('Failed to fetch voter list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVoters();
  }, []);

  const handleToggleStatus = async (id, currentStatus) => {
    setMessage('');
    setError('');
    try {
      const res = await api.patch(`/admin/voters/${id}/status`, {
        is_active: !currentStatus
      });
      if (res.data.success) {
        setMessage(`Voter account ${!currentStatus ? 'activated' : 'deactivated'} successfully.`);
        setVoters(voters.map(v => v.id === id ? { ...v, is_active: !currentStatus } : v));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update voter status.');
    }
  };

  const filteredVoters = voters.filter(v =>
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.voter_id_card.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Manage Registered Voters</h2>
          <p className="card-subtitle">
            Verify identities, review voter ID cards, or adjust voting eligibility.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card">
        <div style={{ marginBottom: '1.25rem' }}>
          <input
            type="text"
            placeholder="Search by voter name, email, or voter ID card..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ maxWidth: '420px' }}
          />
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading voter registry...</p>
        ) : filteredVoters.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No registered voters matched your search.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Voter ID Card</th>
                  <th>Status</th>
                  <th>Registered On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredVoters.map((voter) => (
                  <tr key={voter.id}>
                    <td>{voter.id}</td>
                    <td><strong>{voter.name}</strong></td>
                    <td>{voter.email}</td>
                    <td><code>{voter.voter_id_card}</code></td>
                    <td>
                      <span className={`status-pill ${voter.is_active ? 'status-active' : 'status-completed'}`}>
                        {voter.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>{new Date(voter.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => handleToggleStatus(voter.id, voter.is_active)}
                        className={`btn btn-sm ${voter.is_active ? 'btn-danger' : 'btn-success'}`}
                      >
                        {voter.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageVoters;
