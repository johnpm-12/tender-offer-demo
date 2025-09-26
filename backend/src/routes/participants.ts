import express from 'express';
import { pool } from '../config/database';
import { requireAuth } from '../middleware/auth';
import { mockKYCService, mockDocuSignService } from '../services/mockKYC';

const router = express.Router();

router.post('/:dealId/join', requireAuth, async (req, res) => {
  const { participantType, sharesOffered, sharesRequested } = req.body;
  
  try {
    const result = await pool.query(
      'INSERT INTO participants (deal_id, user_id, participant_type, shares_offered, shares_requested) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.params.dealId, req.session.userId, participantType, sharesOffered, sharesRequested]
    );
    
    // Trigger mock KYC process
    const participant = result.rows[0];
    setTimeout(async () => {
      const kycResult = await mockKYCService.verifyUser(req.session.userId!);
      await pool.query(
        'UPDATE participants SET kyc_status = $1 WHERE id = $2',
        [kycResult.status, participant.id]
      );
    }, 2000);
    
    res.json(participant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to join deal' });
  }
});

router.get('/deal/:dealId', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT p.*, u.first_name, u.last_name, u.email FROM participants p JOIN users u ON p.user_id = u.id WHERE p.deal_id = $1',
      [req.params.dealId]
    );
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

router.get('/my-participations', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT p.*, d.name as deal_name, d.status as deal_status FROM participants p JOIN deals d ON p.deal_id = d.id WHERE p.user_id = $1',
      [req.session.userId]
    );
    
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch participations' });
  }
});

export default router;
