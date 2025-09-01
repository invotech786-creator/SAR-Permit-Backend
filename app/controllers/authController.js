import AuthService from '../services/authService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // Validate username and password
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !username.trim() ||
    !password.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: req.__('messages.valid_user_name_and_password_are_required')
    });
  }

  const result = await AuthService.loginUser(req);

  res.status(200).json({
    success: true,
    message: req.__('messages.login_successful'),
    data: result
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await AuthService.getUserById(req.user.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: req.__('messages.user_not_found')
    });
  }

  res.status(200).json({
    success: true,
    data: {
      user: user
    }
  });
});