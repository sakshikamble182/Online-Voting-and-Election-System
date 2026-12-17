const { errorResponse } = require('../utils/apiResponse');

// Validate registration payload
const validateRegister = (req, res, next) => {
  const { name, email, password, voter_id_card } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push('Full name must be at least 2 characters.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push('A valid email address is required.');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (!voter_id_card || voter_id_card.trim().length < 3) {
    errors.push('Valid Voter ID / Student ID Card number is required.');
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

// Validate login payload
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !email.trim()) {
    errors.push('Email is required.');
  }

  if (!password) {
    errors.push('Password is required.');
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

// Validate election creation/update payload
const validateElection = (req, res, next) => {
  const { title, start_date, end_date } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push('Election title must be at least 3 characters.');
  }

  if (!start_date || isNaN(Date.parse(start_date))) {
    errors.push('A valid start date is required.');
  }

  if (!end_date || isNaN(Date.parse(end_date))) {
    errors.push('A valid end date is required.');
  }

  if (start_date && end_date && new Date(start_date) >= new Date(end_date)) {
    errors.push('Election end date must be strictly after the start date.');
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

// Validate candidate payload
const validateCandidate = (req, res, next) => {
  const { name, party, manifesto } = req.body;
  const errors = [];

  if (!name || name.trim().length < 2) {
    errors.push('Candidate name must be at least 2 characters.');
  }

  if (!party || party.trim().length < 2) {
    errors.push('Party or Affiliation name must be at least 2 characters.');
  }

  if (!manifesto || manifesto.trim().length < 5) {
    errors.push('Manifesto must be at least 5 characters.');
  }

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateElection,
  validateCandidate
};
