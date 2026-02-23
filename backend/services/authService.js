const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthService {
  constructor() {
    this.users = new Map();
    this.refreshTokens = new Map();
    this.JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    this.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';

    // Create default admin user
    this.createDefaultAdmin();
  }

  async createDefaultAdmin() {
    const adminEmail = 'admin@canary.com';
    if (!this.getUserByEmail(adminEmail)) {
      const admin = new User({
        email: adminEmail,
        password: 'admin123',
        name: 'Admin User',
        role: 'admin'
      });
      await admin.hashPassword();
      this.users.set(admin.id, admin);
      console.log('✅ Default admin created: admin@canary.com / admin123');
    }
  }

  async register(userData) {
    // Check if user already exists
    if (this.getUserByEmail(userData.email)) {
      throw new Error('User already exists with this email');
    }

    const user = new User(userData);
    await user.hashPassword();
    this.users.set(user.id, user);

    return this.generateTokens(user);
  }

  async login(email, password) {
    const user = this.getUserByEmail(email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    const isValidPassword = await user.comparePassword(password);

    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    user.lastLogin = new Date();

    return this.generateTokens(user);
  }

  generateTokens(user) {
    const accessToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      this.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      this.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    this.refreshTokens.set(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: user.toJSON()
    };
  }

  async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, this.JWT_REFRESH_SECRET);
      const user = this.users.get(decoded.id);

      if (!user || this.refreshTokens.get(user.id) !== refreshToken) {
        throw new Error('Invalid refresh token');
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, this.JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  getUserByEmail(email) {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  getUserById(id) {
    return this.users.get(id);
  }

  getAllUsers() {
    return Array.from(this.users.values()).map(u => u.toJSON());
  }

  async updateUser(id, updates) {
    const user = this.users.get(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (updates.password) {
      user.password = updates.password;
      await user.hashPassword();
    }

    if (updates.name) user.name = updates.name;
    if (updates.avatar) user.avatar = updates.avatar;
    if (updates.role) user.role = updates.role;
    if (updates.isActive !== undefined) user.isActive = updates.isActive;

    return user.toJSON();
  }

  deleteUser(id) {
    this.refreshTokens.delete(id);
    return this.users.delete(id);
  }

  logout(userId) {
    this.refreshTokens.delete(userId);
    return true;
  }
}

module.exports = AuthService;
