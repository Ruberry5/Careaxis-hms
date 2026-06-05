import { prisma } from "../../config/prisma.js";
import { asyncHandler, buildPrismaQuery, sendCreated, sendPaginated, sendSuccess } from "../../utils/index.js";
import { AppError } from "../../utils/errors.js";

export const getAllInventory = asyncHandler(async (req, res, next) => {
  const query = buildPrismaQuery(req.query, {
    // Nested where on medication name
    searchFields: ["medication.name"]
  });

  const [data, total] = await Promise.all([
    prisma.inventory.findMany({
      where: query.where,
      orderBy: query.orderBy,
      skip: query.skip,
      take: query.take,
      include: {
        medication: {
          select: { name: true, description: true } // unit is not in schema
        }
      }
    }),
    prisma.inventory.count({ where: query.where })
  ]);

  if (data) {
    data.forEach(inv => {
      inv.isLowStock = inv.stockOnHand <= inv.reorderLevel;
    });
  }

  return sendPaginated(res, data, total, query.meta?.page || 1, query.meta?.limit || 10, "Inventory fetched");
});

export const getInventoryById = asyncHandler(async (req, res, next) => {
  const data = await prisma.inventory.findUnique({
    where: { id: req.params.id },
    include: { medication: true }
  });

  if (!data) throw new AppError("Inventory not found", 404);

  return sendSuccess(res, data, "Inventory fetched");
});

export const updateInventory = asyncHandler(async (req, res, next) => {
  const existing = await prisma.inventory.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Inventory item not found", 404);

  const { quantity, reorderLevel, expiryDate } = req.body;

  const updateData = {
    stockOnHand: quantity !== undefined ? quantity : existing.stockOnHand,
    reorderLevel: reorderLevel !== undefined ? reorderLevel : existing.reorderLevel
  };

  if (expiryDate !== undefined) {
    updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
  }

  const data = await prisma.inventory.update({
    where: { id: req.params.id },
    data: updateData
  });

  return sendSuccess(res, data, "Inventory updated");
});

export const getLowStockAlerts = asyncHandler(async (req, res, next) => {
  // Prisma does not easily support comparing two fields in findMany without raw query,
  // so we fetch all and filter in memory, or we can use $queryRaw if needed.
  // We'll fetch all and filter since inventory is typically limited in size.
  const allInventory = await prisma.inventory.findMany({
    include: { medication: { select: { name: true, description: true } } },
    orderBy: { stockOnHand: "asc" }
  });

  const lowStock = allInventory.filter(inv => inv.stockOnHand <= inv.reorderLevel);

  return sendSuccess(res, { alerts: lowStock, count: lowStock.length }, "Low stock alerts fetched");
});

export const getExpiryAlerts = asyncHandler(async (req, res, next) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  thirtyDaysFromNow.setHours(23, 59, 59, 999);

  const data = await prisma.inventory.findMany({
    where: {
      expiryDate: {
        not: null,
        gt: today,
        lte: thirtyDaysFromNow
      }
    },
    include: {
      medication: {
        select: { name: true, description: true }
      }
    },
    orderBy: { expiryDate: "asc" }
  });

  return sendSuccess(res, { array: data, count: data.length }, "Expiry alerts fetched");
});

export const createInventory = asyncHandler(async (req, res, next) => {
  const data = await prisma.inventory.create({ data: req.body });
  return sendCreated(res, data, "Inventory item created");
});

export const deleteInventory = asyncHandler(async (req, res, next) => {
  const existing = await prisma.inventory.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Inventory item not found", 404);

  await prisma.inventory.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllInventory as listResources,
  getInventoryById as getResourceById,
  createInventory as createResource,
  updateInventory as updateResource,
  deleteInventory as deleteResource
};
