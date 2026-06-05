import { prisma } from "../../config/prisma.js";
import { asyncHandler, buildPrismaQuery, sendCreated, sendNoContent, sendPaginated, sendSuccess } from "../../utils/index.js";
import { AppError } from "../../utils/errors.js";

export const getAllInvoices = asyncHandler(async (req, res, next) => {
  const query = buildPrismaQuery(req.query, {});
  const { paymentStatus, patientId } = req.query;
  const where = { ...query.where };
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (patientId) where.patientId = patientId;

  const [data, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      orderBy: query.orderBy,
      skip: query.skip,
      take: query.take,
      include: {
        patient: true,
        items: true,
        payments: true
      }
    }),
    prisma.invoice.count({ where })
  ]);

  if (data) {
    data.forEach(inv => {
      inv.totalPayments = inv.payments.reduce((acc, p) => acc + Number(p.amount), 0);
    });
  }

  return sendPaginated(res, data, total, query.meta?.page || 1, query.meta?.limit || 10, "Invoices fetched");
});

export const getInvoiceById = asyncHandler(async (req, res, next) => {
  const data = await prisma.invoice.findUnique({
    where: { id: req.params.id },
    include: {
      patient: true,
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      appointment: {
        include: { doctor: { include: { user: true } } }
      }
    }
  });

  if (!data) throw new AppError("Invoice not found", 404);

  if (data.appointment?.doctor?.user?.name) {
    data.appointment.doctor.firstName = data.appointment.doctor.user.name.split(" ")[0] || "";
    data.appointment.doctor.lastName = data.appointment.doctor.user.name.split(" ").slice(1).join(" ") || "";
  }

  return sendSuccess(res, data, "Invoice fetched");
});

export const createInvoice = asyncHandler(async (req, res, next) => {
  const { 
    patientId, appointmentId, subtotal, taxAmount, 
    discountAmount, totalAmount, paymentStatus, 
    dueDate, items 
  } = req.body;

  const invoiceData = {
    patientId,
    subtotal: Number(subtotal) || 0,
    taxAmount: Number(taxAmount) || 0,
    discountAmount: Number(discountAmount) || 0,
    totalAmount: Number(totalAmount) || 0,
    paymentStatus: paymentStatus || "UNPAID",
    items: {
      create: (items || []).map(item => ({
        description: item.description,
        quantity: Number(item.quantity) || 1,
        unitPrice: Number(item.unitPrice) || 0,
        amount: Number(item.amount) || 0
      }))
    }
  };

  if (appointmentId) invoiceData.appointmentId = appointmentId;
  if (dueDate) invoiceData.dueDate = new Date(dueDate);

  const data = await prisma.invoice.create({ data: invoiceData });
  return sendCreated(res, data, "Invoice created");
});

export const updateInvoice = asyncHandler(async (req, res, next) => {
  const existing = await prisma.invoice.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Invoice not found", 404);

  if (existing.paymentStatus === "PAID") {
    throw new AppError("Cannot modify a paid invoice", 400);
  }

  const data = await prisma.invoice.update({
    where: { id: req.params.id },
    data: req.body
  });
  return sendSuccess(res, data, "Invoice updated");
});

export const deleteInvoice = asyncHandler(async (req, res, next) => {
  const existing = await prisma.invoice.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError("Invoice not found", 404);

  await prisma.invoice.delete({ where: { id: req.params.id } });
  return sendNoContent(res);
});

export {
  getAllInvoices as listResources,
  getInvoiceById as getResourceById,
  createInvoice as createResource,
  updateInvoice as updateResource,
  deleteInvoice as deleteResource
};

export const recordPayment = asyncHandler(async (req, res, next) => {
  const { amount, method, transactionRef } = req.body;
  const invoice = await prisma.invoice.findUnique({
    where: { id: req.params.id },
    include: { payments: true }
  });
  if (!invoice) throw new AppError("Invoice not found", 404);
  if (invoice.paymentStatus === "PAID") {
    throw new AppError("Invoice is already fully paid", 400);
  }

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      amount: Number(amount),
      method,
      transactionRef: transactionRef || null,
      paidAt: new Date()
    }
  });

  const totalPaid = invoice.payments.reduce((sum, p) => 
    sum + Number(p.amount), 0) + Number(amount);
  
  let newStatus = "UNPAID";
  if (totalPaid >= Number(invoice.totalAmount)) {
    newStatus = "PAID";
  } else if (totalPaid > 0) {
    newStatus = "PARTIAL";
  }

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { paymentStatus: newStatus }
  });

  return sendCreated(res, payment, "Payment recorded");
});
