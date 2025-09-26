import express from 'express';
import { pool } from '../config/database';
import { requireAuth, requireRole } from '../middleware/auth';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM deals ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deals' });
  }
});

router.post('/', requireAuth, requireRole(['admin']), async (req, res) => {
  const { name, description, launchDate, closeDate, pricingMechanism, pricePerShare, tokenSupplyCap } = req.body;
  
  try {
    const result = await pool.query(
      'INSERT INTO deals (name, description, launch_date, close_date, pricing_mechanism, price_per_share, token_supply_cap, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [name, description, launchDate, closeDate, pricingMechanism, pricePerShare, tokenSupplyCap, req.session.userId]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create deal' });
  }
});

router.put('/:id/status', requireAuth, requireRole(['admin']), async (req, res) => {
  const { status } = req.body;
  
  try {
    const result = await pool.query(
      'UPDATE deals SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update deal status' });
  }
});

export default router;
