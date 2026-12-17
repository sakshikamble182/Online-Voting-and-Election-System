-- ============================================================
-- ONLINE VOTING SYSTEM - DATABASE SCHEMA & SAMPLE DATA
-- Database Name: online_voting_db
-- Target Engine: MySQL 8.0+ / MariaDB 10.4+
-- ============================================================

CREATE DATABASE IF NOT EXISTS online_voting_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE online_voting_db;

-- ------------------------------------------------------------
-- 1. USERS TABLE
-- Stores both ADMIN and VOTER accounts.
-- ------------------------------------------------------------
DROP TABLE IF EXISTS votes;
DROP TABLE IF EXISTS candidates;
DROP TABLE IF EXISTS elections;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    voter_id_card VARCHAR(50) NOT NULL UNIQUE,
    phone VARCHAR(20) DEFAULT NULL,
    role ENUM('ADMIN', 'VOTER') NOT NULL DEFAULT 'VOTER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. ELECTIONS TABLE
-- Stores elections created and managed by ADMIN.
-- ------------------------------------------------------------
CREATE TABLE elections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    status ENUM('UPCOMING', 'ACTIVE', 'COMPLETED') NOT NULL DEFAULT 'UPCOMING',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_elections_status (status),
    INDEX idx_elections_dates (start_date, end_date)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. CANDIDATES TABLE
-- Stores candidates contesting in specific elections.
-- ------------------------------------------------------------
CREATE TABLE candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    party VARCHAR(100) NOT NULL,
    manifesto TEXT,
    symbol_url VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
    INDEX idx_candidates_election (election_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. VOTES TABLE
-- CRITICAL TABLE: Records each vote.
-- The UNIQUE KEY `uk_voter_election` guarantees at the database
-- level that a voter can vote at most ONCE per election.
-- ------------------------------------------------------------
CREATE TABLE votes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    voter_id INT NOT NULL,
    candidate_id INT NOT NULL,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45) DEFAULT NULL,
    FOREIGN KEY (election_id) REFERENCES elections(id) ON DELETE CASCADE,
    FOREIGN KEY (voter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
    CONSTRAINT uk_voter_election UNIQUE (voter_id, election_id),
    INDEX idx_votes_election_candidate (election_id, candidate_id)
) ENGINE=InnoDB;

-- ============================================================
-- SAMPLE DATA (Initial Seed)
-- Note: Passwords below are hashed with bcrypt (Cost: 10):
-- Admin password: 'Admin@123' -> $2a$10$wN30iQyTfV4rJ2jBf9GgxeoTXZzVv8x8K9G7v9mE1s0zN4Q7iN8u2
-- Voter password: 'Voter@123' -> $2a$10$zS7rM1Z2P7N5J4K3L2M1O.e5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T
-- ============================================================

-- Insert Admin
INSERT INTO users (name, email, password_hash, voter_id_card, phone, role, is_active)
VALUES (
    'System Admin',
    'admin@gmail.com',
    '$2a$10$KiS6Tem/cd.wuS6xjOVqYu78bp1aa63NS.vIMkaEfOPAERlYuUCrG',
    'ADMIN-001',
    '8208829366',
    'ADMIN',
    TRUE
);

-- Insert Sample Voters
INSERT INTO users (name, email, password_hash, voter_id_card, phone, role, is_active)
VALUES 
(
    'Aarav Sharma',
    'aarav@gmail.com',
    '$2a$10$auXM0Kz/9Tg4lZfi/iG9wOEYDfHqABR.ejGQZGZs/1WaurNE1BWVK',
    'VOTE-1001',
    '9876500001',
    'VOTER',
    TRUE
),
(
    'Priya Patel',
    'priya@gmail.com',
    '$2a$10$auXM0Kz/9Tg4lZfi/iG9wOEYDfHqABR.ejGQZGZs/1WaurNE1BWVK',
    'VOTE-1002',
    '9876500002',
    'VOTER',
    TRUE
),
(
    'Rohan Verma',
    'rohan@gmail.com',
    '$2a$10$auXM0Kz/9Tg4lZfi/iG9wOEYDfHqABR.ejGQZGZs/1WaurNE1BWVK',
    'VOTE-1003',
    '9876500003',
    'VOTER',
    TRUE
);

-- Insert Sample Elections
INSERT INTO elections (id, title, description, start_date, end_date, status, created_by)
VALUES 
(
    1,
    'Student Council President Election 2026',
    'Annual election to elect the President of the University Student Council.',
    DATE_SUB(NOW(), INTERVAL 1 DAY),
    DATE_ADD(NOW(), INTERVAL 5 DAY),
    'ACTIVE',
    1
),
(
    2,
    'Computer Science Department Representative',
    'Election for CSE Department Representative to the Academic Board.',
    DATE_ADD(NOW(), INTERVAL 2 DAY),
    DATE_ADD(NOW(), INTERVAL 7 DAY),
    'UPCOMING',
    1
);

-- Insert Candidates for Election 1
INSERT INTO candidates (id, election_id, name, party, manifesto, symbol_url)
VALUES 
(
    1,
    1,
    'Vikram Malhotra',
    'Innovators Alliance',
    'Advocating for 24x7 library access, upgraded high-speed campus Wi-Fi, and AI research lab funding.',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
),
(
    2,
    1,
    'Ananya Sen',
    'Progressive Students Union',
    'Focusing on student wellness initiatives, transparent canteen pricing, and green eco-friendly campus.',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150'
),
(
    3,
    1,
    'Kabir Das',
    'Independent Youth Coalition',
    'Bridging corporate tech internships with curriculum, hackathon sponsorships, and sports club funding.',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
);

-- ============================================================
-- ESSENTIAL VIVA & PRODUCTION SQL QUERIES
-- ============================================================

-- Q14. Query to find active elections (checking current time against dates and status)
-- SELECT id, title, description, start_date, end_date, status 
-- FROM elections 
-- WHERE status = 'ACTIVE' AND NOW() BETWEEN start_date AND end_date;

-- Q15. Query to find candidates for an election
-- SELECT id, election_id, name, party, manifesto, symbol_url 
-- FROM candidates 
-- WHERE election_id = 1;

-- Q16. Query to check whether a voter has already voted
-- SELECT id, voted_at 
-- FROM votes 
-- WHERE voter_id = 2 AND election_id = 1;

-- Q17. Query to insert a vote
-- INSERT INTO votes (election_id, voter_id, candidate_id, ip_address) 
-- VALUES (1, 2, 1, '127.0.0.1');

-- Q18. Query to count votes per candidate
-- SELECT c.id AS candidate_id, c.name, c.party, COUNT(v.id) AS vote_count
-- FROM candidates c
-- LEFT JOIN votes v ON c.id = v.candidate_id AND v.election_id = c.election_id
-- WHERE c.election_id = 1
-- GROUP BY c.id, c.name, c.party
-- ORDER BY vote_count DESC;

-- Q19. Query to calculate vote percentage per candidate
-- SELECT 
--     c.id AS candidate_id,
--     c.name,
--     c.party,
--     COUNT(v.id) AS vote_count,
--     ROUND(
--         IFNULL(
--             (COUNT(v.id) / NULLIF((SELECT COUNT(*) FROM votes WHERE election_id = 1), 0)) * 100,
--             0
--         ), 
--         2
--     ) AS vote_percentage
-- FROM candidates c
-- LEFT JOIN votes v ON c.id = v.candidate_id AND v.election_id = c.election_id
-- WHERE c.election_id = 1
-- GROUP BY c.id, c.name, c.party
-- ORDER BY vote_count DESC;

-- Q20. Query to find the winner(s) and handle ties:
-- WITH CandidateVotes AS (
--     SELECT c.id, c.name, c.party, COUNT(v.id) AS total_votes
--     FROM candidates c
--     LEFT JOIN votes v ON c.id = v.candidate_id AND v.election_id = c.election_id
--     WHERE c.election_id = 1
--     GROUP BY c.id, c.name, c.party
-- )
-- SELECT id, name, party, total_votes
-- FROM CandidateVotes
-- WHERE total_votes = (SELECT MAX(total_votes) FROM CandidateVotes);

select *from users;
DELETE FROM users
WHERE id = 7;