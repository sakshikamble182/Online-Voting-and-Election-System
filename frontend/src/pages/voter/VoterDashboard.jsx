import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { BallotIcon, ArrowRightIcon, CheckCircleIcon } from '../../components/common/Icons';

const VoterDashboard = () => {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [voteStatuses, setVoteStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchVoterHome = async () => {
      try {
        const res = await api.get('/voter/elections');
        if (res.data.success) {
          const activeList = res.data.data;
          setElections(activeList);

          if (activeList.length > 0) {
            const statusEntries = await Promise.all(
              activeList.map(async (el) => {
                try {
                  const statusRes = await api.get(`/voter/elections/${el.id}/vote-status`);
                  return [el.id, statusRes.data.data];
                } catch {
                  return [el.id, null];
                }
              })
            );
            setVoteStatuses(Object.fromEntries(statusEntries));
          }
        }
      } catch (err) {
        setError('Unable to load active elections.');
      } finally {
        setLoading(false);
      }
    };

    fetchVoterHome();
  }, []);

  return (
    <div>
      {/* Quiet Voter Identity Header */}
      <div className="voter-identity-strip">
        <div>
          <h2 className="card-title" style={{ fontSize: '1.5rem' }}>
            Welcome, {user?.name}
          </h2>
          <div className="voter-meta-line">
            <span>
              Voter ID <span className="id-chip">{user?.voter_id_card}</span>
            </span>
            <span>{user?.email}</span>
            <span className="status-pill status-active">Eligible to Vote</span>
          </div>
        </div>
        <Link to="/voter/profile" className="btn btn-secondary btn-sm">
          Account Details
        </Link>
      </div>

      {/* Active Elections Section */}
      <div className="card-header">
        <div>
          <h3 className="card-title" style={{ fontSize: '1.2rem' }}>Open Elections</h3>
          <p className="card-subtitle">
            {loading
              ? 'Checking open ballots...'
              : elections.length === 1
                ? '1 election currently open for voting'
                : `${elections.length} elections currently open for voting`}
          </p>
        </div>
        {elections.length > 0 && (
          <Link to="/voter/elections" className="panel-link">
            All active ballots
          </Link>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="panel">
          <div className="panel-body" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading open elections...
          </div>
        </div>
      ) : elections.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div className="empty-state-icon">
            <BallotIcon size={24} />
          </div>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>No Open Elections Right Now</h4>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.35rem', maxWidth: '440px', margin: '0.35rem auto 0' }}>
            There are no ballots accepting votes at the moment. Check back when a new election opens.
          </p>
        </div>
      ) : (
        <div className="ballot-list">
          {elections.map((election) => {
            const status = voteStatuses[election.id];
            const hasVoted = Boolean(status?.hasVoted);

            return (
              <div key={election.id} className="ballot-item">
                <div style={{ flex: '1 1 360px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    <span className="status-pill status-active">Open</span>
                    {hasVoted && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: 'var(--success)'
                        }}
                      >
                        <CheckCircleIcon size={14} />
                        <span>Ballot submitted</span>
                      </span>
                    )}
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Closes {new Date(election.end_date).toLocaleString()}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {election.title}
                  </h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.3rem', lineHeight: 1.5 }}>
                    {election.description || 'Cast your ballot for this election.'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  {hasVoted ? (
                    <Link to={`/elections/${election.id}/results`} className="btn btn-primary btn-sm">
                      <span>View Results</span>
                      <ArrowRightIcon size={15} />
                    </Link>
                  ) : (
                    <>
                      <Link to={`/voter/elections/${election.id}/vote`} className="btn btn-primary btn-sm">
                        <span>Cast Ballot</span>
                        <ArrowRightIcon size={15} />
                      </Link>
                      <Link to={`/elections/${election.id}/results`} className="btn btn-secondary btn-sm">
                        Standings
                      </Link>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VoterDashboard;
