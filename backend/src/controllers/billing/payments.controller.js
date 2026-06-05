import { prisma } from "../../config/prisma.js";
import { asyncHandler, buildPrismaQuery, sendCreated, sendPaginated, sendSuccess } from "../../utils/index.js";
import { AppError } from "../../utils/errors.js";

export const createPayment = asyncHandler(async (req, res, next) => {
  const invoice = await prisma.invoice.findUnique({
    where: { id: req.body.invoiceId },
    include: { items: true, payments: true }
  });

  if (!invoice) throw new AppError("Invoice not found", 404);
  if (invoice.paymentStatus === "PAID") {
    throw new AppError("Invoice is already fully paid", 400);
  }

  const payment = await prisma.payment.create({ data: req.body });

  const totalPaid = invoice.payments.reduce((acc, p) => acc + Number(p.amount), 0) + Number(req.body.amount);
  const invoiceTotal = invoice.items.reduce((acc, item) => acc + Number(item.amount), 0);

  let newStatus = invoice.paymentStatus;
  if (totalPaid >= invoiceTotal) {
    newStatus = "PAID";
  } else if (totalPaid > 0) {
    newStatus = "PARTIAL";
  }

  const updatedInvoice = await prisma.invoice.update({
    where: { id: invoice.id },
    data: { paymentStatus: newStatus }
  });

  return sendCreated(res, { payment, updatedInvoice }, "Payment created");
});

export const getAllPayments = asyncHandler(async (req, res, next) => {
  const query = buildPrismaQuery(req.query, {});
  
  const [data, total] = await Promise.all([
    prisma.payment.findMany({
      where: query.where,
      orderBy: query.orderBy,
      skip: query.skip,
      take: query.take,
      include: {
        invoice: { include: { patient: true } }
      }
    }),
    prisma.payment.count({ where: query.where })
  ]);

  return sendPaginated(res, data, total, query.meta?.page || 1, query.meta?.limit || 10, "Payments fetched");
});

export const getPaymentById = asyncHandler(async (req, res, next) => {
  const data = await prisma.payment.findUnique({
    where: { id: req.params.id },
    include: { invoice: { include: { patient: true } } }
  });

  if (!data) throw new AppError("Payment not found", 404);

  return sendSuccess(res, data, "Payment fetched");
});

export const updatePayment = asyncHandler(async (req, res, next) => {
  const data = await prisma.payment.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Payment updated");
});

export const deletePayment = asyncHandler(async (req, res, next) => {
  const existing = await prisma.payment.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Payment not found", 404);

  await prisma.payment.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export { 
  createPayment as createResource, 
  getAllPayments as listResources,
  getPaymentById as getResourceById,
  updatePayment as updateResource,
  deletePayment as deleteResource
};
