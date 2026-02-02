const bcrypt = require('bcrypt');
const { getDb } = require('../db');

const SALT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;

class User {
  static async create(email, password) {
    const normalizedEmail = email.toLowerCase().trim();
    
    const passwordValidation = this.validatePassword(password);
    if (!passwordValidation.valid) {
      throw new Error(passwordValidation.message);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    
    const db = getDb();
    const stmt = db.prepare(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)'
    );
    
    try {
      const result = stmt.run(normalizedEmail, passwordHash);
      return {
        id: result.lastInsertRowid,
        email: normalizedEmail,
        created_at: new Date().toISOString()
      };
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || 
          error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Email already registered');
      }
      throw error;
    }
  }

  static findByEmail(email) {
    const db = getDb();
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email.toLowerCase().trim());
  }

  static validatePassword(password) {
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      return { 
        valid: false, 
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` 
      };
    }
    
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasUppercase || !hasLowercase || !hasNumber) {
      return { 
        valid: false, 
        message: 'Password must contain uppercase, lowercase, and number' 
      };
    }
    
    return { valid: true };
  }

  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

module.exports = User;
