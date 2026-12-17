import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { PlusIcon } from '../../components/common/Icons';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalVoters: 0,
    totalElections: 0,
    activeElections: 0,
    totalCandidates: 0,
    totalVotes: 0
  });
  const [elections, setElections] = useState([]);
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [statsRes, electionsRes, votersRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/elections'),
          api.get('/admin/voters')
        ]);

        if (statsRes.data.success) setStats(statsRes.data.data);
        if (electionsRes.data.success) setElections(electionsRes.data.data);
        if (votersRes.data.success) setVoters(votersRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load administration overview.');
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const activeVoterCount = voters.filter((v) => v.is_active).length;
  const recentElections = elections.slice(0, 6);
  const recentVoters = voters.slice(0, 6);

  const getStatusClass = (status) => {
    if (status === 'ACTIVE') return 'status-active';
    if (status === 'UPCOMING') return 'status-upcoming';
    return 'status-completed';
  };

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Election Administration</h2>
          <p className="card-subtitle">
            Overview of active ballots, registered voters, and recorded turnout.
          </p>
        </div>
        <Link to="/admin/elections" className="btn btn-primary">
          <PlusIcon size={16} />
          <span>New Election</span>
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="panel">
          <div className="panel-body" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading election data...
          </div>
        </div>
      ) : (
        <>
          {/* Unified Metric Strip */}
          <div className="metric-strip">
            <div className="metric-cell">
              <span className="metric-cell-label">Registered Voters</span>
              <span className="metric-cell-value">{stats.totalVoters}</span>
              <span className="metric-cell-meta">{activeVoterCount} active accounts</span>
            </div>

            <div className="metric-cell">
              <span className="metric-cell-label">Elections</span>
              <span className="metric-cell-value">{stats.totalElections}</span>
              <span className="metric-cell-meta">{stats.activeElections} open right now</span>
            </div>

            <div className="metric-cell">
              <span className="metric-cell-label">Candidates</span>
              <span className="metric-cell-value">{stats.totalCandidates}</span>
              <span className="metric-cell-meta">Across all elections</span>
            </div>

            <div className="metric-cell">
              <span className="metric-cell-label">Ballots Cast</span>
              <span className="metric-cell-value">{stats.totalVotes}</span>
              <span className="metric-cell-meta">Recorded votes</span>
            </div>
          </div>

          {/* Operational Two-Column Workspace */}
          <div className="dashboard-columns">
            {/* Elections Table Panel */}
            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title">Elections</h3>
                <Link to="/admin/elections" className="panel-link">
                  Manage all
                </Link>
              </div>

              {recentElections.length === 0 ? (
                <div className="panel-body" style={{ textAlign: 'center', padding: '2.5rem 1.25rem', color: 'var(--text-secondary)' }}>
                  No elections have been scheduled yet.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Election</th>
                        <th>Status</th>
                        <th>Candidates</th>
                        <th>Votes</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentElections.map((election) => (
                        <tr key={election.id}>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{election.title}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                              {new Date(election.start_date).toLocaleDateString()} – {new Date(election.end_date).toLocaleDateString()}
                            </div>
                          </td>
                          <td>
                            <span className={`status-pill ${getStatusClass(election.status)}`}>
                              {election.status}
                            </span>
                          </td>
                          <td>
                            <Link to={`/admin/candidates?electionId=${election.id}`} style={{ fontWeight: 600 }}>
                              {election.total_candidates}
                            </Link>
                          </td>
                          <td style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                            {election.total_votes}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Link to={`/elections/${election.id}/results`} className="btn btn-secondary btn-sm">
                              Results
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Recent Voters Panel */}
            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title">Recent Voters</h3>
                <Link to="/admin/voters" className="panel-link">
                  View registry
                </Link>
              </div>

              {recentVoters.length === 0 ? (
                <div className="panel-body" style={{ textAlign: 'center', padding: '2.5rem 1.25rem', color: 'var(--text-secondary)' }}>
                  No registered voters yet.
                </div>
              ) : (
                <ul className="voter-row-list">
                  {recentVoters.map((voter) => (
                    <li key={voter.id} className="voter-row-item">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {voter.name}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                          <span className="id-chip">{voter.voter_id_card}</span>
                        </div>
                      </div>
                      <span className={`status-pill ${voter.is_active ? 'status-active' : 'status-completed'}`}>
                        {voter.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
