import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { BallotIcon, UsersIcon, ArrowRightIcon } from '../../components/common/Icons';

const ActiveElections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchActiveElections = async () => {
      try {
        const res = await api.get('/voter/elections');
        if (res.data.success) {
          setElections(res.data.data);
        }
      } catch (err) {
        setError('Failed to load active elections. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchActiveElections();
  }, []);

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Active Elections</h2>
          <p className="card-subtitle">
            Select an open election below to review candidate manifestos and cast your vote.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Checking active ballots...</p>
      ) : elections.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div className="empty-state-icon">
            <BallotIcon size={26} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>No Open Elections at This Time</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
            There are no elections currently accepting ballots. Please check your schedule or return later.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {elections.map((election) => (
            <div key={election.id} className="card card-hoverable" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="status-pill status-active">Active</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Closes: {new Date(election.end_date).toLocaleString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0.75rem 0 0.4rem' }}>{election.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.15rem' }}>
                {election.description}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <UsersIcon size={16} />
                  <span>{election.candidate_count || 'Multiple'} Candidates</span>
                </span>
                <Link to={`/voter/elections/${election.id}/vote`} className="btn btn-primary btn-sm">
                  <span>Cast Vote</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActiveElections;
