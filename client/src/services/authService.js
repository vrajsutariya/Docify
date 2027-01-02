import api from './api';

export const authService = {
  /**
   * Log in user with email and password
   */
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response;
  },

  /**
   * Send OTP to email before completing registration
   */
  async sendRegisterOtp(data) {
    const response = await api.post('/auth/register/send-otp', data);
    return response;
  },

  /**
   * Register a new user account (with OTP)
   */
  async register(data) {
    const response = await api.post('/auth/register', data);
    return response;
  },

  /**
   * Initialize guest session without credentials.
   * Passes previousGuestToken if replacing an existing guest account so the server deletes it.
   */
  async guestLogin(previousGuestToken = null) {
    try {
      const response = await api.post('/auth/guest', {
        ...(previousGuestToken ? { previousGuestToken } : {}),
      });
      return response;
    } catch (err) {
      console.warn('[authService] Guest API endpoint unavailable, using offline guest session', err);
      return {
        success: true,
        data: {
          user: {
            _id: 'guest_demo_user',
            name: 'Guest Explorer',
            email: 'guest@docify.demo',
            isGuest: true,
            role: 'user',
            preferredLanguage: 'en',
            theme: 'dark',
          },
          token: 'guest_demo_token_' + Date.now(),
        },
      };
    }
  },

  /**
   * Permanently remove a guest account & its uploaded files/records on the server.
   * Uses fetch keepalive so it completes reliably even during navigation/logout.
   */
  cleanupGuest(guestToken) {
    if (!guestToken || guestToken.startsWith('guest_demo_token')) return;
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    try {
      fetch(`${baseUrl}/auth/guest/cleanup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guestToken}`,
        },
        body: JSON.stringify({ token: guestToken }),
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  },

  /**
   * Get current authenticated user profile
   */
  async getMe() {
    const response = await api.get('/auth/me');
    return response;
  },

  /**
   * Update user preferences (language, theme)
   */
  async updatePreferences(preferences) {
    const response = await api.put('/auth/preferences', preferences);
    return response;
  },

  /**
   * Update user display name
   */
  async updateProfile(name) {
    const response = await api.put('/auth/profile', { name });
    return response;
  },

  /**
   * Change user password
   */
  async changePassword(currentPassword, newPassword) {
    const response = await api.put('/auth/password', { currentPassword, newPassword });
    return response;
  },

  /**
   * Send OTP to email for Forgot Password
   */
  async sendForgotPasswordOtp(email) {
    const response = await api.post('/auth/forgot-password/send-otp', { email });
    return response;
  },

  /**
   * Verify OTP for Forgot Password
   */
  async verifyForgotPasswordOtp(email, otp) {
    const response = await api.post('/auth/forgot-password/verify-otp', { email, otp });
    return response;
  },

  /**
   * Reset user password via Forgot Password (after OTP verification)
   */
  async forgotPassword(email, newPassword, confirmPassword) {
    const response = await api.post('/auth/forgot-password', {
      email,
      newPassword,
      confirmPassword,
    });
    return response;
  },

  /**
   * Logout helper (clears tokens from storage)
   */
  logout() {
    localStorage.removeItem('docify_token');
    localStorage.removeItem('docify_user');
  },
};

export default authService;
