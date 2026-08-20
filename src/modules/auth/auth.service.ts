import { AppError } from "../../common/errors/AppError.js";
import { AuthenticatedUser, AuthResponse } from "./auth.types.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../../common/utils/jwt.js";
import {
  comparePassword,
  hashPassword,
} from "../../common/utils/password.js";
import { User } from "../users/user.model.js";
import { RefreshToken } from "./refreshToken.model.js";
import type {
  LoginInput,
  RegisterInput,
} from "./auth.validation.js";
import { hashToken } from "../../common/utils/token.js";

function sanitizeUser(
  user: {
    _id: unknown;
    name: string;
    email: string;
    role: AuthenticatedUser["role"];
    isActive: boolean;
  }
): AuthenticatedUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

async function createRefreshToken(
  userId: string
): Promise<string> {
  const refreshToken = generateRefreshToken(
    userId,
    
  );

  const tokenHash = hashToken(refreshToken);

  const expiresAt = new Date(
    Date.now() +
      7 * 24 * 60 * 60 * 1000
  );

  await RefreshToken.create({
    userId,
    tokenHash,
    expiresAt,
  });

  return refreshToken;
}

export async function registerUser(
  input: RegisterInput
): Promise<AuthResponse > {
  const existingUser = await User.findOne({
    email: input.email,
  });

  if (existingUser) {
    throw new AppError(
      "Email is already registered",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const passwordHash = await hashPassword(
    input.password
  );

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: passwordHash,
    role: "customer",
    isActive: true,
  });

  const accessToken = generateAccessToken(
    String(user._id),
    user.role
  );
  const refreshToken=await createRefreshToken(String(user._id))
  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken
  };
}

export async function loginUser(
  input: LoginInput
): Promise<AuthResponse> {
  const user = await User.findOne({
    email: input.email,
  }).select("+password");

  if (!user) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account has been deactivated",
      403,
      "ACCOUNT_DEACTIVATED"
    );
  }

  const isPasswordValid = await comparePassword(
    input.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const accessToken = generateAccessToken(
    String(user._id),
    user.role
  );
  const refreshToken=await createRefreshToken(String(user._id))
  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

export async function refreshAccessToken(
  refreshToken: string
) {
  let payload: {
    userId: string;
   
  };

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(
      "Invalid or expired refresh token",
      401,
      "INVALID_REFRESH_TOKEN"
    );
  }

  const tokenHash = hashToken(refreshToken);

  const storedToken = await RefreshToken.findOne({
    tokenHash,
  });

  if (!storedToken) {
    throw new AppError(
      "Refresh token is invalid or has been revoked",
      401,
      "REFRESH_TOKEN_REVOKED"
    );
  }

  if (storedToken.expiresAt < new Date()) {
    await RefreshToken.deleteOne({
      _id: storedToken._id,
    });

    throw new AppError(
      "Refresh token has expired",
      401,
      "REFRESH_TOKEN_EXPIRED"
    );
  }

  if (
    storedToken.userId.toString() !==
    payload.userId
  ) {
    throw new AppError(
      "Invalid refresh token",
      401,
      "INVALID_REFRESH_TOKEN"
    );
  }

  const user = await User.findById(
    payload.userId
  );

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Your account has been deactivated",
      403,
      "ACCOUNT_DEACTIVATED"
    );
  }

  // Generate new access token
  const accessToken = generateAccessToken(
    String(user._id),
    user.role
  );

  // Rotate refresh token
  const newRefreshToken = generateRefreshToken(
    String(user._id),
   
  );

  const newTokenHash =
    hashToken(newRefreshToken);

  const expiresAt = new Date(
    Date.now() +
      7 * 24 * 60 * 60 * 1000
  );

  await RefreshToken.deleteOne({
    _id: storedToken._id,
  });

  await RefreshToken.create({
    userId: user._id,
    tokenHash: newTokenHash,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}
export async function revokeRefreshToken(
  refreshToken: string
): Promise<void> {
  const tokenHash = hashToken(refreshToken);

  await RefreshToken.deleteOne({
    tokenHash,
  });
}