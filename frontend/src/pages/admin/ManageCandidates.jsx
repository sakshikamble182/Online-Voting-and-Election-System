import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import { PlusIcon, UserAvatarIcon } from '../../components/common/Icons';

const ManageCandidates = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const electionIdFromUrl = searchParams.get('electionId');

  const [elections, setElections] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState(electionIdFromUrl || '');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    party: '',
    manifesto: '',
    symbol_url: ''
  });

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const res = await api.get('/admin/elections');
        if (res.data.success) {
          setElections(res.data.data);
          if (!selectedElectionId && res.data.data.length > 0) {
            setSelectedElectionId(res.data.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load elections:', err);
      }
    };
    fetchElections();
  }, []);

  const fetchCandidates = async () => {
    if (!selectedElectionId) return;
    try {
      setLoading(true);
      const res = await api.get(`/admin/elections/${selectedElectionId}/candidates`);
      if (res.data.success) {
        setCandidates(res.data.data);
      }
    } catch (err) {
      setError('Failed to load candidate list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedElectionId) {
      setSearchParams({ electionId: selectedElectionId });
      fetchCandidates();
    }
  }, [selectedElectionId]);

  const openAddModal = () => {
    setEditingCandidate(null);
    setFormData({
      name: '',
      party: '',
      manifesto: '',
      symbol_url: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (candidate) => {
    setEditingCandidate(candidate);
    setFormData({
      name: candidate.name,
      party: candidate.party,
      manifesto: candidate.manifesto || '',
      symbol_url: candidate.symbol_url || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (editingCandidate) {
        await api.put(`/admin/candidates/${editingCandidate.id}`, formData);
        setMessage('Candidate updated successfully.');
      } else {
        await api.post(`/admin/elections/${selectedElectionId}/candidates`, formData);
        setMessage('Candidate added successfully.');
      }
      setIsModalOpen(false);
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (candidateId, name) => {
    if (!window.confirm(`Delete candidate "${name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/admin/candidates/${candidateId}`);
      setMessage('Candidate removed.');
      fetchCandidates();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete candidate.');
    }
  };

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Manage Candidates</h2>
          <p className="card-subtitle">
            Add and update candidate profiles, affiliations, and manifestos.
          </p>
        </div>
        <button
          onClick={openAddModal}
          disabled={!selectedElectionId}
          className="btn btn-primary"
        >
          <PlusIcon size={16} />
          <span>Add Candidate</span>
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
        <label className="form-label">Select Election:</label>
        <select
          value={selectedElectionId}
          onChange={(e) => setSelectedElectionId(e.target.value)}
          className="form-control"
          style={{ maxWidth: '500px' }}
        >
          {elections.map((el) => (
            <option key={el.id} value={el.id}>
              {el.title} ({el.status})
            </option>
          ))}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading candidates...</p>
        ) : candidates.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No candidates registered for this election yet. Click "Add Candidate" above.
          </p>
        ) : (
          <div className="grid-2">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="card card-hoverable" style={{ margin: 0 }}>
                <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', marginBottom: '0.9rem' }}>
                  <div
                    style={{
                      width: '50px',
                      height: '50px',
                      minWidth: '50px',
                      borderRadius: '50%',
                      background: 'var(--primary-light)',
                      border: '1.5px solid var(--primary-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)'
                    }}
                  >
                    <UserAvatarIcon size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{candidate.name}</h4>
                    <span style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600 }}>
                      {candidate.party}
                    </span>
                  </div>
                </div>

                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Manifesto:</strong>
                  <p style={{ marginTop: '0.25rem', lineHeight: 1.5 }}>
                    {candidate.manifesto}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Votes: <strong>{candidate.votes_count || 0}</strong>
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEditModal(candidate)} className="btn btn-secondary btn-sm">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(candidate.id, candidate.name)} className="btn btn-danger btn-sm">
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Candidate Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>
              {editingCandidate ? 'Edit Candidate' : 'Add Candidate'}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Candidate Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-control"
                  placeholder="e.g. Vikram Malhotra"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Party / Affiliation</label>
                <input
                  type="text"
                  required
                  value={formData.party}
                  onChange={(e) => setFormData({ ...formData, party: e.target.value })}
                  className="form-control"
                  placeholder="e.g. Progressive Students Alliance"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Manifesto & Key Promises</label>
                <textarea
                  rows="3"
                  required
                  value={formData.manifesto}
                  onChange={(e) => setFormData({ ...formData, manifesto: e.target.value })}
                  className="form-control"
                  placeholder="Describe key objectives, policies, and student benefits..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Photo / Symbol URL (Optional)</label>
                <input
                  type="url"
                  value={formData.symbol_url}
                  onChange={(e) => setFormData({ ...formData, symbol_url: e.target.value })}
                  className="form-control"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCandidate ? 'Save Changes' : 'Add Candidate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCandidates;
