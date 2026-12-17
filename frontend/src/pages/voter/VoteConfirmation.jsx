import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircleIcon, ArrowRightIcon } from '../../components/common/Icons';

const VoteConfirmation = () => {
  const location = useLocation();
  const state = location.state;

  if (!state || !state.confirmation) {
    return <Navigate to="/voter/dashboard" replace />;
  }

  const { confirmation, candidateName, partyName, electionTitle } = state;

  return (
    <div style={{ maxWidth: '580px', margin: '2.5rem auto' }}>
      <div
        className="card"
        style={{
          textAlign: 'center',
          padding: '2.5rem 2rem',
          borderTop: '4px solid var(--success)'
        }}
      >
        <div
          className="icon-badge icon-badge--green"
          style={{ width: '56px', height: '56px', borderRadius: '50%', margin: '0 auto 1.15rem' }}
        >
          <CheckCircleIcon size={28} />
        </div>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
          Your Vote Has Been Recorded
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.35rem', marginBottom: '1.75rem' }}>
          Thank you for participating. Keep the receipt details below for your records.
        </p>

        {/* Ballot Receipt */}
        <div
          style={{
            background: 'var(--bg-main)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.4rem',
            textAlign: 'left',
            marginBottom: '1.75rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.65rem', marginBottom: '0.9rem' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Ballot Confirmation Receipt
            </span>
            <span className="status-pill status-active">
              Recorded
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.92rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Election: </span>
              <strong>{electionTitle}</strong>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)' }}>Candidate: </span>
              <strong style={{ color: 'var(--primary)' }}>{candidateName}</strong>{' '}
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>({partyName})</span>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)' }}>Reference ID: </span>
              <code style={{ background: '#e2e8f0', padding: '0.15rem 0.45rem', borderRadius: '4px', fontWeight: 600 }}>
                #VOTE-{confirmation.voteId}
              </code>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)' }}>Submitted At: </span>
              <span>{new Date(confirmation.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <Link to={`/elections/${confirmation.electionId}/results`} className="btn btn-primary">
            <span>View Election Results</span>
            <ArrowRightIcon size={16} />
          </Link>
          <Link to="/voter/dashboard" className="btn btn-secondary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VoteConfirmation;
