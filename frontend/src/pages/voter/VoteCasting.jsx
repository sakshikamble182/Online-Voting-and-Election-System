import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  BallotIcon,
  AlertTriangleIcon,
  UserAvatarIcon
} from '../../components/common/Icons';

const VoteCasting = () => {
  const { electionId } = useParams();
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [voteStatus, setVoteStatus] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadElectionData = async () => {
      try {
        setLoading(true);
        const statusRes = await api.get(`/voter/elections/${electionId}/vote-status`);
        setVoteStatus(statusRes.data.data);

        const candidatesRes = await api.get(`/voter/elections/${electionId}/candidates`);
        setCandidates(candidatesRes.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load election information.');
      } finally {
        setLoading(false);
      }
    };

    loadElectionData();
  }, [electionId]);

  const handleOpenConfirm = (candidate) => {
    setSelectedCandidate(candidate);
    setIsModalOpen(true);
  };

  const handleConfirmVote = async () => {
    if (!selectedCandidate) return;
    setSubmitting(true);
    setError('');

    try {
      const response = await api.post(`/voter/elections/${electionId}/vote`, {
        candidateId: selectedCandidate.id
      });

      if (response.data.success) {
        setIsModalOpen(false);
        navigate('/voter/confirmation', {
          state: {
            confirmation: response.data.data,
            candidateName: selectedCandidate.name,
            partyName: selectedCandidate.party,
            electionTitle: voteStatus?.electionTitle || 'Election'
          }
        });
      }
    } catch (err) {
      setIsModalOpen(false);
      setError(err.response?.data?.message || 'Vote submission failed. You may have already cast your ballot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading election ballot...</p>;
  }

  return (
    <div>
      <div className="card-header">
        <div>
          <h2 className="card-title">{voteStatus?.electionTitle || 'Official Ballot'}</h2>
          <p className="card-subtitle">
            Review each candidate carefully. Once submitted, your vote cannot be changed.
          </p>
        </div>
        <Link to="/voter/elections" className="btn btn-secondary btn-sm">
          <ArrowLeftIcon size={15} />
          <span>Back to Elections</span>
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Already Voted Banner */}
      {voteStatus?.hasVoted && (
        <div
          className="card"
          style={{
            background: 'var(--success-light)',
            border: '1px solid var(--success-border)',
            padding: '1.5rem',
            marginBottom: '2rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ color: 'var(--success)', marginTop: '0.15rem' }}>
              <CheckCircleIcon size={26} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#14532d' }}>
                You have already voted in this election
              </h3>
              <p style={{ color: '#166534', fontSize: '0.92rem', marginTop: '0.25rem' }}>
                Your ballot was recorded on <strong>{new Date(voteStatus.votedAt).toLocaleString()}</strong>.
                Only one vote per voter is permitted.
              </p>
              <div style={{ marginTop: '0.9rem' }}>
                <Link to={`/elections/${electionId}/results`} className="btn btn-success btn-sm">
                  <span>View Election Standings</span>
                  <ArrowRightIcon size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Candidates Grid */}
      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-main)' }}>
        Candidates
      </h3>

      {candidates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No candidates have been added to this election yet.</p>
        </div>
      ) : (
        <div className="grid-2">
          {candidates.map((candidate, idx) => {
            const accents = [
              { border: '#1d4ed8', bg: '#eff6ff', text: '#1e40af' },
              { border: '#0f766e', bg: '#f0fdfa', text: '#115e59' },
              { border: '#b45309', bg: '#fffbeb', text: '#92400e' },
              { border: '#4338ca', bg: '#eef2ff', text: '#3730a3' }
            ];
            const theme = accents[idx % accents.length];

            return (
              <div
                key={candidate.id}
                className="card card-hoverable"
                style={{
                  borderTop: `3px solid ${theme.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.95rem', marginBottom: '1.1rem' }}>
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        minWidth: '54px',
                        borderRadius: '50%',
                        background: theme.bg,
                        border: `1.5px solid ${theme.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: theme.text
                      }}
                    >
                      <UserAvatarIcon size={26} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.18rem', fontWeight: 700 }}>{candidate.name}</h4>
                      <span
                        style={{
                          display: 'inline-block',
                          background: theme.bg,
                          color: theme.text,
                          padding: '0.2rem 0.6rem',
                          borderRadius: '9999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          marginTop: '0.2rem'
                        }}
                      >
                        {candidate.party}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--bg-main)',
                      padding: '0.9rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '1.25rem',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '0.3rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                      Manifesto
                    </strong>
                    <p style={{ lineHeight: 1.55 }}>
                      {candidate.manifesto}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenConfirm(candidate)}
                  disabled={voteStatus?.hasVoted || submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '0.7rem' }}
                >
                  <span>{voteStatus?.hasVoted ? 'Vote Already Recorded' : `Vote for ${candidate.name}`}</span>
                  {!voteStatus?.hasVoted && <ArrowRightIcon size={15} />}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      {isModalOpen && selectedCandidate && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div className="icon-badge icon-badge--green" style={{ margin: '0 auto 0.75rem', width: '48px', height: '48px' }}>
                <BallotIcon size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                Confirm Your Vote
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                Please review your selection before submitting your ballot.
              </p>
            </div>

            <div
              style={{
                background: 'var(--primary-light)',
                padding: '1.1rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--primary-border)',
                textAlign: 'center',
                marginBottom: '1.15rem'
              }}
            >
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {selectedCandidate.name}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary)', marginTop: '0.2rem' }}>
                {selectedCandidate.party}
              </div>
            </div>

            <div className="alert alert-warning" style={{ fontSize: '0.86rem' }}>
              <AlertTriangleIcon size={18} />
              <span><strong>Note:</strong> You may vote only once in this election. This action cannot be undone.</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmVote}
                disabled={submitting}
                className="btn btn-success"
              >
                {submitting ? 'Submitting...' : 'Confirm & Submit Vote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoteCasting;
