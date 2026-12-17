import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheckIcon, LockIcon, ChartBarIcon, ArrowRightIcon } from '../components/common/Icons';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section
        className="card"
        style={{
          padding: '3.5rem 2rem',
          textAlign: 'center',
          borderTop: '4px solid var(--primary)',
          marginBottom: '2rem'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.9rem',
            borderRadius: '9999px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontSize: '0.8rem',
            fontWeight: 600,
            marginBottom: '1.25rem',
            border: '1px solid var(--primary-border)'
          }}
        >
          <ShieldCheckIcon size={15} />
          <span>University Election Portal</span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(1.9rem, 4vw, 2.65rem)',
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '-0.025em',
            color: 'var(--text-main)',
            maxWidth: '720px',
            margin: '0 auto 1rem'
          }}
        >
          Fair, Simple, and Transparent Campus Elections
        </h1>

        <p
          style={{
            fontSize: '1.08rem',
            color: 'var(--text-secondary)',
            maxWidth: '620px',
            margin: '0 auto 2rem',
            lineHeight: 1.65
          }}
        >
          Verify your voter eligibility, read candidate manifestos, and cast your ballot securely online with instant, verifiable results.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <Link
              to={isAdmin ? '/admin/dashboard' : '/voter/dashboard'}
              className="btn btn-primary btn-lg"
            >
              <span>Go to Dashboard</span>
              <ArrowRightIcon size={17} />
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-lg">
                Register as a Voter
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In to Vote
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Core Principles */}
      <div className="grid-3">
        <div className="card card-hoverable">
          <div className="icon-badge icon-badge--blue" style={{ marginBottom: '1rem' }}>
            <ShieldCheckIcon size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.45rem' }}>
            One Person, One Vote
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.6 }}>
            Database-level uniqueness and transactional validation ensure every registered voter can submit at most one ballot per election.
          </p>
        </div>

        <div className="card card-hoverable">
          <div className="icon-badge icon-badge--teal" style={{ marginBottom: '1rem' }}>
            <LockIcon size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.45rem' }}>
            Private & Authenticated
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.6 }}>
            Salted password hashing and signed session tokens protect voter accounts while keeping individual ballot choices confidential.
          </p>
        </div>

        <div className="card card-hoverable">
          <div className="icon-badge icon-badge--green" style={{ marginBottom: '1rem' }}>
            <ChartBarIcon size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.45rem' }}>
            Clear, Timely Tallies
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem', lineHeight: 1.6 }}>
            Votes are counted directly in the database to calculate accurate candidate standings, turnout percentages, and tie outcomes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
