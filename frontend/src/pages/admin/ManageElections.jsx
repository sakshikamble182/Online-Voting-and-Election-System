import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { PlusIcon, ArrowRightIcon } from '../../components/common/Icons';

const ManageElections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingElection, setEditingElection] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'UPCOMING'
  });

  const fetchElections = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/elections');
      if (res.data.success) {
        setElections(res.data.data);
      }
    } catch (err) {
      setError('Failed to load elections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const openCreateModal = () => {
    setEditingElection(null);
    setFormData({
      title: '',
      description: '',
      start_date: new Date().toISOString().slice(0, 16),
      end_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
      status: 'UPCOMING'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (election) => {
    setEditingElection(election);
    setFormData({
      title: election.title,
      description: election.description || '',
      start_date: new Date(election.start_date).toISOString().slice(0, 16),
      end_date: new Date(election.end_date).toISOString().slice(0, 16),
      status: election.status
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (editingElection) {
        await api.put(`/admin/elections/${editingElection.id}`, formData);
        setMessage('Election updated successfully.');
      } else {
        await api.post('/admin/elections', formData);
        setMessage('Election scheduled successfully.');
      }
      setIsModalOpen(false);
      fetchElections();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete election "${title}"? This will delete all candidates and cast votes.`)) {
      return;
    }

    try {
      await api.delete(`/admin/elections/${id}`);
      setMessage('Election removed successfully.');
      fetchElections();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete election.');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/admin/elections/${id}/status`, { status: newStatus });
      setMessage(`Election marked as ${newStatus}.`);
      fetchElections();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Manage Elections</h2>
          <p className="card-subtitle">
            Schedule, open, close, and configure campus election cycles.
          </p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          <PlusIcon size={16} />
          <span>Schedule Election</span>
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card">
        {loading ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading elections...</p>
        ) : elections.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No elections configured yet. Click "Schedule Election" above to create one.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Title & Description</th>
                  <th>Timeline</th>
                  <th>Status</th>
                  <th>Candidates</th>
                  <th>Votes Cast</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {elections.map((election) => (
                  <tr key={election.id}>
                    <td>
                      <strong style={{ fontSize: '0.975rem', color: 'var(--text-main)' }}>{election.title}</strong>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {election.description ? election.description.slice(0, 60) + (election.description.length > 60 ? '...' : '') : 'No description'}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      <div><strong style={{ color: 'var(--text-muted)' }}>Start:</strong> {new Date(election.start_date).toLocaleDateString()}</div>
                      <div><strong style={{ color: 'var(--text-muted)' }}>End:</strong> {new Date(election.end_date).toLocaleDateString()}</div>
                    </td>
                    <td>
                      <select
                        value={election.status}
                        onChange={(e) => handleStatusChange(election.id, e.target.value)}
                        className="form-control"
                        style={{
                          padding: '0.35rem 0.6rem',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          borderColor: election.status === 'ACTIVE' ? 'var(--success)' : 'var(--border-strong)'
                        }}
                      >
                        <option value="UPCOMING">UPCOMING</option>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </td>
                    <td>
                      <Link
                        to={`/admin/candidates?electionId=${election.id}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          fontWeight: 600,
                          color: 'var(--primary)',
                          background: 'var(--primary-light)',
                          padding: '0.25rem 0.65rem',
                          borderRadius: '9999px',
                          fontSize: '0.8rem'
                        }}
                      >
                        <span>{election.total_candidates} Nominees</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>
                        {election.total_votes}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link to={`/elections/${election.id}/results`} className="btn btn-secondary btn-sm">
                          Results
                        </Link>
                        <button onClick={() => openEditModal(election)} className="btn btn-secondary btn-sm">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(election.id, election.title)} className="btn btn-danger btn-sm">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>
              {editingElection ? 'Edit Election Settings' : 'Schedule New Election'}
            </h3>

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Election Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="form-control"
                  placeholder="e.g. Student Council President 2026"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description / Scope</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-control"
                  placeholder="Details about eligibility, rules, and candidates..."
                />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">End Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="form-control"
                >
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingElection ? 'Save Changes' : 'Schedule Election'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageElections;
