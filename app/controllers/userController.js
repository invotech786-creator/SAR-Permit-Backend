import User from '../models/User.js';
import UserService from '../services/userService.js';
import asyncHandler from '../utils/asyncHandler.js';
const userService = new UserService();


export const getAllUsers = asyncHandler(async (req, res) => {
  const result = await userService.getAllUsersService(req);
  res.status(200).json({ success: true, data: result });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserByIdService(req);
  if (!user) {
    return res.status(404).json({ success: false, message: req.__('messages.user_not_found') });
  }
  res.status(200).json({ success: true, data: { user } });
});

export const addUser = asyncHandler(async (req, res) => {
  const newUser = await userService.addUserService(req);
  res.status(201).json({
    success: true,
    message: req.__('messages.record_created_successfully', { record: req.__('model.user') }),
    data: newUser
  });
})

export const updateUser = asyncHandler(async (req, res) => {
  const updatedUser = await userService.updateUserService(req);
  if (!updatedUser) {
    return res.status(404).json({ success: false, message: req.__('messages.user_not_found') });
  }
  res.status(200).json({
    success: true,
    message: req.__('messages.record_updated_successfully', { record: req.__('model.user') }),
    data: updatedUser
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  req.params.id = req.user.userId;
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new Error(req.__('messages.user_not_found'));
  }
  req.body.roleId = user.roleId;

  const updatedUser = await userService.updateUserService(req);
  if (!updatedUser) {
    return res.status(404).json({ success: false, message: req.__('messages.user_not_found') });
  }
  res.status(200).json({
    success: true,
    message: req.__('messages.record_updated_successfully', { record: req.__('model.user') }),
    data: updatedUser
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const result = await userService.deleteOne(req);
  res.json(result);
});

export const deleteUsers = asyncHandler(async (req, res) => {
  const result = await userService.deleteBulk(req);
  res.json(result);
});


export const toggleUsersActivity = asyncHandler(async (req, res) => {
  const result = await userService.toggleBulkStatus(req);
  res.json(result);
});
