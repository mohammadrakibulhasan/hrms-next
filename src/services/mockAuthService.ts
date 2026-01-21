// Fallback mock service for when API is blocked
export const mockAuthService = {
  async login(credentials: { email: string; password: string }) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock validation
    if (credentials.email === 'admin@example.com' && credentials.password === 'password') {
      return {
        user: {
          id: '1',
          name: 'Admin User',
          email: credentials.email
        },
        token: 'mock-jwt-token-' + Date.now()
      };
    }
    
    throw new Error('Invalid credentials');
  },

  async logout() {
    // Mock logout
    await new Promise(resolve => setTimeout(resolve, 500));
  }
};
