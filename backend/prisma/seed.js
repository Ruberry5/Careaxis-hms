import bcrypt from "bcryptjs";
import { PrismaClient, AppointmentStatus, PaymentStatus, PrescriptionStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const makeWeekdaySchedule = () => [
  { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
  { dayOfWeek: 2, startTime: "09:00", endTime: "17:00" },
  { dayOfWeek: 3, startTime: "09:00", endTime: "17:00" },
  { dayOfWeek: 4, startTime: "09:00", endTime: "17:00" },
  { dayOfWeek: 5, startTime: "09:00", endTime: "17:00" },
];

async function main() {
  console.log("[seed] Seeding departments...");
  const departmentsData = [
    { name: "Emergency", description: "Emergency care and triage" },
    { name: "Cardiology", description: "Heart and vascular treatment" },
    { name: "Pediatrics", description: "Child healthcare services" },
    { name: "Orthopedics", description: "Bones and musculoskeletal care" },
    { name: "Pharmacy", description: "Medication dispensing and stock" },
  ];

  const departments = {};
  for (const dep of departmentsData) {
    const created = await prisma.department.upsert({
      where: { name: dep.name },
      update: dep,
      create: dep,
    });
    departments[dep.name] = created;
  }

  console.log("[seed] Seeding doctors...");
  const doctorDefinitions = [
    { firstName: "Amelia", lastName: "Hart", email: "doctor.amelia@hms.local", specialization: "Emergency Medicine", licenseNumber: "LIC-EM-1001", fee: 120, department: "Emergency" },
    { firstName: "Ravi", lastName: "Sharma", email: "doctor.ravi@hms.local", specialization: "Interventional Cardiology", licenseNumber: "LIC-CD-1002", fee: 180, department: "Cardiology" },
    { firstName: "Nora", lastName: "Iqbal", email: "doctor.nora@hms.local", specialization: "Pediatric Medicine", licenseNumber: "LIC-PD-1003", fee: 90, department: "Pediatrics" },
    { firstName: "Lucas", lastName: "Meyer", email: "doctor.lucas@hms.local", specialization: "Orthopedic Surgery", licenseNumber: "LIC-OR-1004", fee: 160, department: "Orthopedics" },
    { firstName: "Eva", lastName: "Kim", email: "doctor.eva@hms.local", specialization: "Cardiac Imaging", licenseNumber: "LIC-CD-1005", fee: 140, department: "Cardiology" },
    { firstName: "Sofia", lastName: "Nguyen", email: "doctor.sofia@hms.local", specialization: "Emergency Trauma", licenseNumber: "LIC-EM-1006", fee: 150, department: "Emergency" },
  ];

  const passwordHash = await bcrypt.hash("Password123!", 10);
  const doctors = [];

  for (const doc of doctorDefinitions) {
    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: { firstName: doc.firstName, lastName: doc.lastName, role: UserRole.DOCTOR, passwordHash },
      create: {
        firstName: doc.firstName,
        lastName: doc.lastName,
        email: doc.email,
        passwordHash,
        role: UserRole.DOCTOR,
      },
    });

    const doctor = await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {
        departmentId: departments[doc.department].id,
        specialization: doc.specialization,
        licenseNumber: doc.licenseNumber,
        consultationFee: doc.fee,
      },
      create: {
        userId: user.id,
        departmentId: departments[doc.department].id,
        specialization: doc.specialization,
        licenseNumber: doc.licenseNumber,
        consultationFee: doc.fee,
      },
    });

    doctors.push({ ...doctor, schedule: makeWeekdaySchedule() });
  }

  console.log("[seed] Seeding admin/receptionists/patients users...");
  const usersToCreate = [
    { name: "System Admin", email: "admin@hms.local", role: UserRole.ADMIN },
    { name: "Mia Reception", email: "reception1@hms.local", role: UserRole.RECEPTIONIST },
    { name: "Noah Reception", email: "reception2@hms.local", role: UserRole.RECEPTIONIST },
    { name: "John Carter", email: "patient1@hms.local", role: UserRole.PATIENT },
    { name: "Priya Nair", email: "patient2@hms.local", role: UserRole.PATIENT },
    { name: "Ali Hassan", email: "patient3@hms.local", role: UserRole.PATIENT },
    { name: "Elena Rossi", email: "patient4@hms.local", role: UserRole.PATIENT },
    { name: "Marcus Lee", email: "patient5@hms.local", role: UserRole.PATIENT },
  ];

  const usersByEmail = {};
  for (const item of usersToCreate) {
    const [firstName, ...rest] = item.name.split(" ");
    const lastName = rest.join(" ");
    
    usersByEmail[item.email] = await prisma.user.upsert({
      where: { email: item.email },
      update: { firstName, lastName, role: item.role, passwordHash },
      create: {
        firstName,
        lastName,
        email: item.email,
        role: item.role,
        passwordHash,
      },
    });
  }

  console.log("[seed] Seeding patient profiles...");
  const patientProfiles = [
    { email: "patient1@hms.local", mrn: "MRN-0001", firstName: "John", lastName: "Carter", dob: "1985-04-14", gender: "Male", phone: "+1-555-1001", address: "12 Oak Street", bloodGroup: "O+", allergies: "Penicillin", emergencyContactName: "Mary Carter", emergencyContactPhone: "+1-555-2001" },
    { email: "patient2@hms.local", mrn: "MRN-0002", firstName: "Priya", lastName: "Nair", dob: "1992-09-22", gender: "Female", phone: "+1-555-1002", address: "88 Maple Avenue", bloodGroup: "A+", allergies: "None", emergencyContactName: "Arun Nair", emergencyContactPhone: "+1-555-2002" },
    { email: "patient3@hms.local", mrn: "MRN-0003", firstName: "Ali", lastName: "Hassan", dob: "1978-01-11", gender: "Male", phone: "+1-555-1003", address: "45 Cedar Road", bloodGroup: "B-", allergies: "Sulfa drugs", emergencyContactName: "Sara Hassan", emergencyContactPhone: "+1-555-2003" },
    { email: "patient4@hms.local", mrn: "MRN-0004", firstName: "Elena", lastName: "Rossi", dob: "2001-06-30", gender: "Female", phone: "+1-555-1004", address: "200 River Lane", bloodGroup: "AB+", allergies: "Peanuts", emergencyContactName: "Marco Rossi", emergencyContactPhone: "+1-555-2004" },
    { email: "patient5@hms.local", mrn: "MRN-0005", firstName: "Marcus", lastName: "Lee", dob: "1969-12-04", gender: "Male", phone: "+1-555-1005", address: "77 Pine Drive", bloodGroup: "O-", allergies: "Latex", emergencyContactName: "Tina Lee", emergencyContactPhone: "+1-555-2005" },
  ];

  const patients = [];
  for (const profile of patientProfiles) {
    const patientUser = usersByEmail[profile.email];
    const patient = await prisma.patient.upsert({
      where: { mrn: profile.mrn },
      update: {
        userId: patientUser.id,
        firstName: profile.firstName,
        lastName: profile.lastName,
        dateOfBirth: new Date(profile.dob),
        gender: profile.gender,
        phone: profile.phone,
        email: profile.email,
        address: profile.address,
        bloodGroup: profile.bloodGroup,
        allergies: profile.allergies,
        emergencyContactName: profile.emergencyContactName,
        emergencyContactPhone: profile.emergencyContactPhone,
      },
      create: {
        userId: patientUser.id,
        mrn: profile.mrn,
        firstName: profile.firstName,
        lastName: profile.lastName,
        dateOfBirth: new Date(profile.dob),
        gender: profile.gender,
        phone: profile.phone,
        email: profile.email,
        address: profile.address,
        bloodGroup: profile.bloodGroup,
        allergies: profile.allergies,
        emergencyContactName: profile.emergencyContactName,
        emergencyContactPhone: profile.emergencyContactPhone,
      },
    });
    patients.push(patient);
  }

  console.log("[seed] Seeding appointments...");
  const appointmentDefinitions = [
    { patientIdx: 0, doctorIdx: 0, daysOffset: -8, hour: 10, status: AppointmentStatus.COMPLETED, reason: "Chest pain follow-up" },
    { patientIdx: 1, doctorIdx: 1, daysOffset: -7, hour: 11, status: AppointmentStatus.COMPLETED, reason: "Cardiac stress test review" },
    { patientIdx: 2, doctorIdx: 2, daysOffset: -5, hour: 9, status: AppointmentStatus.COMPLETED, reason: "Pediatric fever consultation" },
    { patientIdx: 3, doctorIdx: 3, daysOffset: -1, hour: 14, status: AppointmentStatus.CONFIRMED, reason: "Knee pain assessment" },
    { patientIdx: 4, doctorIdx: 4, daysOffset: 1, hour: 10, status: AppointmentStatus.CONFIRMED, reason: "ECG follow-up" },
    { patientIdx: 0, doctorIdx: 5, daysOffset: 1, hour: 13, status: AppointmentStatus.PENDING, reason: "Emergency review" },
    { patientIdx: 1, doctorIdx: 0, daysOffset: 2, hour: 15, status: AppointmentStatus.PENDING, reason: "Dizziness" },
    { patientIdx: 2, doctorIdx: 1, daysOffset: -3, hour: 12, status: AppointmentStatus.CANCELLED, reason: "Cancelled by patient" },
    { patientIdx: 3, doctorIdx: 2, daysOffset: -2, hour: 16, status: AppointmentStatus.NO_SHOW, reason: "Routine check" },
    { patientIdx: 4, doctorIdx: 3, daysOffset: 3, hour: 11, status: AppointmentStatus.PENDING, reason: "Back pain consult" },
  ];

  const appointments = [];
  for (const [idx, def] of appointmentDefinitions.entries()) {
    const start = new Date();
    start.setDate(start.getDate() + def.daysOffset);
    start.setHours(def.hour, 0, 0, 0);
    const end = new Date(start.getTime() + 30 * 60000);

    const appt = await prisma.appointment.create({
      data: {
        patientId: patients[def.patientIdx].id,
        doctorId: doctors[def.doctorIdx].id,
        scheduledStart: start,
        scheduledEnd: end,
        reason: def.reason,
        status: def.status,
        notes: `Seeded appointment #${idx + 1}`,
      },
      include: { doctor: true },
    });
    appointments.push(appt);
  }

  console.log("[seed] Creating invoices for completed appointments...");
  const completedAppointments = appointments.filter((a) => a.status === AppointmentStatus.COMPLETED);
  for (const appt of completedAppointments) {
    const consultationFee = appt.doctor.consultationFee;
    await prisma.invoice.upsert({
      where: { appointmentId: appt.id },
      update: {
        patientId: appt.patientId,
        subtotal: consultationFee,
        totalAmount: consultationFee,
        paymentStatus: PaymentStatus.UNPAID,
      },
      create: {
        appointmentId: appt.id,
        patientId: appt.patientId,
        subtotal: consultationFee,
        totalAmount: consultationFee,
        paymentStatus: PaymentStatus.UNPAID,
        items: {
          create: {
            description: "Consultation fee",
            quantity: 1,
            unitPrice: consultationFee,
            amount: consultationFee,
          },
        },
      },
    });
  }

  console.log("[seed] Seeding medication catalog dependencies...");
  const medicationDefinitions = [
    { name: "Amoxicillin 500mg", sku: "MED-001", unitPrice: 12.5 },
    { name: "Paracetamol 650mg", sku: "MED-002", unitPrice: 6.0 },
    { name: "Atorvastatin 20mg", sku: "MED-003", unitPrice: 18.0 },
    { name: "Metformin 500mg", sku: "MED-004", unitPrice: 10.5 },
    { name: "Omeprazole 20mg", sku: "MED-005", unitPrice: 8.5 },
    { name: "Ibuprofen 400mg", sku: "MED-006", unitPrice: 7.5 },
    { name: "Amlodipine 5mg", sku: "MED-007", unitPrice: 14.0 },
    { name: "Azithromycin 250mg", sku: "MED-008", unitPrice: 16.0 },
    { name: "Losartan 50mg", sku: "MED-009", unitPrice: 13.5 },
    { name: "Cetirizine 10mg", sku: "MED-010", unitPrice: 5.5 },
  ];

  const medications = [];
  for (const med of medicationDefinitions) {
    const created = await prisma.medication.upsert({
      where: { sku: med.sku },
      update: med,
      create: med,
    });
    medications.push(created);
  }

  console.log("[seed] Seeding prescriptions for completed appointments...");
  const prescriptionDefs = [
    { apptIdx: 0, medIdx: [0, 1, 4] },
    { apptIdx: 1, medIdx: [2, 6] },
    { apptIdx: 2, medIdx: [3, 5, 9] },
  ];

  for (const [index, def] of prescriptionDefs.entries()) {
    const appt = completedAppointments[def.apptIdx];
    const prescription = await prisma.prescription.create({
      data: {
        patientId: appt.patientId,
        doctorId: appt.doctorId,
        appointmentId: appt.id,
        status: PrescriptionStatus.ISSUED,
        instructions: `Take medicines as prescribed for prescription ${index + 1}`,
      },
    });

    for (const medIndex of def.medIdx) {
      await prisma.prescriptionItem.create({
        data: {
          prescriptionId: prescription.id,
          medicationId: medications[medIndex].id,
          dosage: "1 tablet",
          frequency: "Twice daily",
          durationDays: 5,
          quantity: 10,
          notes: "After meals",
        },
      });
    }
  }

  console.log("[seed] Seeding inventory records...");
  for (const med of medications) {
    const qty = Math.floor(Math.random() * (500 - 50 + 1)) + 50;
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1);
    expiry.setMonth(expiry.getMonth() + Math.floor(Math.random() * 6));

    await prisma.inventory.upsert({
      where: { medicationId: med.id },
      update: { stockOnHand: qty, reorderLevel: 20 },
      create: {
        medicationId: med.id,
        stockOnHand: qty,
        reorderLevel: 20,
      },
    });

    // Expiry retained for future schema extension.
    void expiry;
  }

  console.log("[seed] Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("[seed] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
