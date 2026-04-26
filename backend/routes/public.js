const express = require('express');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2, max: 120 }),
    body('email').isEmail().normalizeEmail(),
    body('message').trim().isLength({ min: 10, max: 4000 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }
      const { name, email, message } = req.body;
      console.log('[Contact — simulated]', { name, email, message: message.slice(0, 200) });
      return res.json({
        success: true,
        message: 'Thank you. Your message has been received. A confirmation would be sent by email in a live deployment (simulated).',
        simulated: true
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: 'Failed to send message' });
    }
  }
);

module.exports = router;
