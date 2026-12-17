import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/profile');
        if (res.data.success) {
          setProfile(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading profile...</p>;
  }

  const p = profile || user;

  return (
    <div style={{ maxWidth: '620px', margin: '2rem auto' }}>
      <div
        className="card"
        style={{
          borderTop: '4px solid var(--primary)'
        }}
      >
        <div className="card-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.15rem' }}>
          <div>
            <h2 className="card-title">Voter Profile</h2>
            <p className="card-subtitle">
              Your registered account and voter eligibility details
            </p>
          </div>
          <span className={`badge-role ${p?.role === 'ADMIN' ? 'badge-admin' : 'badge-voter'}`}>
            {p?.role === 'ADMIN' ? 'Admin' : 'Voter'}
          </span>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Full Name
            </span>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.15rem' }}>
              {p?.name}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Email Address
            </span>
            <div style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--primary)', marginTop: '0.15rem' }}>
              {p?.email}
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Voter ID Number
            </span>
            <div
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                fontFamily: 'monospace',
                background: 'var(--bg-subtle)',
                display: 'inline-block',
                padding: '0.3rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                marginTop: '0.25rem',
                border: '1px solid var(--border-strong)'
              }}
            >
              {p?.voter_id_card}
            </div>
          </div>

          {p?.phone && (
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Phone Number
              </span>
              <div style={{ fontSize: '1rem', marginTop: '0.15rem' }}>{p?.phone}</div>
            </div>
          )}

          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Account Status
            </span>
            <div style={{ marginTop: '0.3rem' }}>
              <span className={`status-pill ${p?.is_active ? 'status-active' : 'status-completed'}`}>
                {p?.is_active ? 'Active & Eligible' : 'Suspended'}
              </span>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Member Since
            </span>
            <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              {p?.created_at ? new Date(p.created_at).toLocaleString() : 'Active Member'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
