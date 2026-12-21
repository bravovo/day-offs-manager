import mongoose from "mongoose";
import User from "../schemas/user.schema.ts";
import {
  ErrorExtended,
  type AppError,
  type UserNoRole,
} from "../types/types.ts";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.ts";
import bcrypt from "bcryptjs";
import Team from "../schemas/team.schema.ts";

const DUMMY_PASSWORD_HASH =
  "$2b$12$DqbIOSY1Qh22MqITM4EGyeMlFZY8y37jCaQ40JB1.H8vsfz08D/VS";

export const createUserService = async (user: UserNoRole) => {
  const createdUser = await User.create({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender,
    password: user.password,
    role: "user",
  });

  if (!createdUser) {
    const error: AppError = new Error(
      "Помилка створення користувача"
    ) as AppError;
    error.status = 500;

    throw error;
  }
};

interface LoginProps {
  email: string;
  password: string;
}

export const loginUserService = async (data: LoginProps) => {
  const { email, password } = data;
  const user = await User.findOne({ email });

  if (!user) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);

    const error: AppError = new Error("Невірні дані авторизації") as AppError;
    error.status = 400;

    throw error;
  }

  const match = await (
    user as typeof user & {
      comparePasswords(password: string): Promise<boolean>;
    }
  ).comparePasswords(password);

  if (!match) {
    const error: AppError = new Error("Невірні дані авторизації") as AppError;
    error.status = 400;

    throw error;
  }

  const refreshToken = generateRefreshToken(user.id, user.role);
  const accessToken = generateAccessToken(user.id, user.role);

  if (!accessToken || !refreshToken) {
    const error: AppError = new Error(
      "Генерація токенів доступу не вдалась"
    ) as AppError;
    error.status = 500;

    throw error;
  }

  return {
    status: 200,
    data: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      gender: user.gender || "",
    },
    accessToken,
    refreshToken,
  };
};

export const getCurrentUserService = async (userId: string, teamId?: string) => {
  const user = await User.findById(userId).select(
    "firstName lastName email role gender"
  );

  if (!user) {
    const error: AppError = new Error("Користувача не знайдено") as AppError;
    error.status = 404;
    throw error;
  }

  if (teamId && !mongoose.isValidObjectId(teamId)) {
    throw new ErrorExtended(400, "Ідентифікатор команди невірний");
  }

  const team = await Team.findOne({
    ...(teamId ? { _id: teamId } : {}),
    "members.memberId": userId,
  }).select("_id members");
  const member = team?.members.find(
    (teamMember) => String(teamMember.memberId) === userId
  );

  return {
    user,
    teamId: team?._id.toString(),
    userRole: member?.role ?? null,
  };
};

export const updateCurrentUserService = async (
  userId: string,
  profile: { firstName: string; lastName: string; gender: "male" | "female" | "" }
) => {
  const update =
    profile.gender === ""
      ? {
          $set: {
            firstName: profile.firstName,
            lastName: profile.lastName,
          },
          $unset: { gender: 1 },
        }
      : {
          $set: {
            firstName: profile.firstName,
            lastName: profile.lastName,
            gender: profile.gender,
          },
        };
  const user = await User.findByIdAndUpdate(userId, update, {
    new: true,
    runValidators: true,
  }).select("firstName lastName email role gender");

  if (!user) {
    const error: AppError = new Error("Користувача не знайдено") as AppError;
    error.status = 404;
    throw error;
  }

  return user;
};

export const getCurrentUserRole = async (
  userId: string | undefined,
  teamId?: string
) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ErrorExtended(400, "Ідентифікатор користувача невірний");
  }

  if (teamId && !mongoose.isValidObjectId(teamId)) {
    throw new ErrorExtended(400, "Ідентифікатор команди невірний");
  }

  const team = await Team.findOne({
    ...(teamId ? { _id: teamId } : {}),
    members: {
      $elemMatch: {
        memberId: userId,
      },
    },
  }).populate({
    path: "members.memberId",
    select: "role",
  });

  const member = team?.members.find(
    (member) => member.memberId?._id.toString() === userId
  );

  if (!member) {
    return null;
  }

  return member.role;
};
