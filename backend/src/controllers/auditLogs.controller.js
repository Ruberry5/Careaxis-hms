import { prisma } from "../config/prisma.js";
import { asyncHandler, sendPaginated, sendSuccess, sendCreated, sendNoContent } from "../utils/index.js";
import { AppError } from "../utils/errors.js";
import { buildPrismaQuery } from "../utils/queryBuilder.js";

export const getAllAuditLogs = asyncHandler(async (req, res, next) => {
  const { meta, ...prismaQuery } = buildPrismaQuery(req.query);

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      ...prismaQuery,
      orderBy: { createdAt: 'desc' },
      include: { 
        actor: { 
          select: { firstName: true, lastName: true, email: true } 
        } 
      }
    }),
    prisma.auditLog.count({ where: prismaQuery.where })
  ]);

  return sendPaginated(res, data, total, meta.page, meta.limit, "Audit logs fetched");
});

export const getAuditLogById = asyncHandler(async (req, res, next) => {
  const log = await prisma.auditLog.findUnique({
    where: { id: req.params.id },
    include: { 
      actor: { 
        select: { firstName: true, lastName: true, email: true } 
      } 
    }
  });

  if (!log) throw new AppError("Audit log not found", 404);

  return sendSuccess(res, log, "Audit log fetched");
});

export const createAuditLog = asyncHandler(async (req, res, next) => {
  const data = await prisma.auditLog.create({ data: req.body });
  return sendCreated(res, data, "Audit log created");
});

export const updateAuditLog = asyncHandler(async (req, res, next) => {
  const data = await prisma.auditLog.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Audit log updated");
});

export const deleteAuditLog = asyncHandler(async (req, res, next) => {
  await prisma.auditLog.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllAuditLogs as listResources,
  getAuditLogById as getResourceById,
  createAuditLog as createResource,
  updateAuditLog as updateResource,
  deleteAuditLog as deleteResource
};
