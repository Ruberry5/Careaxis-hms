import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendPaginated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllUsers = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);
  
  const [data, total] = await Promise.all([
    prisma.user.findMany({
      ...prismaQuery,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    }),
    prisma.user.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Users fetched");
});

export const getUserById = asyncHandler(async (req, res, next) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user) throw new AppError("User not found", 404);
  
  return sendSuccess(res, user, "User fetched");
});

export const createUser = asyncHandler(async (req, res, next) => {
  const { email, password, firstName, lastName, role } = req.body;
  
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError("Email already in use", 409);

  const hashedPassword = await bcrypt.hash(password || "Default@123", 10);

  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      passwordHash: hashedPassword,
      role,
      isActive: true,
      mustResetPassword: false
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isActive: true
    }
  });

  return sendCreated(res, user, "User created");
});

export const updateUser = asyncHandler(async (req, res, next) => {
  const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("User not found", 404);

  const payload = { ...req.body };
  if (payload.password) {
    payload.passwordHash = await bcrypt.hash(payload.password, 10);
    delete payload.password;
  }
  
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: payload,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      isActive: true
    }
  });

  return sendSuccess(res, user, "User updated");
});

export const deleteUser = asyncHandler(async (req, res, next) => {
  const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("User not found", 404);

  await prisma.user.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllUsers as listResources,
  getUserById as getResourceById,
  createUser as createResource,
  updateUser as updateResource,
  deleteUser as deleteResource
};

