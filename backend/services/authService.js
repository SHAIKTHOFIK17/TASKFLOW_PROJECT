const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
const JWT_EXPIRES = '7d';

const register = async ({ name, email, password }) => {
  const [existing] = await pool.execute('SELECT id FROM Users WHERE email = ?', [email]);
  if (existing.length > 0) throw new Error('Email already in use');
  const hashed = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    'INSERT INTO Users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, hashed, 'user']
  );
  const userId = result.insertId;
  const token = jwt.sign({ id: userId, email, name, role: 'user' }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
  return { token, user: { id: userId, name, email, role: 'user' } };
};

const login = async ({ email, password }) => {
  const [rows] = await pool.execute('SELECT * FROM Users WHERE email = ?', [email]);
  if (rows.length === 0) throw new Error('Invalid credentials');
  const user = rows[0];
  if (user.is_active === 0) throw new Error('Account is deactivated. Contact admin.');
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('Invalid credentials');
  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, role: user.role }
  };
};

const getProfile = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email, avatar, role, created_at FROM Users WHERE id = ?',
    [userId]
  );
  if (rows.length === 0) throw new Error('User not found');
  return rows[0];
};

module.exports = { register, login, getProfile };
