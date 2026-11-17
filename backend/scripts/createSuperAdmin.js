import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const REQUIRED_DB_NAME = "jan_arogya_db";

async function createSuperAdmin() {
  let isConnected = false;
  try {
    const { MONGODB_URI, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD } = process.env;

    // 1. Fail safely if any required environment variable is missing
    if (!MONGODB_URI) {
      console.error("❌ Aborted: Missing required environment variable 'MONGODB_URI'.");
      process.exit(1);
    }
    if (!SUPERADMIN_EMAIL) {
      console.error("❌ Aborted: Missing required environment variable 'SUPERADMIN_EMAIL'.");
      process.exit(1);
    }
    if (!SUPERADMIN_PASSWORD) {
      console.error("❌ Aborted: Missing required environment variable 'SUPERADMIN_PASSWORD'.");
      process.exit(1);
    }

    // 2. Validate password strength (at least 12 characters)
    if (SUPERADMIN_PASSWORD.length < 12) {
      console.error("❌ Aborted: 'SUPERADMIN_PASSWORD' must be at least 12 characters long.");
      process.exit(1);
    }

    // 3. Validate email format
    const email = SUPERADMIN_EMAIL.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error(`❌ Aborted: Invalid email format for 'SUPERADMIN_EMAIL': "${email}".`);
      process.exit(1);
    }

    // 4. Connect explicitly specifying the intended database name
    console.log(`🔗 Connecting to MongoDB (Database: ${REQUIRED_DB_NAME})...`);
    await mongoose.connect(MONGODB_URI, {
      dbName: REQUIRED_DB_NAME,
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;

    // 5. Verify the connected database name matches REQUIRED_DB_NAME
    const connectedDbName = mongoose.connection.name;
    if (connectedDbName !== REQUIRED_DB_NAME) {
      console.error(`❌ Aborted: Connected to database "${connectedDbName}", but expected "${REQUIRED_DB_NAME}". Operation halted for safety.`);
      await mongoose.connection.close();
      isConnected = false;
      process.exit(1);
    }
    console.log(`✅ Verified database connection: ${connectedDbName}`);

    // 6. Check for existing accounts with this email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.role === "superadmin") {
        console.warn(`⚠️ Notice: A SuperAdmin account with email "${email}" already exists. Passwords are not modified automatically.`);
      } else {
        console.error(`❌ Conflict: An account with email "${email}" already exists with role "${existingUser.role}". Will not promote or overwrite. Halting.`);
      }
      await mongoose.connection.close();
      isConnected = false;
      process.exit(1);
    }

    // 7. Hash password using bcrypt (10 rounds) and create the SuperAdmin
    const hashedPassword = await bcrypt.hash(SUPERADMIN_PASSWORD, 10);
    await User.create({
      email,
      password: hashedPassword,
      role: "superadmin",
      restrictionType: "anywhere",
    });

    console.log(`✅ SuperAdmin account created successfully for: ${email}`);
    // NEVER log password or password hash

    await mongoose.connection.close();
    isConnected = false;
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during SuperAdmin creation:", error.message);
    if (isConnected) {
      try {
        await mongoose.connection.close();
      } catch (closeErr) {
        // ignore close errors on shutdown
      }
    }
    process.exit(1);
  }
}

createSuperAdmin();
