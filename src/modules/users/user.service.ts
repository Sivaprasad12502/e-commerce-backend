import { AppError } from "../../common/errors/AppError.js";
import { User } from "./user.model.js";
import type { UpdateUserStatusInput } from "./user.validation.js";

export async function getUserById(
  userId: string
) {
  const user = await User.findById(userId).select(
    "-password"
  );

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
}

export async function listUsers() {
  return User.find()
    .select("-password")
    .sort({ createdAt: -1 });
}

export async function updateUserStatus(
  userId: string,
  input: UpdateUserStatusInput
) {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      isActive: input.isActive,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
}