import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { ArrowLeftIcon, AwardIcon, ScaleIcon, UserAvatarIcon } from '../../components/common/Icons';

const VoterResults = () => {
  const { electionId } = useParams();
  const [resultsData, setResultsData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const [resultsRes, statsRes] = await Promise.all([
          api.get(`/elections/${electionId}/results`),
          api.get(`/elections/${electionId}/statistics`)
        ]);

        if (resultsRes.data.success) {
          setResultsData(resultsRes.data.data);
        }
        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load election results.');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [electionId]);

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading election results...</p>;
  }

  if (error || !resultsData) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <div className="alert alert-danger">{error || 'Election results currently unavailable.'}</div>
        <Link to="/voter/dashboard" className="btn btn-secondary">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const { election, totalVotes, candidates, winner, isTie, tiedCandidates } = resultsData;

  const barColors = ['#1d4ed8', '#0f766e', '#b45309', '#4338ca', '#15803d'];

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">Election Results</h2>
          <p className="card-subtitle">{election.title}</p>
        </div>
        <Link to="/voter/dashboard" className="btn btn-secondary btn-sm">
          <ArrowLeftIcon size={15} />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Winner Spotlight Banner */}
      {winner && (
        <div
          className="card"
          style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderTop: '4px solid #d97706',
            textAlign: 'center',
            padding: '2rem',
            marginBottom: '1.75rem'
          }}
        >
          <div className="icon-badge icon-badge--amber" style={{ width: '52px', height: '52px', borderRadius: '50%', margin: '0 auto 0.85rem' }}>
            <AwardIcon size={26} />
          </div>
          <div>
            <span
              style={{
                display: 'inline-block',
                background: '#fef3c7',
                color: '#92400e',
                border: '1px solid #fde68a',
                padding: '0.2rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.6rem'
              }}
            >
              Current Leader
            </span>
          </div>
          <h3 style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
            {winner.candidate_name}
          </h3>
          <p style={{ fontSize: '1rem', fontWeight: 600, color: '#92400e', marginTop: '0.15rem' }}>
            {winner.party}
          </p>
          <div style={{ marginTop: '0.85rem', fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-main)' }}>
            {winner.vote_count} votes ({winner.percentage}% of total ballots)
          </div>
        </div>
      )}

      {/* Tie Result Banner */}
      {isTie && (
        <div
          className="card"
          style={{
            background: 'var(--warning-light)',
            border: '1px solid var(--warning-border)',
            textAlign: 'center',
            padding: '1.75rem',
            marginBottom: '1.75rem'
          }}
        >
          <div className="icon-badge icon-badge--amber" style={{ width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 0.75rem' }}>
            <ScaleIcon size={24} />
          </div>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#92400e' }}>
            Tie Detected
          </h3>
          <p style={{ color: '#b45309', fontSize: '0.95rem', margin: '0.4rem 0 0.9rem' }}>
            The following candidates are tied with {tiedCandidates[0]?.vote_count} votes each:
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {tiedCandidates.map((c) => (
              <span
                key={c.candidate_id}
                style={{
                  fontWeight: 600,
                  background: '#fef3c7',
                  color: '#78350f',
                  border: '1px solid #fde68a',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {c.candidate_name} ({c.party})
              </span>
            ))}
          </div>
        </div>
      )}

      {totalVotes === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>
            No votes have been cast in this election yet.
          </p>
        </div>
      )}

      {/* Turnout Statistics Grid */}
      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card stat-card--blue">
          <div className="stat-label">Total Ballots Cast</div>
          <div className="stat-value">{totalVotes}</div>
          <div className="stat-foot">Verified ballots</div>
        </div>

        <div className="stat-card stat-card--teal">
          <div className="stat-label">Registered Voters</div>
          <div className="stat-value">{stats?.totalRegisteredVoters || 0}</div>
          <div className="stat-foot">Eligible electorate</div>
        </div>

        <div className="stat-card stat-card--green">
          <div className="stat-label">Voter Turnout</div>
          <div className="stat-value">{stats?.turnoutPercentage || 0}%</div>
          <div className="stat-foot">Participation rate</div>
        </div>
      </div>

      {/* Candidate Breakdown Standings */}
      <div className="card">
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.5rem' }}>
          Candidate Standings
        </h3>

        {candidates.map((candidate, idx) => {
          const barColor = barColors[idx % barColors.length];

          return (
            <div key={candidate.candidate_id} style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      minWidth: '32px',
                      borderRadius: '50%',
                      background: 'var(--primary-light)',
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '1px solid var(--primary-border)'
                    }}
                  >
                    <UserAvatarIcon size={17} />
                  </div>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
                    {candidate.candidate_name}
                  </strong>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--primary)',
                      background: 'var(--primary-light)',
                      padding: '0.18rem 0.55rem',
                      borderRadius: '9999px'
                    }}
                  >
                    {candidate.party}
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    {candidate.vote_count} votes
                  </span>
                  <span style={{ marginLeft: '0.45rem', color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 500 }}>
                    ({candidate.percentage}%)
                  </span>
                </div>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: '9999px',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${candidate.percentage}%`,
                    height: '100%',
                    background: barColor,
                    borderRadius: '9999px',
                    transition: 'width 0.8s ease'
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VoterResults;
