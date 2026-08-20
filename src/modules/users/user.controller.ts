import type { Request, Response } from "express";

import {
  getUserById,
  listUsers,
  updateUserStatus,
} from "./user.service.js";

import type { UpdateUserStatusInput } from "./user.validation.js";


export async function getMe(
  req: Request,
  res: Response
): Promise<void> {
  
  const userId = req.user!.id;

  const user = await getUserById(userId);

  res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: user,
  });
}


export async function getUsers(
  _req: Request,
  res: Response
): Promise<void> {
  const users = await listUsers();

  res.status(200).json({
    success: true,
    message: "Users fetched successfully",
    data: users,
  });
}


export async function changeUserStatus(
  req: Request<{id:string}>,
  res: Response
): Promise<void> {
  const  {id}  = req.params;

  const input = req.body as UpdateUserStatusInput;

  const user = await updateUserStatus(id, input);

  res.status(200).json({
    success: true,
    message: `User ${
      input.isActive ? "activated" : "deactivated"
    } successfully`,
    data: user,
  });
}