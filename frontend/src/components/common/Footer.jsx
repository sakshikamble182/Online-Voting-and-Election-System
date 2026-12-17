import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} Secure Online Voting System | Final Year B.Tech Computer Science Engineering Project</p>
      <p style={{ marginTop: '0.25rem', fontSize: '0.8rem', opacity: 0.8 }}>
        Engineered with React.js, Node.js, Express.js, MySQL & JWT Security.
      </p>
    </footer>
  );
};

export default Footer;
