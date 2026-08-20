import type { RequestHandler } from "express";
import { asyncHandler } from "../../common/utils/asyncHandler.js";
import { loginUser, refreshAccessToken, registerUser, revokeRefreshToken } from "./auth.service.js";
import {
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from "../../common/constants/cookies.js";
import { AppError } from "../../common/errors/AppError.js";

export const register: RequestHandler = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body);
  res.cookie(
    REFRESH_TOKEN_COOKIE,
    result.refreshToken,
    refreshTokenCookieOptions,
  );

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user:result.user,
      accessToken:result.accessToken,
    }
  });
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  const result = await loginUser(req.body);

  res.cookie(
      REFRESH_TOKEN_COOKIE,
      result.refreshToken,
      refreshTokenCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
});
export const refresh: RequestHandler =
  asyncHandler(async (req, res) => {
    const refreshToken =
      req.cookies.refreshToken;

    if (!refreshToken) {
      throw new AppError(
        "Refresh token is missing",
        401,
        "REFRESH_TOKEN_MISSING"
      );
    }

    const result =
      await refreshAccessToken(refreshToken);

    res.cookie(
      REFRESH_TOKEN_COOKIE,
      result.refreshToken,
      refreshTokenCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  });
  export const logout: RequestHandler =
  asyncHandler(async (req, res) => {
    const refreshToken =
      req.cookies.refreshToken;

    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }

    res.clearCookie(
      REFRESH_TOKEN_COOKIE,
      refreshTokenCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  });