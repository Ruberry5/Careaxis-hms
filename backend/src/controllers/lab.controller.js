import { prisma } from "../config/prisma.js";
import { asyncHandler, sendSuccess, sendCreated } from "../utils/index.js";
import { AppError } from "../utils/errors.js";

export const getAllLabTests = asyncHandler(async (req, res) => {
  const tests = await prisma.labTest.findMany({
    orderBy: [{ category: 'asc' }, { name: 'asc' }]
  });
  return sendSuccess(res, tests, "Lab tests fetched");
});

export const getAllLabOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.labOrder.findMany({
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      items: { include: { labTest: true } }
    },
    orderBy: { orderedAt: 'desc' }
  });
  return sendSuccess(res, orders, "Lab orders fetched");
});

export const getLabOrderById = asyncHandler(async (req, res) => {
  const order = await prisma.labOrder.findUnique({
    where: { id: req.params.id },
    include: {
      patient: { select: { firstName: true, lastName: true, mrn: true } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      items: { include: { labTest: true } }
    }
  });
  if (!order) throw new AppError("Lab order not found", 404);
  return sendSuccess(res, order, "Lab order fetched");
});

export const createLabOrder = asyncHandler(async (req, res) => {
  const { patientId, doctorId, appointmentId, notes, testIds } = req.body;
  if (!testIds || testIds.length === 0) {
    throw new AppError("At least one test must be selected", 400);
  }
  const order = await prisma.labOrder.create({
    data: {
      patientId,
      doctorId,
      appointmentId: appointmentId || null,
      notes,
      status: "PENDING",
      items: {
        create: testIds.map(testId => ({ labTestId: testId }))
      }
    },
    include: {
      items: { include: { labTest: true } }
    }
  });
  return sendCreated(res, order, "Lab order created");
});

export const updateLabOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await prisma.labOrder.findUnique({ 
    where: { id: req.params.id } 
  });
  if (!order) throw new AppError("Lab order not found", 404);
  const updated = await prisma.labOrder.update({
    where: { id: req.params.id },
    data: { status }
  });
  return sendSuccess(res, updated, "Lab order status updated");
});

export const enterLabResult = asyncHandler(async (req, res) => {
  const { result, unit, referenceRange, isAbnormal } = req.body;
  const item = await prisma.labOrderItem.findUnique({ 
    where: { id: req.params.itemId } 
  });
  if (!item) throw new AppError("Lab order item not found", 404);
  const updated = await prisma.labOrderItem.update({
    where: { id: req.params.itemId },
    data: {
      result,
      unit,
      referenceRange,
      isAbnormal: isAbnormal || false,
      resultEnteredAt: new Date()
    },
    include: { labTest: true }
  });
  const allItems = await prisma.labOrderItem.findMany({
    where: { labOrderId: item.labOrderId }
  });
  const allCompleted = allItems.every(i => i.result !== null);
  if (allCompleted) {
    await prisma.labOrder.update({
      where: { id: item.labOrderId },
      data: { status: "COMPLETED" }
    });
  }
  return sendSuccess(res, updated, "Result entered");
});
