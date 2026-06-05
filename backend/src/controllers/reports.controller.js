import { prisma } from "../config/prisma.js";
import { sendSuccess } from "../utils/index.js";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const getDashboardKPIs = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [
      totalPatients,
      appointmentsToday,
      revenueThisMonth,
      lowStockAlerts,
      doctorsOnDuty,
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.appointment.count({
        where: {
          scheduledStart: { gte: todayStart, lte: todayEnd }
        }
      }),
      prisma.invoice.aggregate({
        _sum: { totalAmount: true },
        where: {
          createdAt: { gte: monthStart },
          paymentStatus: "PAID"
        }
      }),
      prisma.$queryRaw`
        SELECT COUNT(*) FROM "Inventory" 
        WHERE "stockOnHand" <= "reorderLevel"
      `,
      prisma.doctor.count({
        where: { user: { isActive: true } }
      }),
    ]);

    return sendSuccess(res, {
      totalPatients,
      appointmentsToday,
      revenueThisMonth: revenueThisMonth._sum.totalAmount || 0,
      lowStockAlerts: Number(lowStockAlerts[0].count),
      doctorsOnDuty,
    }, "Dashboard KPIs");
  } catch (err) {
    next(err);
  }
};

export const getRevenueByMonth = async (req, res, next) => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { paymentStatus: "PAID" },
      select: { createdAt: true, totalAmount: true }
    });

    const monthlyTotals = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      monthName: monthNames[i],
      totalRevenue: 0
    }));

    invoices.forEach(inv => {
      const date = new Date(inv.createdAt);
      if (date.getFullYear() === new Date().getFullYear()) {
        const monthIndex = date.getMonth();
        monthlyTotals[monthIndex].totalRevenue += Number(inv.totalAmount) || 0;
      }
    });

    return sendSuccess(res, monthlyTotals, "Revenue by month");
  } catch (err) {
    next(err);
  }
};

export const getAppointmentVolumeByDoctor = async (req, res, next) => {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: true,
        _count: {
          select: { appointments: true }
        }
      }
    });

    const data = doctors.map(doc => ({
      doctorId: doc.id,
      doctorName: `${doc.user.firstName} ${doc.user.lastName}`,
      totalAppointments: doc._count.appointments
    }));

    return sendSuccess(res, data, "Appointment volume by doctor");
  } catch (err) {
    next(err);
  }
};

export const getPatientVisitTrends = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const appointments = await prisma.appointment.findMany({
      where: {
        scheduledStart: { gte: thirtyDaysAgo }
      },
      select: { scheduledStart: true }
    });

    const trendMap = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      trendMap[d.toISOString().slice(0, 10)] = 0;
    }

    appointments.forEach(apt => {
      const dateStr = new Date(apt.scheduledStart).toISOString().slice(0, 10);
      if (trendMap[dateStr] !== undefined) {
        trendMap[dateStr]++;
      }
    });

    const data = Object.keys(trendMap).map(date => ({
      date,
      count: trendMap[date]
    }));

    return sendSuccess(res, data, "Patient visit trends");
  } catch (err) {
    next(err);
  }
};

export const getTopMedicationsDispensed = async (req, res, next) => {
  try {
    const inventory = await prisma.inventory.findMany({
      orderBy: { stockOnHand: 'asc' },
      take: 10,
      include: { medication: true }
    });

    const data = inventory.map(item => ({
      medicationName: item.medication.name,
      quantity: item.stockOnHand
    }));

    return sendSuccess(res, data, "Top medications dispensed");
  } catch (err) {
    next(err);
  }
};

