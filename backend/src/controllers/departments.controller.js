import { prisma } from "../config/prisma.js";
import { asyncHandler, sendCreated, sendSuccess, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";

export const getAllDepartments = asyncHandler(async (req, res, next) => {
  const data = await prisma.department.findMany({
    include: {
      _count: {
        select: { doctors: true }
      }
    },
    orderBy: { name: "asc" }
  });
  return sendSuccess(res, data, "Departments fetched");
});

export const getDepartmentById = asyncHandler(async (req, res, next) => {
  const data = await prisma.department.findUnique({
    where: { id: req.params.id },
    include: {
      doctors: {
        include: { user: true }
      }
    }
  });

  if (!data) throw new AppError("Department not found", 404);

  // Map user names if needed
  if (data.doctors) {
    data.doctors.forEach(doc => {
      if (doc.user?.name) {
        doc.firstName = doc.user.name.split(" ")[0] || "";
        doc.lastName = doc.user.name.split(" ").slice(1).join(" ") || "";
      }
    });
  }

  return sendSuccess(res, data, "Department fetched");
});

export const createDepartment = asyncHandler(async (req, res, next) => {
  const data = await prisma.department.create({ data: req.body });
  return sendCreated(res, data, "Department created");
});

export const updateDepartment = asyncHandler(async (req, res, next) => {
  const existing = await prisma.department.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Department not found", 404);

  const data = await prisma.department.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Department updated");
});

export const deleteDepartment = asyncHandler(async (req, res, next) => {
  const existing = await prisma.department.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Department not found", 404);

  const count = await prisma.doctor.count({ where: { departmentId: req.params.id } });
  if (count > 0) {
    throw new AppError("Cannot delete department with assigned doctors", 400);
  }

  await prisma.department.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllDepartments as listResources,
  getDepartmentById as getResourceById,
  createDepartment as createResource,
  updateDepartment as updateResource,
  deleteDepartment as deleteResource
};
