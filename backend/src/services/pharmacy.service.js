import { PrescriptionStatus } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { createBadRequestError, createConflictError, createNotFoundError } from "../utils/errors.js";

export const dispensePrescription = async (prescriptionId) => {
  return prisma.$transaction(async (tx) => {
    const prescription = await tx.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        items: {
          include: {
            medication: {
              include: { inventory: true },
            },
          },
        },
      },
    });

    if (!prescription) {
      throw createNotFoundError("Prescription not found");
    }

    if (prescription.status !== PrescriptionStatus.ISSUED) {
      throw createConflictError("Only issued prescriptions can be dispensed");
    }

    if (!prescription.items.length) {
      throw createBadRequestError("Prescription has no medication items");
    }

    for (const item of prescription.items) {
      const inventory = item.medication.inventory;
      if (!inventory) {
        throw createConflictError(`Inventory record missing for medication: ${item.medication.name}`);
      }
      if (inventory.stockOnHand < item.quantity) {
        throw createConflictError(`Insufficient stock for medication: ${item.medication.name}`);
      }
    }

    for (const item of prescription.items) {
      await tx.inventory.update({
        where: { medicationId: item.medicationId },
        data: {
          stockOnHand: {
            decrement: item.quantity,
          },
        },
      });
    }

    const updatedPrescription = await tx.prescription.update({
      where: { id: prescriptionId },
      data: {
        status: PrescriptionStatus.DISPENSED,
        dispensedAt: new Date(),
      },
    });

    return updatedPrescription;
  });
};
