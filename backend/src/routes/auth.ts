import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../config/database';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user || !await bcrypt.compare(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    req.session.userId = user.id;
    req.session.userRole = user.role;
    
    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/register', async (req, res) => {
  const { email, password, role, firstName, lastName, company } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, role, first_name, last_name, company) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, role, first_name, last_name',
      [email, hashedPassword, role, firstName, lastName, company]
    );
    
    const user = result.rows[0];
    req.session.userId = user.id;
    req.session.userRole = user.role;
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out successfully' });
  });
});

export default router;
