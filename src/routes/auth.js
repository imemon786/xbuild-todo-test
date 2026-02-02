const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/user');

const router = express.Router();

const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
];

router.post('/register', registerValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      error: errors.array()[0].msg 
    });
  }

  const { email, password } = req.body;

  try {
    const user = await User.create(email, password);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    if (error.message === 'Email already registered') {
      return res.status(409).json({
        success: false,
        error: 'Email already registered'
      });
    }
    
    if (error.message.includes('Password must')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

module.exports = router;
