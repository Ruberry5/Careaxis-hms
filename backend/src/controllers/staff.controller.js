import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendPaginated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllStaff = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);
  
  const [data, total] = await Promise.all([
    prisma.staff.findMany({
      ...prismaQuery,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            isActive: true
          }
        },
        department: true
      }
    }),
    prisma.staff.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Staff fetched");
});

export const getStaffById = asyncHandler(async (req, res, next) => {
  const staff = await prisma.staff.findUnique({
    where: { id: req.params.id },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          isActive: true
        }
      },
      department: true
    }
  });

  if (!staff) throw new AppError("Staff member not found", 404);
  
  return sendSuccess(res, staff, "Staff member fetched");
});

export const createStaff = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, role, title, employeeCode, departmentId } = req.body;

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        firstName,
        lastName,
        email,
        role: role || "RECEPTIONIST",
        isActive: true,
        mustResetPassword: true,
        passwordHash: "$2a$12$development-placeholder-hash"
      }
    });

    const staff = await tx.staff.create({
      data: {
        userId: user.id,
        title,
        employeeCode,
        departmentId
      },
      include: { user: true, department: true }
    });

    return staff;
  });

  return sendCreated(res, result, "Staff member created");
});

export const updateStaff = asyncHandler(async (req, res, next) => {
  const existing = await prisma.staff.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Staff not found", 404);

  const data = await prisma.staff.update({
    where: { id: req.params.id },
    data: req.body,
    include: { user: true, department: true }
  });
  return sendSuccess(res, data, "Staff updated");
});

export const deleteStaff = asyncHandler(async (req, res, next) => {
  const existing = await prisma.staff.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Staff not found", 404);

  await prisma.staff.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllStaff as listResources,
  getStaffById as getResourceById,
  createStaff as createResource,
  updateStaff as updateResource,
  deleteStaff as deleteResource
};
