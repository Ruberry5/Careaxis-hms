import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const generateSeed = async () => {
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash("Admin@123", salt);
  const doctorPasswordHash = await bcrypt.hash("Doctor@123", salt);

  const db = {
    users: [
      {
        id: "user_superadmin_01",
        firstName: "Super",
        lastName: "Admin",
        email: "admin@hms.com",
        passwordHash: adminPasswordHash,
        role: "SUPER_ADMIN",
        isActive: true,
        mustResetPassword: false,
        createdAt: new Date().toISOString()
      },
      {
        id: "user_doctor_01",
        firstName: "John",
        lastName: "Smith",
        email: "doctor@hms.com",
        passwordHash: doctorPasswordHash,
        role: "DOCTOR",
        isActive: true,
        mustResetPassword: false,
        createdAt: new Date().toISOString()
      }
    ],
    invitations: [],
    patients: [],
    appointments: [],
    doctors: [
        {
            id: "doc_01",
            userId: "user_doctor_01",
            specialization: "General Medicine",
            licenseNumber: "LIC-123456",
            consultationFee: "50.00"
        }
    ],
    auditLogs: []
  };

  const dataDir = path.join(process.cwd(), "backend", "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  fs.writeFileSync(path.join(dataDir, "db.json"), JSON.stringify(db, null, 2));
  console.log("Seed data generated successfully at backend/data/db.json");
};

generateSeed();
