import TokenService from '../services/TokenService.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: req.__('messages.access_token_required') || 'Access token required'
      });
    }

    // Verify JWT token
    const decoded = TokenService.verifyToken(token);

    // Check if token is still active (not revoked and within activity window)
    const isActive = await TokenService.isTokenActive(token);
    
    if (!isActive) {
      return res.status(401).json({
        success: false,
        message: req.__('messages.token_expired_or_revoked')
      });
    }

    // Update token activity (extend expiration)
    await TokenService.updateTokenActivity(token);

    // Attach user info to request
    req.user = decoded;
    req.token = token;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: req.__('messages.unauthorized_access')
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: req.__('messages.server_error') || 'Internal server error'
    });
  }
};