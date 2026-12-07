import express from "express";
import bcrypt from "bcryptjs";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import Session from "../models/Session.js";
import Application from "../models/Application.js";
import Employee from "../models/Employee.js";
import Donation from "../models/Donation.js";
import {
  normalizeLookupPhone,
  getPhoneLookupCandidates,
  generateSecureOtp,
  hashLoginOtp,
  verifyLoginOtpHash,
  checkRateLimit,
} from "../utils/otpSecurity.js";
import {
  isValidEmail,
  isValidPhone,
  normalizePhone,
  isValidPassword,
} from "../utils/validation.js";
import { generateToken, extractToken } from "../utils/jwt.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { sendOTP } from "../utils/smsService.js";
import { isDBConnected } from "../config/database.js";
import { calculateDistance } from "../utils/geo.js";

const router = express.Router();

/**
 * POST /api/auth/register
 * Register new user with email or phone
 */
router.post(
  "/register",
  [
    body("email").optional().isEmail().withMessage("Invalid email format"),
    body("phone")
      .optional()
      .isLength({ min: 10, max: 10 })
      .withMessage("Phone must be 10 digits"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email, phone, password } = req.body;

      // Must provide either email or phone
      if (!email && !phone) {
        return res.status(400).json({
          error: "Email or phone number is required",
        });
      }

      // Validate email if provided
      if (email && !isValidEmail(email)) {
        return res.status(400).json({
          error: "Invalid email format",
        });
      }

      // Validate and normalize phone if provided
      let normalizedPhone = null;
      if (phone) {
        if (!isValidPhone(phone)) {
          return res.status(400).json({
            error: "Invalid phone number. Must be 10 digits.",
          });
        }
        normalizedPhone = normalizePhone(phone);
      }

      // Validate password
      if (!isValidPassword(password)) {
        return res.status(400).json({
          error: "Password must be at least 6 characters",
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [
          ...(email ? [{ email: email.toLowerCase() }] : []),
          ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
        ],
      });

      if (existingUser) {
        return res.status(409).json({
          error: "User already exists",
          message: existingUser.email === email?.toLowerCase()
            ? "Email already registered"
            : "Phone number already registered",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user - Force role to 'applicant' for public registration
      const user = await User.create({
        email: email ? email.toLowerCase() : null,
        phone: normalizedPhone || null,
        password: hashedPassword,
        role: "applicant",
        isPasswordSet: true,
      });

      // Generate token
      const token = generateToken({
        id: user._id.toString(),
        email: user.email || user.phone,
        role: user.role,
      });

      // Return user data (password is automatically excluded by toJSON)
      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          user: {
            id: user._id,
            email: user.email,
            phone: user.phone,
            role: user.role,
          },
          token,
        },
      });
    } catch (error) {
      console.error("Register error:", error);

      // Handle MongoDB duplicate key error
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        return res.status(409).json({
          error: "User already exists",
          message: `${field} is already registered`,
        });
      }

      // Handle validation errors
      if (error.name === "ValidationError") {
        return res.status(400).json({
          error: "Validation failed",
          message: error.message,
        });
      }

      res.status(500).json({
        error: "Registration failed",
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/auth/login
 * Login with email or phone
 */
router.post(
  "/login",
  [
    body("identifier")
      .notEmpty()
      .withMessage("Email or phone number is required"),
    body("password").notEmpty().withMessage("Password is required"),
    body("role")
      .optional()
      .isIn(["admin", "applicant", "employee", "superadmin", "staff", "cardHolder", "doctor", "pharmacy"])
      .withMessage("Role must be 'admin', 'applicant', 'employee', 'superadmin', 'staff', 'cardHolder', 'doctor', or 'pharmacy'"),
    body("location").optional().isObject(),
  ],
  async (req, res) => {
    try {
      let { identifier, password, role } = req.body;
      identifier = identifier?.trim();
      password = password?.trim();

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }


      if (role === "applicant" || role === "employee") {
        return res.status(403).json({
          error: "Password login disabled",
          message: "Password login is disabled for applicants and employees. Please use Mobile OTP login.",
        });
      }

      // Find user by email or phone from database
      let user = null;
      if (isValidEmail(identifier)) {
        user = await User.findOne({ email: identifier.toLowerCase() });
      } else if (isValidPhone(identifier)) {
        const normalizedPhone = normalizePhone(identifier);
        user = await User.findOne({ phone: normalizedPhone });
      } else {
        return res.status(400).json({
          error: "Invalid identifier",
          message: "Please provide a valid email or phone number",
        });
      }

      if (!user) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Email/phone or password is incorrect",
        });
      }

      if (user.role === "applicant" || user.role === "employee") {
        return res.status(403).json({
          error: "Password login disabled",
          message: "Password login is disabled for applicants and employees. Please use Mobile OTP login.",
        });
      }

      // Check role if provided
      if (role && user.role !== role) {
        return res.status(403).json({
          error: "Access denied",
          message: `This account is registered as ${user.role}, not ${role}`,
        });
      }

      if (!user.password) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Email/phone or password is incorrect",
        });
      }

      // Verify password strictly with bcrypt - no master password or shared bypass
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Email/phone or password is incorrect",
        });
      }

      // 🛡️ Login Restriction & Session Logic
      if (user.role === "admin" || user.role === "superadmin") {
        let normalizedIp = req.ip;
        if (normalizedIp === '::1') normalizedIp = '127.0.0.1';
        if (normalizedIp.includes(':') && normalizedIp.includes('.')) {
          normalizedIp = normalizedIp.split(':').pop();
        }

        console.log(`[AUTH] ${user.role} login attempt for ${user.email || user.phone} from IP: ${normalizedIp}`);

        // 1. IP Check
        if (user.restrictionType === "ip") {
          if (!user.allowedIPs || user.allowedIPs.length === 0) {
            return res.status(403).json({
              error: "Access denied",
              message: "No authorized IP addresses configured for this account.",
            });
          }
          if (!user.allowedIPs.includes(normalizedIp)) {
            return res.status(403).json({
              error: "Access denied",
              message: `Access denied from IP: ${normalizedIp}. Please use an authorized network.`,
            });
          }
        }

        // 2. Geolocation Check
        if (user.restrictionType === "geolocation") {
          const { location } = req.body; // Expecting { lat, lng }
          if (!location || !location.lat || !location.lng) {
            return res.status(400).json({
              error: "Location required",
              message: "This account requires geolocation data to login.",
            });
          }

          if (!user.allowedLocations || user.allowedLocations.length === 0) {
            return res.status(403).json({
              error: "Access denied",
              message: "No authorized locations configured for this account.",
            });
          }

          const isWithinRange = user.allowedLocations.some(loc => {
            const distance = calculateDistance(location.lat, location.lng, loc.lat, loc.lng);
            return distance <= (loc.radius || 500);
          });

          if (!isWithinRange) {
            return res.status(403).json({
              error: "Access denied",
              message: "You are not within an authorized physical location to access this account.",
            });
          }
        }
      }

      // Generate token
      const tokenPayload = {
        id: user._id.toString(),
        email: user.email || user.phone,
        role: user.role,
      };

      if (user.role === "admin") {
        tokenPayload.ip = req.ip;
      }

      const token = generateToken(tokenPayload);

      // 📝 Track Session for Admin/SuperAdmin
      if (user.role === "admin" || user.role === "superadmin") {
        await Session.create({
          userId: user._id,
          token,
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          device: req.body.device || "Unknown Device",
          location: req.body.location ? {
            lat: req.body.location.lat,
            lng: req.body.location.lng,
            address: req.body.location.address
          } : null
        });
      }

      // Return user data (password is automatically excluded by toJSON)
      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: user._id,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isPasswordSet: user.isPasswordSet || false,
          },
          token,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        error: "Login failed",
        message: error.message,
      });
    }
  }
);

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const APPLICANT_NOT_FOUND_MSG =
  "No application found with this mobile number. Please fill out the application form first to access Applicant services.";
const EMPLOYEE_NOT_FOUND_MSG =
  "Access denied. No eligible employee account was found for this mobile number. Please contact your administrator.";

function getClientIpKey(req) {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

const DONOR_NOT_FOUND_MSG =
  "No verified successful donation found for this mobile number.";

async function findEligibleDonationForPhone(normalizedPhone) {
  if (!normalizedPhone) return null;
  return Donation.findOne({
    donorPhone: normalizedPhone,
    paymentStatus: "paid",
    donationStatus: "completed",
  })
    .sort({ verifiedAt: -1, createdAt: -1 })
    .lean();
}

function isRazorpayTestApplicantRequest(normalizedPhone, effectiveRole) {
  if (process.env.RAZORPAY_TEST_APPLICANT_LOGIN_ENABLED !== "true") return false;
  if (effectiveRole !== "applicant") return false;
  const testPhone = normalizeLookupPhone(
    String(process.env.RAZORPAY_TEST_APPLICANT_PHONE || ""),
  );
  const testOtp = String(process.env.RAZORPAY_TEST_APPLICANT_OTP || "").trim();
  if (!testPhone || !/^\d{6}$/.test(testOtp)) return false;
  return normalizedPhone === testPhone;
}

async function checkPasswordlessEligibility(user, requestedRole = null) {
  const effectiveRole = requestedRole === "donor" ? "donor" : user.role;

  if (effectiveRole === "donor") {
    const eligibleDonation = await findEligibleDonationForPhone(user.phone);
    if (!eligibleDonation) {
      return {
        eligible: false,
        status: 404,
        error: "Donation not found",
        message: DONOR_NOT_FOUND_MSG,
      };
    }
    return { eligible: true, eligibleDonation };
  }

  if (user.role === "applicant") {
    const hasApplication = await Application.exists({ createdBy: user._id });
    if (!hasApplication) {
      return {
        eligible: false,
        status: 404,
        error: "Application not found",
        message: APPLICANT_NOT_FOUND_MSG,
      };
    }
    return { eligible: true };
  }

  if (user.role === "employee") {
    const employee = await Employee.findOne({ userId: user._id })
      .select("status")
      .lean();
    if (!employee || !["Active", "Resigned"].includes(employee.status)) {
      return {
        eligible: false,
        status: 403,
        error: "Access denied",
        message: EMPLOYEE_NOT_FOUND_MSG,
      };
    }
    return { eligible: true };
  }

  return { eligible: false, status: 403, error: "Access denied", message: "Unsupported role" };
}

/**
 * POST /api/auth/nimbus-login-request
 * Request OTP via Nimbus SMS
 */
router.post(
  "/nimbus-login-request",
  [
    body("phone")
      .notEmpty()
      .withMessage("Phone number is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", errors: errors.array() });
      }

      const { phone: rawPhone, role } = req.body;
      const normalizedPhone = normalizeLookupPhone(String(rawPhone || ""));
      const isApplicantOrEmployeeRequest =
        role === "applicant" || role === "employee" || role === "donor" || !role;

      if (isApplicantOrEmployeeRequest && !normalizedPhone) {
        return res.status(400).json({
          error: "Validation failed",
          message: "Phone must be a valid 10-digit mobile number",
        });
      }

      // Lookup candidates safely without mutating stored data
      const lookupPhone = normalizedPhone || String(rawPhone || "").trim();
      const candidates = normalizedPhone
        ? getPhoneLookupCandidates(normalizedPhone)
        : [lookupPhone];

      const matches = await User.find({ phone: { $in: candidates } }).limit(2);
      if (matches.length > 1) {
        return res.status(409).json({
          error: "Multiple accounts found",
          message: "Multiple accounts are associated with this mobile number. Please contact your administrator.",
        });
      }

      let user = matches[0] || null;

      // Donor login: verify verified successful donation first, and auto-create a single User if none exists
      if (role === "donor") {
        const eligibleDonation = await findEligibleDonationForPhone(normalizedPhone);
        if (!eligibleDonation) {
          return res.status(404).json({
            error: "Not found",
            message: DONOR_NOT_FOUND_MSG,
          });
        }
        if (!user) {
          let emailToStore = undefined;
          if (eligibleDonation.donorEmail) {
            const emailOwner = await User.findOne({ email: eligibleDonation.donorEmail.toLowerCase() })
              .select("_id")
              .lean();
            if (!emailOwner) {
              emailToStore = eligibleDonation.donorEmail.toLowerCase();
            }
          }
          try {
            user = await User.create({
              phone: normalizedPhone,
              email: emailToStore,
              role: "donor",
              name: eligibleDonation.donorName || "",
              address: eligibleDonation.permanentAddress || "",
            });
          } catch (createErr) {
            if (createErr?.code === 11000) {
              user = await User.findOne({ phone: { $in: candidates } });
            } else {
              throw createErr;
            }
          }
        }
      }

      const isPasswordlessDbRole =
        user && (user.role === "applicant" || user.role === "employee" || user.role === "donor");

      // Decide branch using DB role first, or requested role when no user exists
      if (isPasswordlessDbRole || (!user && isApplicantOrEmployeeRequest) || role === "donor") {
        const clientIp = getClientIpKey(req);
        const ipLimit = checkRateLimit(
          `send:ip:${clientIp}`,
          20,
          RATE_LIMIT_WINDOW_MS,
        );
        if (!ipLimit.allowed) {
          return res.status(429).json({
            error: "Too many requests",
            message: `Too many OTP requests from this network. Please try again in ${ipLimit.retryAfterSeconds} seconds.`,
            retryAfterSeconds: ipLimit.retryAfterSeconds,
          });
        }

        const phoneLimit = checkRateLimit(
          `send:phone:${normalizedPhone}`,
          5,
          RATE_LIMIT_WINDOW_MS,
        );
        if (!phoneLimit.allowed) {
          return res.status(429).json({
            error: "Too many requests",
            message: `Too many OTP requests for this mobile number. Please try again in ${phoneLimit.retryAfterSeconds} seconds.`,
            retryAfterSeconds: phoneLimit.retryAfterSeconds,
          });
        }

        if (!user) {
          if (role === "donor") {
            return res.status(404).json({
              error: "Not found",
              message: DONOR_NOT_FOUND_MSG,
            });
          }
          if (role === "employee") {
            return res.status(403).json({
              error: "Access denied",
              message: EMPLOYEE_NOT_FOUND_MSG,
            });
          }
          return res.status(404).json({
            error: "Not found",
            message: APPLICANT_NOT_FOUND_MSG,
          });
        }

        if (role === "donor") {
          if (!["donor", "applicant", "employee"].includes(user.role)) {
            return res.status(403).json({
              error: "Access denied",
              message: DONOR_NOT_FOUND_MSG,
            });
          }
        } else if (role && user.role !== role) {
          return res.status(403).json({
            error: "Access denied",
            message: `This account is registered as ${user.role}, not ${role}`,
          });
        }

        const effectiveOtpRole = role === "donor" ? "donor" : user.role;
        const eligibility = await checkPasswordlessEligibility(user, effectiveOtpRole);
        if (!eligibility.eligible) {
          return res.status(eligibility.status).json({
            error: eligibility.error,
            message: eligibility.message,
          });
        }

        // 60-second resend cooldown (applies in both real mode and test mode)
        if (user.loginOtpSentAt) {
          const elapsedMs = Date.now() - new Date(user.loginOtpSentAt).getTime();
          if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
            const retryAfterSeconds = Math.max(
              1,
              Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000),
            );
            return res.status(429).json({
              error: "Cooldown active",
              message: `Please wait ${retryAfterSeconds} seconds before requesting a new OTP.`,
              retryAfterSeconds,
            });
          }
        }

        const isTestApplicant = isRazorpayTestApplicantRequest(normalizedPhone, effectiveOtpRole);
        const otp = isTestApplicant
          ? String(process.env.RAZORPAY_TEST_APPLICANT_OTP || "").trim()
          : generateSecureOtp();
        const otpHash = hashLoginOtp({
          otp,
          userId: user._id.toString(),
          phone: normalizedPhone,
          role: effectiveOtpRole,
          purpose: "login",
        });

        user.loginOtpHash = otpHash;
        user.loginOtpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);
        user.loginOtpPurpose = "login";
        user.loginOtpRole = effectiveOtpRole;
        user.loginOtpAttempts = 0;
        user.loginOtpSentAt = new Date();
        await user.save();

        if (isTestApplicant) {
          console.info(
            `[TEST_AUTH] Dedicated Razorpay test applicant OTP requested (phone: ***${normalizedPhone.slice(-4)})`,
          );
        } else {
          const smsResult = await sendOTP(normalizedPhone, otp);
          if (!smsResult.success) {
            await User.updateOne(
              { _id: user._id },
              {
                $set: {
                  loginOtpHash: null,
                  loginOtpExpiry: null,
                  loginOtpPurpose: null,
                  loginOtpRole: null,
                  loginOtpAttempts: 0,
                },
              },
            );
            return res.status(500).json({
              success: false,
              error: "Failed to send SMS",
              message: smsResult.error || "Failed to send OTP SMS",
            });
          }
        }

        return res.json({
          success: true,
          message: "OTP sent successfully via Nimbus IT",
          cooldownSeconds: 60,
        });
      }

      // ── Legacy flow for other roles (admin, staff, etc.) — unchanged ──
      const phone = String(rawPhone || "").trim();
      if (phone.length !== 10) {
        return res.status(400).json({
          error: "Validation failed",
          errors: [{ msg: "Phone must be 10 digits", param: "phone" }],
        });
      }

      // If user has a password set and is not admin, block OTP login
      if (user && user.isPasswordSet && role !== "admin") {
        return res.status(403).json({
          error: "Password Set",
          message: "Password is already set. Please login with your password.",
        });
      }

      // If user exists, check role
      if (user && role && user.role !== role) {
        return res.status(403).json({
          error: "Access denied",
          message: `This account is registered as ${user.role}, not ${role}`,
        });
      }

      // If user doesn't exist and trying to login as admin, block it
      if (!user && role === "admin") {
        return res.status(404).json({
          error: "Access denied",
          message: "Admin account not found with this mobile number",
        });
      }

      // Create user if doesn't exist (legacy non-applicant/employee/admin roles)
      if (!user) {
        user = await User.create({
          phone,
          role: role || "applicant",
          password: await bcrypt.hash(Math.random().toString(36), 10),
        });
      }

      const otp = user.generateOTP();
      await user.save();

      // Send OTP via Nimbus IT
      const smsResult = await sendOTP(phone, otp);

      if (!smsResult.success) {
        return res.status(500).json({
          success: false,
          error: "Failed to send SMS",
          message: smsResult.error
        });
      }

      res.json({
        success: true,
        message: "OTP sent successfully via Nimbus IT",
      });
    } catch (error) {
      console.error("Nimbus Login Request Error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * POST /api/auth/nimbus-login-verify
 * Verify OTP and login
 */
router.post(
  "/nimbus-login-verify",
  [
    body("phone").notEmpty().withMessage("Phone is required"),
    body("otp").notEmpty().withMessage("OTP is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", errors: errors.array() });
      }

      const { phone: rawPhone, otp, role } = req.body;
      const normalizedPhone = normalizeLookupPhone(String(rawPhone || ""));
      const isApplicantOrEmployeeRequest =
        role === "applicant" || role === "employee" || role === "donor" || !role;

      if (isApplicantOrEmployeeRequest && !normalizedPhone) {
        return res.status(400).json({
          error: "Validation failed",
          message: "Phone must be a valid 10-digit mobile number",
        });
      }

      const lookupPhone = normalizedPhone || String(rawPhone || "").trim();
      const candidates = normalizedPhone
        ? getPhoneLookupCandidates(normalizedPhone)
        : [lookupPhone];

      const matches = await User.find({ phone: { $in: candidates } }).limit(2);
      if (matches.length > 1) {
        return res.status(409).json({
          error: "Multiple accounts found",
          message: "Multiple accounts are associated with this mobile number. Please contact your administrator.",
        });
      }

      const user = matches[0] || null;
      const isPasswordlessDbRole =
        user && (user.role === "applicant" || user.role === "employee" || user.role === "donor");

      if (isPasswordlessDbRole || (!user && isApplicantOrEmployeeRequest) || role === "donor") {
        const clientIp = getClientIpKey(req);
        const ipLimit = checkRateLimit(
          `verify:ip:${clientIp}`,
          30,
          RATE_LIMIT_WINDOW_MS,
        );
        if (!ipLimit.allowed) {
          return res.status(429).json({
            error: "Too many requests",
            message: `Too many verification attempts from this network. Please try again in ${ipLimit.retryAfterSeconds} seconds.`,
            retryAfterSeconds: ipLimit.retryAfterSeconds,
          });
        }

        const phoneLimit = checkRateLimit(
          `verify:phone:${normalizedPhone}`,
          10,
          RATE_LIMIT_WINDOW_MS,
        );
        if (!phoneLimit.allowed) {
          return res.status(429).json({
            error: "Too many requests",
            message: `Too many verification attempts for this mobile number. Please try again in ${phoneLimit.retryAfterSeconds} seconds.`,
            retryAfterSeconds: phoneLimit.retryAfterSeconds,
          });
        }

        if (!user) {
          if (role === "donor") {
            return res.status(404).json({
              error: "Not found",
              message: DONOR_NOT_FOUND_MSG,
            });
          }
          if (role === "employee") {
            return res.status(403).json({
              error: "Access denied",
              message: EMPLOYEE_NOT_FOUND_MSG,
            });
          }
          return res.status(404).json({
            error: "Not found",
            message: APPLICANT_NOT_FOUND_MSG,
          });
        }

        if (role === "donor") {
          if (!["donor", "applicant", "employee"].includes(user.role)) {
            return res.status(403).json({
              error: "Access denied",
              message: DONOR_NOT_FOUND_MSG,
            });
          }
        } else if (role && user.role !== role) {
          return res.status(403).json({
            error: "Access denied",
            message: `This account is registered as ${user.role}, not ${role}`,
          });
        }

        const effectiveOtpRole = role === "donor" ? "donor" : user.role;

        // Re-check eligibility at verification before creating session
        const eligibility = await checkPasswordlessEligibility(user, effectiveOtpRole);
        if (!eligibility.eligible) {
          return res.status(eligibility.status).json({
            error: eligibility.error,
            message: eligibility.message,
          });
        }

        if (
          !user.loginOtpHash ||
          !user.loginOtpExpiry ||
          user.loginOtpPurpose !== "login" ||
          user.loginOtpRole !== effectiveOtpRole
        ) {
          return res.status(401).json({ error: "Invalid or expired OTP" });
        }

        if (Date.now() > new Date(user.loginOtpExpiry).getTime()) {
          await User.updateOne(
            { _id: user._id },
            {
              $set: {
                loginOtpHash: null,
                loginOtpExpiry: null,
                loginOtpPurpose: null,
                loginOtpRole: null,
                loginOtpAttempts: 0,
              },
            },
          );
          return res.status(401).json({
            error: "OTP has expired. Please request a new OTP.",
          });
        }

        if ((user.loginOtpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
          await User.updateOne(
            { _id: user._id },
            {
              $set: {
                loginOtpHash: null,
                loginOtpExpiry: null,
                loginOtpPurpose: null,
                loginOtpRole: null,
              },
            },
          );
          return res.status(401).json({
            error: "Too many wrong OTP attempts. Please request a new OTP.",
          });
        }

        const isOtpValid = verifyLoginOtpHash(user.loginOtpHash, {
          otp: String(otp).trim(),
          userId: user._id.toString(),
          phone: normalizedPhone,
          role: effectiveOtpRole,
          purpose: "login",
        });

        if (!isOtpValid) {
          const updated = await User.findOneAndUpdate(
            {
              _id: user._id,
              loginOtpHash: user.loginOtpHash,
              loginOtpPurpose: "login",
              loginOtpRole: effectiveOtpRole,
            },
            { $inc: { loginOtpAttempts: 1 } },
            { new: true },
          );

          if (updated && updated.loginOtpAttempts >= OTP_MAX_ATTEMPTS) {
            await User.updateOne(
              { _id: user._id, loginOtpHash: user.loginOtpHash },
              {
                $set: {
                  loginOtpHash: null,
                  loginOtpExpiry: null,
                  loginOtpPurpose: null,
                  loginOtpRole: null,
                },
              },
            );
            return res.status(401).json({
              error: "Too many wrong OTP attempts. OTP invalidated. Please request a new OTP.",
            });
          }

          return res.status(401).json({ error: "Wrong OTP" });
        }

        // Atomic single-use OTP consumption
        const consumedUser = await User.findOneAndUpdate(
          {
            _id: user._id,
            loginOtpHash: user.loginOtpHash,
            loginOtpPurpose: "login",
            loginOtpRole: effectiveOtpRole,
            loginOtpAttempts: { $lt: OTP_MAX_ATTEMPTS },
            loginOtpExpiry: { $gt: new Date() },
          },
          {
            $set: {
              loginOtpHash: null,
              loginOtpExpiry: null,
              loginOtpPurpose: null,
              loginOtpRole: null,
              loginOtpAttempts: 0,
            },
          },
          { new: true },
        );

        if (!consumedUser) {
          return res.status(401).json({ error: "OTP already used or expired" });
        }

        if (isRazorpayTestApplicantRequest(normalizedPhone, effectiveOtpRole)) {
          console.info(
            `[TEST_AUTH] Dedicated Razorpay test applicant authenticated (userId: ${consumedUser._id})`,
          );
        }

        const token = generateToken({
          id: consumedUser._id.toString(),
          email: consumedUser.email || consumedUser.phone,
          role: effectiveOtpRole,
          ...(effectiveOtpRole === "donor" ? { loginRole: "donor" } : {}),
        });

        return res.json({
          success: true,
          message: "Login successful",
          data: {
            user: {
              id: consumedUser._id,
              email: consumedUser.email,
              phone: consumedUser.phone,
              role: effectiveOtpRole,
              isPasswordSet: consumedUser.isPasswordSet || false,
            },
            token,
          },
        });
      }

      // ── Legacy verify flow for other roles — unchanged ──
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check role
      if (role && user.role !== role) {
        return res.status(403).json({
          error: "Access denied",
          message: `This account is registered as ${user.role}, not ${role}`,
        });
      }

      const isOtpValid = user.verifyOTP(otp);
      if (!isOtpValid) {
        return res.status(401).json({ error: "Wrong OTP" });
      }

      await user.save();

      const token = generateToken({
        id: user._id.toString(),
        email: user.email || user.phone,
        role: user.role,
      });

      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: user._id,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isPasswordSet: user.isPasswordSet || false,
          },
          token,
        },
      });
    } catch (error) {
      console.error("Nimbus Login Verify Error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * GET /api/auth/me
 * Get current user profile (protected route)
 */
router.get("/me", authenticate, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      error: "Failed to get profile",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/forgot-password
 * Send OTP to user's email for password reset
 */
router.post(
  "/forgot-password",
  [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format"),
  ],
  async (req, res) => {
    try {
      // Check if database is connected
      if (!isDBConnected()) {
        return res.status(503).json({
          error: "Database connection unavailable",
          message: "Please check MongoDB connection. Server may be starting up.",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      // Find user by email
      const user = await User.findOne({ email: normalizedEmail });

      // For security, don't reveal if email exists or not
      // Always return success message
      if (!user) {
        // Still return success to prevent email enumeration
        return res.json({
          success: true,
          message: "If the email exists, an OTP has been sent.",
        });
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP to user
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();

      res.json({
        success: true,
        message: "If the email exists, an OTP has been sent to your email.",
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({
        error: "Failed to process request",
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/auth/verify-otp
 * Verify OTP for password reset
 */
router.post(
  "/verify-otp",
  [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format"),
    body("otp")
      .notEmpty()
      .withMessage("OTP is required")
      .isLength({ min: 6, max: 6 })
      .withMessage("OTP must be 6 digits")
      .isNumeric()
      .withMessage("OTP must be numeric"),
  ],
  async (req, res) => {
    try {
      // Check if database is connected
      if (!isDBConnected()) {
        return res.status(503).json({
          error: "Database connection unavailable",
          message: "Please check MongoDB connection. Server may be starting up.",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email, otp } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      // Find user by email
      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(404).json({
          error: "User not found",
          message: "Invalid email address",
        });
      }

      // Check if OTP exists
      if (!user.otp || !user.otpExpiry) {
        return res.status(400).json({
          error: "OTP not found",
          message: "Please request a new OTP",
        });
      }

      // Check if OTP is expired
      if (new Date() > user.otpExpiry) {
        // Clear expired OTP
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        return res.status(400).json({
          error: "OTP expired",
          message: "OTP has expired. Please request a new one.",
        });
      }

      // Verify OTP
      if (user.otp !== otp) {
        return res.status(400).json({
          error: "Wrong OTP",
          message: "The OTP you entered is incorrect",
        });
      }

      // OTP is valid
      res.json({
        success: true,
        message: "OTP verified successfully",
      });
    } catch (error) {
      console.error("Verify OTP error:", error);
      res.status(500).json({
        error: "Failed to verify OTP",
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/auth/reset-password
 * Reset password after OTP verification
 */
router.post(
  "/reset-password",
  [
    body("email")
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format"),
    body("otp")
      .notEmpty()
      .withMessage("OTP is required")
      .isLength({ min: 6, max: 6 })
      .withMessage("OTP must be 6 digits")
      .isNumeric()
      .withMessage("OTP must be numeric"),
    body("newPassword")
      .notEmpty()
      .withMessage("New password is required")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      // Check if database is connected
      if (!isDBConnected()) {
        return res.status(503).json({
          error: "Database connection unavailable",
          message: "Please check MongoDB connection. Server may be starting up.",
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          errors: errors.array(),
        });
      }

      const { email, otp, newPassword } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      // Validate password
      if (!isValidPassword(newPassword)) {
        return res.status(400).json({
          error: "Invalid password",
          message: "Password must be at least 6 characters",
        });
      }

      // Find user by email
      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(404).json({
          error: "User not found",
          message: "Invalid email address",
        });
      }

      // Check if OTP exists
      if (!user.otp || !user.otpExpiry) {
        return res.status(400).json({
          error: "OTP not found",
          message: "Please request a new OTP",
        });
      }

      // Check if OTP is expired
      if (new Date() > user.otpExpiry) {
        // Clear expired OTP
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        return res.status(400).json({
          error: "OTP expired",
          message: "OTP has expired. Please request a new one.",
        });
      }

      // Verify OTP
      if (user.otp !== otp) {
        return res.status(400).json({
          error: "Wrong OTP",
          message: "The OTP you entered is incorrect",
        });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password and clear OTP
      user.password = hashedPassword;
      user.otp = null;
      user.otpExpiry = null;
      await user.save();

      res.json({
        success: true,
        message: "Password reset successfully. You can now login with your new password.",
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({
        error: "Failed to reset password",
        message: error.message,
      });
    }
  }
);

/**
 * POST /api/auth/forgot-password-phone
 * Send OTP via Nimbus SMS for password reset
 */
router.post(
  "/forgot-password-phone",
  [
    body("phone").notEmpty().withMessage("Phone is required").isLength({ min: 10, max: 10 }).withMessage("Phone must be 10 digits"),
  ],
  async (req, res) => {
    try {
      const { phone } = req.body;
      const user = await User.findOne({ phone });

      if (!user) {
        return res.status(404).json({ error: "User not found with this mobile number." });
      }

      const otp = user.generateOTP();
      await user.save();

      const smsResult = await sendOTP(phone, otp);
      if (!smsResult.success) {
        return res.status(500).json({ success: false, error: "Failed to send SMS" });
      }
      res.json({ success: true, message: "OTP sent successfully to your mobile number." });
    } catch (error) {
      console.error("Forgot password phone error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * POST /api/auth/reset-password-phone
 * Verify OTP and reset password via phone
 */
router.post(
  "/reset-password-phone",
  [
    body("phone").notEmpty().withMessage("Phone is required"),
    body("otp").notEmpty().withMessage("OTP is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      const { phone, otp, newPassword } = req.body;
      const user = await User.findOne({ phone });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.verifyOTP(otp)) {
        return res.status(401).json({ error: "Wrong or expired OTP" });
      }

      user.password = await bcrypt.hash(newPassword, 10);
      user.isPasswordSet = true;
      await user.save();

      res.json({ success: true, message: "Password reset successfully. You can now login with your new password." });
    } catch (error) {
      console.error("Reset password phone error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * POST /api/auth/set-password-otp
 * Authenticated route to send OTP for setting initial password via Strict Modal
 */
router.post(
  "/set-password-otp",
  authenticate,
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user || !user.phone) {
        return res.status(400).json({ error: "Phone number not found for this user." });
      }

      const otp = user.generateOTP();
      await user.save();

      const smsResult = await sendOTP(user.phone, otp);
      if (!smsResult.success) {
        return res.status(500).json({ success: false, error: "Failed to send SMS" });
      }
      res.json({ success: true, message: "OTP sent successfully." });
    } catch (error) {
      console.error("Set password OTP error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * POST /api/auth/set-password
 * Authenticated route to verify OTP and set password via Strict Modal
 */
router.post(
  "/set-password",
  authenticate,
  [
    body("otp").notEmpty().withMessage("OTP is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: "Validation failed", errors: errors.array() });
      }

      const { otp, newPassword } = req.body;
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.verifyOTP(otp)) {
        return res.status(401).json({ error: "Wrong or expired OTP" });
      }

      user.password = await bcrypt.hash(newPassword, 10);
      user.isPasswordSet = true;
      await user.save();

      res.json({ success: true, message: "Password created successfully." });
    } catch (error) {
      console.error("Set password error:", error);
      res.status(500).json({ error: "Server error", message: error.message });
    }
  }
);

/**
 * GET /api/auth/admin/list
 * Get list of all admin users (admin only)
 */
router.get("/admin/list", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can view this list",
      });
    }

    const admins = await User.find({ role: "admin" }).select("-password");
    res.json({
      success: true,
      data: admins,
    });
  } catch (error) {
    console.error("Get admin list error:", error);
    res.status(500).json({
      error: "Failed to fetch admins",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/admin/create
 * Create a new admin user (admin only)
 */
router.post("/admin/create", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can create other admins",
      });
    }

    const { email, phone, password, allowedIPs } = req.body;

    if (!email && !phone) {
      return res.status(400).json({ error: "Email or phone is required" });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        ...(email ? [{ email: email.toLowerCase() }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    });

    if (existingUser) {
      return res.status(409).json({ error: "User already exists with this email or phone" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin
    const newAdmin = await User.create({
      email: email ? email.toLowerCase() : null,
      phone: phone || null,
      password: hashedPassword,
      role: "admin",
      allowedIPs: allowedIPs || [],
    });

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      data: {
        id: newAdmin._id,
        email: newAdmin.email,
        phone: newAdmin.phone,
        role: newAdmin.role,
        allowedIPs: newAdmin.allowedIPs,
      },
    });
  } catch (error) {
    console.error("Create admin error:", error);
    res.status(500).json({
      error: "Failed to create admin",
      message: error.message,
    });
  }
});

/**
 * DELETE /api/auth/admin/:id
 * Delete an admin user (admin only)
 */
/**
 * PUT /api/auth/admin/:id
 * Update an existing admin's details (admin only)
 */
router.put("/admin/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can perform this action",
      });
    }

    const { id } = req.params;
    const { allowedIPs, email, phone } = req.body;

    const user = await User.findById(id);
    if (!user || user.role !== "admin") {
      return res.status(404).json({ error: "Admin not found" });
    }

    // Update fields
    if (allowedIPs) user.allowedIPs = allowedIPs;
    if (email) user.email = email.toLowerCase();
    if (phone) user.phone = phone;

    // Update password if provided
    if (req.body.password && req.body.password.length >= 6) {
      const bcrypt = await import("bcryptjs");
      user.password = await bcrypt.default.hash(req.body.password, 10);
    }

    await user.save();

    res.json({
      success: true,
      message: "Admin updated successfully",
      data: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        allowedIPs: user.allowedIPs,
      },
    });
  } catch (error) {
    console.error("Update admin error:", error);
    res.status(500).json({
      error: "Failed to update admin",
      message: error.message,
    });
  }
});

router.delete("/admin/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can perform this action",
      });
    }

    const { id } = req.params;

    // Prevent deleting the static admin (ID: 000000000000000000000001)
    if (id === "000000000000000000000001") {
      return res.status(400).json({
        error: "Action denied",
        message: "Static system admin cannot be deleted",
      });
    }

    // Prevent self-deletion
    if (id === req.user.id) {
      return res.status(400).json({
        error: "Action denied",
        message: "You cannot delete your own account",
      });
    }

    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Admin deleted successfully",
    });
  } catch (error) {
    console.error("Delete admin error:", error);
    res.status(500).json({
      error: "Failed to delete admin",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/admin/logout-all
 * Force logout all admins by updating minTokenIssuedAt
 */
router.post("/admin/logout-all", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        error: "Access denied",
        message: "Only admins can perform this action",
      });
    }

    // Update all admin users to have minTokenIssuedAt as current time
    // We add a 2 second buffer to ensure even just-issued tokens are invalidated if necessary
    const now = new Date();

    await User.updateMany(
      { role: "admin" },
      { $set: { minTokenIssuedAt: now } }
    );

    res.json({
      success: true,
      message: "Security reset successful. All active admin sessions have been invalidated.",
    });
  } catch (error) {
    console.error("Admin logout-all error:", error);
    res.status(500).json({
      error: "Failed to logout admins",
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/logout
 * Revoke only the requesting session/token
 */
router.post("/logout", authenticate, async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractToken(authHeader);

    // If server-side session tracking is enabled for this role (admin, superadmin), revoke this specific session record
    if (token && (req.user.role === "admin" || req.user.role === "superadmin")) {
      await Session.deleteOne({ token, userId: req.user.id });
    }

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      error: "Logout failed",
      message: error.message,
    });
  }
});

// --- SuperAdmin Management Routes ---

/**
 * GET /api/auth/superadmin/admins
 * List all admin users (SuperAdmin only)
 */
router.get("/superadmin/admins", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" }).select("-password");
    res.json({ success: true, data: admins });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch admins", message: error.message });
  }
});

/**
 * POST /api/auth/superadmin/admins
 * Create a new admin (SuperAdmin only)
 */
router.post("/superadmin/admins", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const { email, phone, password, restrictionType, allowedIPs, allowedLocations } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        ...(email ? [{ email: email.toLowerCase() }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    });

    if (existingUser) {
      return res.status(400).json({ error: "User already exists with this email or phone" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: email ? email.toLowerCase() : null,
      phone: phone || null,
      password: hashedPassword,
      role: "admin",
      restrictionType: restrictionType || "anywhere",
      allowedIPs: allowedIPs || [],
      allowedLocations: allowedLocations || []
    });

    res.status(201).json({ success: true, message: "Admin created successfully", data: user });
  } catch (error) {
    res.status(500).json({ error: "Failed to create admin", message: error.message });
  }
});

/**
 * PUT /api/auth/superadmin/admins/:id
 * Update admin (SuperAdmin only)
 */
router.put("/superadmin/admins/:id", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { restrictionType, allowedIPs, allowedLocations, password } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: "Admin not found" });

    if (restrictionType) user.restrictionType = restrictionType;
    if (allowedIPs) user.allowedIPs = allowedIPs;
    if (allowedLocations) user.allowedLocations = allowedLocations;

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();
    res.json({ success: true, message: "Admin updated successfully", data: user });
  } catch (error) {
    res.status(500).json({ error: "Failed to update admin", message: error.message });
  }
});

/**
 * DELETE /api/auth/superadmin/admins/:id
 * Delete admin and their sessions (SuperAdmin only)
 */
router.delete("/superadmin/admins/:id", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    await Session.deleteMany({ userId: id });
    res.json({ success: true, message: "Admin and their sessions deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete admin", message: error.message });
  }
});

/**
 * GET /api/auth/superadmin/sessions
 * List all active sessions (SuperAdmin only)
 */
router.get("/superadmin/sessions", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const sessions = await Session.find({ isActive: true })
      .populate("userId", "email phone role")
      .sort("-createdAt");

    const sessionList = sessions.map(s => {
      const sessionObj = s.toObject();
      let type = s.userId?.role;

      // 🛡️ Robust Handle for Bypass/Static Admin
      // If population failed (userId is null) OR it's a known bypass device
      if (!type && (s.userId === null || sessionObj.device === "Bypass Device")) {
        type = 'admin';
        sessionObj.userId = {
          email: 'admin@jssabhiyan.com (Bypass)',
          role: 'admin',
          phone: 'N/A'
        };
      }

      return {
        ...sessionObj,
        type: type || 'unknown'
      };
    });

    res.json({ success: true, data: sessionList });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sessions", message: error.message });
  }
});

/**
 * DELETE /api/auth/superadmin/sessions/:id
 * Force logout a specific session (SuperAdmin only)
 */
router.delete("/superadmin/sessions/:id", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const { id } = req.params;
    await Session.findByIdAndDelete(id);
    res.json({ success: true, message: "Session terminated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to terminate session", message: error.message });
  }
});

/**
 * DELETE /api/auth/superadmin/logout-all/:adminId
 * Force logout all sessions of an admin (SuperAdmin only)
 */
router.delete("/superadmin/logout-all/:adminId", authenticate, authorize(["superadmin"]), async (req, res) => {
  try {
    const { adminId } = req.params;
    await Session.deleteMany({ userId: adminId });

    // Also update minTokenIssuedAt for double security
    await User.findByIdAndUpdate(adminId, { minTokenIssuedAt: new Date() });

    res.json({ success: true, message: "All sessions for this admin have been terminated" });
  } catch (error) {
    res.status(500).json({ error: "Failed to logout admin", message: error.message });
  }
});

export default router;
