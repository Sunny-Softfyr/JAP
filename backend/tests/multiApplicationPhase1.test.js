import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import http from "node:http";
import express from "express";
import mongoose from "mongoose";
import axios from "axios";
import Razorpay from "razorpay";

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_for_unit_tests";
process.env.NIMBUS_SMS_API_KEY = "mock_sms_key";
process.env.NIMBUS_SMS_USER = "mock_sms_user";
process.env.NIMBUS_SMS_SENDER_ID = "JSSA";

import Application from "../models/Application.js";
import User from "../models/User.js";
import JobPosting from "../models/JobPosting.js";
import Settings from "../models/Settings.js";
import DonationCertificate from "../models/DonationCertificate.js";
import CertificateCounter from "../models/CertificateCounter.js";
import Session from "../models/Session.js";
import Attempt from "../models/Attempt.js";
import applicationsRouter from "../routes/applications.js";
import paymentsRouter from "../routes/payments.js";
import { generateToken, generateScopedToken } from "../utils/jwt.js";

// In-memory mock stores
const usersStore = new Map();
const appsStore = new Map();
const jobsStore = new Map();
const certsStore = new Map();

let orderCounter = 0;
let certCounter = 0;
let smsCalls = [];
let certCreateCalls = [];

function makeId() {
  return new mongoose.Types.ObjectId().toString();
}

function toDoc(raw, store) {
  if (!raw) return null;
  const doc = {
    ...raw,
    _id: raw._id,
    id: raw._id,
    toString() {
      return String(this._id);
    },
    async save() {
      store.set(String(this._id), { ...this });
      return this;
    },
    lean() {
      return { ...this };
    },
  };
  return doc;
}

function makeQuery(resultOrArray) {
  const q = {
    _sort: null,
    _select: null,
    sort(s) {
      this._sort = s;
      return this;
    },
    select(sel) {
      this._select = sel;
      return this;
    },
    populate() {
      return this;
    },
    allowDiskUse() {
      return this;
    },
    skip() {
      return this;
    },
    limit() {
      return this;
    },
    lean() {
      return this;
    },
    then(resolve, reject) {
      try {
        let res = resultOrArray;
        if (Array.isArray(res) && this._sort?.createdAt === -1) {
          res = [...res].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        resolve(res);
      } catch (err) {
        reject(err);
      }
    },
  };
  return q;
}

function matchFilter(doc, filter = {}) {
  for (const [k, v] of Object.entries(filter)) {
    if (k === "$ne") continue;
    if (k === "$or" && Array.isArray(v)) {
      if (!v.some((sub) => matchFilter(doc, sub))) return false;
      continue;
    }
    if (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof mongoose.Types.ObjectId)) {
      if ("$ne" in v && doc[k] === v.$ne) return false;
      continue;
    }
    if (String(doc[k] ?? "") !== String(v ?? "")) return false;
  }
  return true;
}

function installMocks() {
  // Application model mocks
  Application.exists = async (filter) => {
    for (const app of appsStore.values()) {
      if (matchFilter(app, filter)) return { _id: app._id };
    }
    return null;
  };
  Application.findOne = (filter) => {
    for (const app of appsStore.values()) {
      if (matchFilter(app, filter)) return makeQuery(toDoc(app, appsStore));
    }
    return makeQuery(null);
  };
  Application.find = (filter = {}) => {
    const matched = [];
    for (const app of appsStore.values()) {
      if (matchFilter(app, filter)) matched.push(toDoc(app, appsStore));
    }
    return makeQuery(matched);
  };
  Application.findById = (id) => {
    const app = appsStore.get(String(id));
    return makeQuery(app ? toDoc(app, appsStore) : null);
  };
  Application.create = async (data) => {
    const id = makeId();
    const doc = {
      status: "Pending",
      paymentStatus: "pending",
      paymentId: null,
      orderId: null,
      amount: 0,
      createdAt: new Date(Date.now() + appsStore.size),
      ...data,
      _id: id,
    };
    appsStore.set(id, doc);
    return toDoc(doc, appsStore);
  };
  Application.findByIdAndUpdate = async (id, update) => {
    const app = appsStore.get(String(id));
    if (!app) return null;
    const patch = update.$set || update;
    Object.assign(app, patch);
    appsStore.set(String(id), app);
    return toDoc(app, appsStore);
  };
  Application.findOneAndUpdate = async (filter, update) => {
    const app = appsStore.get(String(filter._id));
    if (!app || !matchFilter(app, filter)) return null;
    const patch = update.$set || update;
    Object.assign(app, patch);
    appsStore.set(String(app._id), app);
    return toDoc(app, appsStore);
  };

  // User model mocks
  User.findOne = (filter) => {
    for (const u of usersStore.values()) {
      if (matchFilter(u, filter)) return makeQuery(toDoc(u, usersStore));
    }
    return makeQuery(null);
  };
  User.findById = (id) => {
    const u = usersStore.get(String(id));
    return makeQuery(u ? toDoc(u, usersStore) : null);
  };
  User.findByIdAndUpdate = async (id, update) => {
    const u = usersStore.get(String(id));
    if (!u) return null;
    const patch = update.$set || update;
    Object.assign(u, patch);
    usersStore.set(String(id), u);
    return toDoc(u, usersStore);
  };
  User.create = async (data) => {
    const id = makeId();
    const doc = { ...data, _id: id };
    usersStore.set(id, doc);
    return toDoc(doc, usersStore);
  };

  // JobPosting model mocks
  JobPosting.findById = (id) => {
    const job = jobsStore.get(String(id));
    return makeQuery(job ? { ...job } : null);
  };

  // Settings & Certificates mocks
  Settings.getSettings = async () => ({
    razorpay: {
      isTestMode: true,
      testKeyId: "rzp_test_mock_key",
      testKeySecret: "mock_razorpay_secret",
      testWebhookSecret: "mock_webhook_secret",
    },
  });

  DonationCertificate.find = () => makeQuery([]);
  DonationCertificate.findOne = (filter) => {
    for (const cert of certsStore.values()) {
      if (matchFilter(cert, filter)) return makeQuery({ ...cert });
    }
    return makeQuery(null);
  };
  DonationCertificate.findByIdAndUpdate = async () => null;
  DonationCertificate.create = async (data) => {
    const id = makeId();
    const doc = {
      ...data,
      _id: id,
      toObject() {
        return { ...this };
      },
    };
    certsStore.set(id, doc);
    certCreateCalls.push(doc);
    return doc;
  };
  CertificateCounter.findOne = () => makeQuery(null);
  CertificateCounter.create = async (d) => d;
  Session.findOne = () => makeQuery({ isActive: true, async save() { return this; } });
  Attempt.findOne = () => makeQuery(null);
  CertificateCounter.findOneAndUpdate = () => {
    certCounter += 1;
    return makeQuery({ seq: certCounter });
  };

  // Mock external SMS axios calls
  axios.get = async (url, config) => {
    smsCalls.push({ url, params: config?.params });
    return { data: "OK:123456" };
  };
  axios.post = async (url, body) => {
    smsCalls.push({ url, body });
    return { data: "OK:123456" };
  };

  // Mock Razorpay SDK instance resources without network calls
  Razorpay.prototype.addResources = function () {
    this.orders = {
      create: async (payload) => {
        orderCounter += 1;
        return {
          id: `order_mock_${orderCounter}`,
          amount: payload.amount,
          currency: payload.currency || "INR",
          receipt: payload.receipt,
          notes: payload.notes,
        };
      },
    };
    this.payments = {
      fetch: async (payId) => ({
        id: payId,
        order_id: globalThis.__mockPaymentOrderId || "order_mock_1",
        amount: 50000,
        currency: "INR",
        method: "upi",
        status: "captured",
      }),
    };
  };
}

// Wrap http server for clean route testing
function createTestApp() {
  const app = express();
  app.use(
    express.json({
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString();
      },
    })
  );
  app.use("/api/applications", applicationsRouter);
  app.use("/api/payments", paymentsRouter);
  return app;
}

async function startServer() {
  const app = createTestApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

// Patch Razorpay instance creation by intercepting Razorpay.prototype
// Razorpay sets this.orders and this.payments inside its constructor.
// Using a Proxy on Razorpay? No, Razorpay is imported by utils/razorpay.js via dynamic import.
// Instead, we can intercept https.request or patch Razorpay's underlying request module, OR
// even cleaner: mock `https`? Let's check: Razorpay uses `request-promise` / `axios`!
// Let's patch Razorpay's internal resources after checking or simply stub `Razorpay.prototype`?
// In Razorpay v2.9.6, let's check what HTTP client it uses or mock `axios.create` if it uses axios.

test("Phase 1 Backend: Multiple independent applications & payment isolation", async (t) => {
  installMocks();

  const job1Id = makeId();
  const job2Id = makeId();
  jobsStore.set(job1Id, {
    _id: job1Id,
    title: "District Manager",
    post: { en: "District Manager", hi: "जिला प्रबंधक" },
    feeStructure: { male_general: "500" },
    status: "Active",
  });
  jobsStore.set(job2Id, {
    _id: job2Id,
    title: "Block Supervisor",
    post: { en: "Block Supervisor", hi: "प्रखंड पर्यवेक्षक" },
    feeStructure: { male_general: "500" },
    status: "Active",
  });

  const srv = await startServer();
  t.after(async () => {
    await srv.close();
  });

  const basePayload = (jobPostingId, name = "Aryan Kumar") => ({
    applicationNumber: "999999999", // Client-supplied placeholder must be ignored!
    candidateName: name,
    fatherName: "Rajesh Kumar",
    mobile: "9876500001",
    district: "Patna",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId,
  });

  // 1. First submission creates User + Application 1 with server-generated applicationNumber
  const res1 = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(basePayload(job1Id, "Aryan First")),
  });
  assert.equal(res1.status, 201);
  const body1 = await res1.json();
  assert.equal(body1.success, true);
  assert.ok(body1.data.application._id);
  assert.notEqual(body1.data.application.applicationNumber, "999999999");
  assert.equal(body1.data.application.paymentStatus, "pending");
  assert.ok(body1.data.token);
  assert.equal(usersStore.size, 1);

  const userId = body1.data.user.id;
  const app1Id = body1.data.application._id;
  const fullToken = generateToken({ id: userId, role: "applicant" });

  // 2. Unauthorized submission using existing mobile without token is rejected with 401 OTP_VERIFICATION_REQUIRED
  const resUnauth = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(basePayload(job1Id)),
  });
  assert.equal(resUnauth.status, 401);
  const bodyUnauth = await resUnauth.json();
  assert.equal(bodyUnauth.code, "OTP_VERIFICATION_REQUIRED");
  assert.equal(usersStore.size, 1);

  // 3. Same mobile + same job + previous pending -> creates NEW independent Application 2 (does not overwrite App 1)
  const res2 = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify(basePayload(job1Id, "Aryan Second")),
  });
  assert.equal(res2.status, 201);
  const body2 = await res2.json();
  const app2Id = body2.data.application._id;
  assert.notEqual(app2Id, app1Id);
  assert.notEqual(body2.data.application.applicationNumber, body1.data.application.applicationNumber);
  assert.equal(appsStore.get(app1Id).candidateName, "Aryan First");
  assert.equal(usersStore.size, 1);

  // 4. Mark App 2 failed, submit App 3 for same job -> creates NEW Application 3 without touching App 2
  appsStore.get(app2Id).paymentStatus = "failed";
  const res3 = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify(basePayload(job1Id, "Aryan Third")),
  });
  assert.equal(res3.status, 201);
  const body3 = await res3.json();
  const app3Id = body3.data.application._id;
  assert.equal(appsStore.get(app2Id).paymentStatus, "failed");

  // 5. Pay App 1 -> verify App 2 & App 3 remain untouched; then submit App 4 for same job -> succeeds!
  const orderMissingRes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify({ jobPostingId: job1Id, gender: "male", category: "general" }),
  });
  assert.equal(orderMissingRes.status, 400);

  const orderRes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify({
      jobPostingId: job1Id,
      applicationId: app1Id,
      gender: "male",
      category: "general",
    }),
  });
  assert.equal(orderRes.status, 200);
  const orderBody = await orderRes.json();
  const orderId = orderBody.data.orderId;
  assert.equal(appsStore.get(app1Id).orderId, orderId);
  assert.equal(appsStore.get(app3Id).orderId, null);

  globalThis.__mockPaymentOrderId = orderId;
  const payId = "pay_mock_1";
  const sig = crypto
    .createHmac("sha256", "mock_razorpay_secret")
    .update(`${orderId}|${payId}`)
    .digest("hex");

  smsCalls = [];
  certCreateCalls = [];
  const verifyRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderId,
      razorpay_payment_id: payId,
      razorpay_signature: sig,
      applicationId: app1Id,
    }),
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(appsStore.get(app1Id).paymentStatus, "paid");
  assert.equal(appsStore.get(app2Id).paymentStatus, "failed");
  assert.equal(appsStore.get(app3Id).paymentStatus, "pending");

  // Wait briefly for async certificate promise
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);

  // 6. Repeated /verify and duplicate /webhook do NOT trigger duplicate SMS or certificates
  const verifyDup = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderId,
      razorpay_payment_id: payId,
      razorpay_signature: sig,
      applicationId: app1Id,
    }),
  });
  assert.equal(verifyDup.status, 200);
  const verifyDupBody = await verifyDup.json();
  assert.equal(verifyDupBody.alreadyPaid, true);

  const webhookPayload = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: { entity: { id: payId, order_id: orderId, method: "upi", notes: { applicationId: app1Id } } },
    },
  });
  const webhookSig = crypto
    .createHmac("sha256", "mock_webhook_secret")
    .update(webhookPayload)
    .digest("hex");
  const webhookRes = await fetch(`${srv.baseUrl}/api/payments/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": webhookSig,
    },
    body: webhookPayload,
  });
  assert.equal(webhookRes.status, 200);
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);

  // 7. Already-paid application cannot create a new payment order
  const paidOrderRes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify({
      jobPostingId: job1Id,
      applicationId: app1Id,
      gender: "male",
      category: "general",
    }),
  });
  assert.equal(paidOrderRes.status, 400);

  // 8. Same mobile + same job after previous paid application -> creates NEW Application 4
  const res4 = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify(basePayload(job1Id, "Aryan Fourth")),
  });
  assert.equal(res4.status, 201);
  assert.equal(appsStore.get(app1Id).paymentStatus, "paid");

  // 9. Same mobile + different job -> creates NEW Application 5
  const res5 = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${fullToken}`,
    },
    body: JSON.stringify(basePayload(job2Id, "Aryan Job2")),
  });
  assert.equal(res5.status, 201);

  // 10. Two simultaneous submissions create 2 independent records with unique applicationNumbers
  const [simA, simB] = await Promise.all([
    fetch(`${srv.baseUrl}/api/applications/apply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${fullToken}`,
      },
      body: JSON.stringify(basePayload(job1Id, "Sim A")),
    }),
    fetch(`${srv.baseUrl}/api/applications/apply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${fullToken}`,
      },
      body: JSON.stringify(basePayload(job1Id, "Sim B")),
    }),
  ]);
  assert.equal(simA.status, 201);
  assert.equal(simB.status, 201);
  const simABody = await simA.json();
  const simBBody = await simB.json();
  assert.notEqual(simABody.data.application._id, simBBody.data.application._id);
  assert.notEqual(
    simABody.data.application.applicationNumber,
    simBBody.data.application.applicationNumber
  );

  // 11. GET /api/applications/check/:jobPostingId returns count & canApply: true
  const checkRes = await fetch(`${srv.baseUrl}/api/applications/check/${job1Id}`, {
    headers: { Authorization: `Bearer ${fullToken}` },
  });
  assert.equal(checkRes.status, 200);
  const checkBody = await checkRes.json();
  assert.equal(checkBody.data.hasApplied, true);
  assert.equal(checkBody.data.canApply, true);
  assert.equal(checkBody.data.count, 6);
  assert.equal(checkBody.data.applications.length, 6);
});

test("Phase 3 Backend Security Hardening: token binding, privileged fields, Razorpay validation & concurrency", async (t) => {
  usersStore.clear();
  appsStore.clear();
  jobsStore.clear();
  certsStore.clear();
  orderCounter = 0;
  certCounter = 0;
  smsCalls = [];
  certCreateCalls = [];
  installMocks();

  let fetchBehavior = "ok"; // "ok" | "throw" | "wrong_amount" | "wrong_currency" | "wrong_order"
  Razorpay.prototype.addResources = function () {
    this.orders = {
      create: async (payload) => {
        orderCounter += 1;
        return {
          id: `order_p3_${orderCounter}`,
          amount: payload.amount,
          currency: payload.currency || "INR",
          receipt: payload.receipt,
          notes: payload.notes,
        };
      },
    };
    this.payments = {
      fetch: async (payId) => {
        if (fetchBehavior === "throw") {
          throw new Error("Razorpay network timeout");
        }
        return {
          id: payId,
          order_id:
            fetchBehavior === "wrong_order"
              ? "order_mismatch_xyz"
              : globalThis.__mockPaymentOrderId || "order_p3_1",
          amount: fetchBehavior === "wrong_amount" ? 100 : 50000,
          currency: fetchBehavior === "wrong_currency" ? "USD" : "INR",
          method: "upi",
          status: "captured",
        };
      },
    };
  };

  const jobId = makeId();
  jobsStore.set(jobId, {
    _id: jobId,
    title: "District Manager",
    post: { en: "District Manager", hi: "जिला प्रबंधक" },
    feeStructure: { male_general: "500" },
    status: "Active",
  });

  const srv = await startServer();
  t.after(async () => {
    await srv.close();
  });

  // Create App A and App B for the same applicant
  const resA = await fetch(`${srv.baseUrl}/api/applications/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidateName: "Applicant A",
      fatherName: "Father A",
      mobile: "9876500099",
      district: "Patna",
      higherEducation: "Graduate",
      gender: "male",
      category: "general",
      jobPostingId: jobId,
    }),
  });
  assert.equal(resA.status, 201);
  const bodyA = await resA.json();
  const appAId = bodyA.data.application._id;
  const tokenA = bodyA.data.token; // scoped to appAId
  const userId = bodyA.data.user.id;
  const applicantJwt = generateToken({ id: userId, role: "applicant" });
  const adminUserId = makeId();
  usersStore.set(adminUserId, { _id: adminUserId, role: "admin", phone: "9876500000", isActive: true });
  const adminJwt = generateToken({ id: adminUserId, role: "admin" });

  // Applicant attempts to submit privileged fields via POST /api/applications -> must be stripped
  const resB = await fetch(`${srv.baseUrl}/api/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${applicantJwt}`,
    },
    body: JSON.stringify({
      candidateName: "Applicant B",
      fatherName: "Father B",
      mobile: "9876500099",
      district: "Gaya",
      higherEducation: "Graduate",
      gender: "male",
      category: "general",
      jobPostingId: jobId,
      status: "Approved",
      mouStatus: "paid",
      mouPaymentId: "pay_fake",
      employeeId: "JAP/BR/DM/FAKE",
      paymentStatus: "paid",
    }),
  });
  assert.equal(resB.status, 201);
  const bodyB = await resB.json();
  const appBId = bodyB.data.application._id;
  assert.equal(bodyB.data.application.status, "Pending");
  assert.equal(bodyB.data.application.mouStatus, "pending");
  assert.equal(bodyB.data.application.paymentStatus, "pending");
  assert.equal(bodyB.data.application.employeeId ?? null, null);

  // Admin caller can still set status if needed
  const resAdmin = await fetch(`${srv.baseUrl}/api/applications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminJwt}`,
    },
    body: JSON.stringify({
      candidateName: "Admin Created",
      fatherName: "Father C",
      mobile: "9876500088",
      district: "Patna",
      higherEducation: "Graduate",
      gender: "male",
      category: "general",
      jobPostingId: jobId,
      status: "Active",
    }),
  });
  assert.equal(resAdmin.status, 201);
  const bodyAdmin = await resAdmin.json();
  assert.equal(bodyAdmin.data.application.status, "Active");

  // 1. App A scoped paymentToken used against App B on create-order -> 403
  const crossOrderRes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      jobPostingId: jobId,
      applicationId: appBId,
      gender: "male",
      category: "general",
    }),
  });
  assert.equal(crossOrderRes.status, 403);

  // 2. Incorrect token purpose -> 403
  const wrongPurposeToken = generateScopedToken(
    { id: userId, role: "applicant", purpose: "password_reset", applicationId: appAId },
    "10m"
  );
  const wrongPurposeRes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${wrongPurposeToken}`,
    },
    body: JSON.stringify({
      jobPostingId: jobId,
      applicationId: appAId,
      gender: "male",
      category: "general",
    }),
  });
  assert.equal(wrongPurposeRes.status, 403);

  // 3. Verify with missing stored orderId on App B -> 400
  const missingOrderSig = crypto
    .createHmac("sha256", "mock_razorpay_secret")
    .update("order_missing_1|pay_missing_1")
    .digest("hex");
  const missingOrderRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${applicantJwt}`,
    },
    body: JSON.stringify({
      razorpay_order_id: "order_missing_1",
      razorpay_payment_id: "pay_missing_1",
      razorpay_signature: missingOrderSig,
      applicationId: appBId,
    }),
  });
  assert.equal(missingOrderRes.status, 400);
  assert.equal(appsStore.get(appBId).paymentStatus, "pending");

  // Create legitimate order for App A
  const orderARes = await fetch(`${srv.baseUrl}/api/payments/create-order`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      jobPostingId: jobId,
      applicationId: appAId,
      gender: "male",
      category: "general",
    }),
  });
  assert.equal(orderARes.status, 200);
  const orderAId = (await orderARes.json()).data.orderId;
  globalThis.__mockPaymentOrderId = orderAId;
  const payAId = "pay_p3_a";
  const sigA = crypto
    .createHmac("sha256", "mock_razorpay_secret")
    .update(`${orderAId}|${payAId}`)
    .digest("hex");

  // 4. App A token used to verify App B -> 403
  const crossVerifyRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderAId,
      razorpay_payment_id: payAId,
      razorpay_signature: sigA,
      applicationId: appBId,
    }),
  });
  assert.equal(crossVerifyRes.status, 403);

  // 5. Incorrect orderId on App A -> 400
  const badOrderSig = crypto
    .createHmac("sha256", "mock_razorpay_secret")
    .update(`order_wrong|${payAId}`)
    .digest("hex");
  const badOrderRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      razorpay_order_id: "order_wrong",
      razorpay_payment_id: payAId,
      razorpay_signature: badOrderSig,
      applicationId: appAId,
    }),
  });
  assert.equal(badOrderRes.status, 400);
  assert.equal(appsStore.get(appAId).paymentStatus, "pending");

  // 6. Razorpay fetch failure -> 502 and App A remains pending
  fetchBehavior = "throw";
  const fetchFailRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderAId,
      razorpay_payment_id: payAId,
      razorpay_signature: sigA,
      applicationId: appAId,
    }),
  });
  assert.equal(fetchFailRes.status, 502);
  assert.equal(appsStore.get(appAId).paymentStatus, "pending");

  // 7. Incorrect amount -> 400 and App A remains pending
  fetchBehavior = "wrong_amount";
  const badAmtRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderAId,
      razorpay_payment_id: payAId,
      razorpay_signature: sigA,
      applicationId: appAId,
    }),
  });
  assert.equal(badAmtRes.status, 400);
  assert.equal(appsStore.get(appAId).paymentStatus, "pending");

  // 8. Incorrect currency -> 400 and App A remains pending
  fetchBehavior = "wrong_currency";
  const badCurrRes = await fetch(`${srv.baseUrl}/api/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${tokenA}`,
    },
    body: JSON.stringify({
      razorpay_order_id: orderAId,
      razorpay_payment_id: payAId,
      razorpay_signature: sigA,
      applicationId: appAId,
    }),
  });
  assert.equal(badCurrRes.status, 400);
  assert.equal(appsStore.get(appAId).paymentStatus, "pending");

  // 9. Concurrent verify + webhook for App A -> exactly 1 SMS & 1 certificate, App B untouched
  fetchBehavior = "ok";
  smsCalls = [];
  certCreateCalls = [];
  const webhookBody = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: { entity: { id: payAId, order_id: orderAId, method: "upi", notes: { applicationId: appAId } } },
    },
  });
  const webhookSig = crypto
    .createHmac("sha256", "mock_webhook_secret")
    .update(webhookBody)
    .digest("hex");

  const [vRes, wRes] = await Promise.all([
    fetch(`${srv.baseUrl}/api/payments/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        razorpay_order_id: orderAId,
        razorpay_payment_id: payAId,
        razorpay_signature: sigA,
        applicationId: appAId,
      }),
    }),
    fetch(`${srv.baseUrl}/api/payments/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": webhookSig,
      },
      body: webhookBody,
    }),
  ]);
  assert.equal(vRes.status, 200);
  assert.equal(wRes.status, 200);
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(appsStore.get(appAId).paymentStatus, "paid");
  assert.equal(appsStore.get(appBId).paymentStatus, "pending");
  assert.equal(appsStore.get(appBId).orderId, null);
  assert.equal(appsStore.get(appBId).paymentId, null);
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);
});

test("Phase 3.2 Razorpay Webhook Security: fail-closed signature, strict validation, MOU atomicity & side-effect protection", async (t) => {
  usersStore.clear();
  appsStore.clear();
  jobsStore.clear();
  certsStore.clear();
  orderCounter = 0;
  certCounter = 0;
  smsCalls = [];
  certCreateCalls = [];
  installMocks();

  let webhookSecretOverride = "mock_webhook_secret";
  Settings.getSettings = async () => ({
    razorpay: {
      isTestMode: true,
      testKeyId: "rzp_test_mock_key",
      testKeySecret: "mock_razorpay_secret",
      testWebhookSecret: webhookSecretOverride,
    },
  });

  let orderFetchPaymentsResult = { items: [] };
  Razorpay.prototype.addResources = function () {
    this.orders = {
      create: async (payload) => {
        orderCounter += 1;
        return {
          id: `order_wh_${orderCounter}`,
          amount: payload.amount,
          currency: payload.currency || "INR",
          receipt: payload.receipt,
          notes: payload.notes,
        };
      },
      fetchPayments: async () => orderFetchPaymentsResult,
    };
    this.payments = {
      fetch: async (payId) => ({
        id: payId,
        order_id: globalThis.__mockPaymentOrderId || "order_wh_1",
        amount: 50000,
        currency: "INR",
        method: "upi",
        status: "captured",
      }),
    };
  };

  const jobId = makeId();
  jobsStore.set(jobId, {
    _id: jobId,
    title: "District Manager",
    post: { en: "District Manager", hi: "जिला प्रबंधक" },
    feeStructure: { male_general: "500" },
    status: "Active",
  });

  const userId = makeId();
  usersStore.set(userId, { _id: userId, phone: "9876500111", role: "applicant" });

  const app1 = await Application.create({
    applicationNumber: "111222333",
    candidateName: "Webhook User 1",
    fatherName: "Father 1",
    mobile: "9876500111",
    district: "Patna",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId: jobId,
    createdBy: userId,
    orderId: "order_wh_app1",
    paymentStatus: "pending",
  });
  const app2 = await Application.create({
    applicationNumber: "444555666",
    candidateName: "Webhook User 2",
    fatherName: "Father 2",
    mobile: "9876500111",
    district: "Gaya",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId: jobId,
    createdBy: userId,
    orderId: "order_wh_app2",
    paymentStatus: "pending",
  });
  const appNoOrder = await Application.create({
    applicationNumber: "777888999",
    candidateName: "No Order App",
    fatherName: "Father 3",
    mobile: "9876500111",
    district: "Patna",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId: jobId,
    createdBy: userId,
    orderId: null,
    paymentStatus: "pending",
  });
  const appMou = await Application.create({
    applicationNumber: "101010101",
    candidateName: "MOU Candidate",
    fatherName: "Father 4",
    mobile: "9876500111",
    district: "Patna",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId: jobId,
    createdBy: userId,
    paymentStatus: "paid",
    mouOrderId: "order_mou_1",
    mouAmount: 1000,
    mouStatus: "pending",
    post: "District Manager",
    state: "Bihar",
  });

  const srv = await startServer();
  t.after(async () => {
    await srv.close();
  });

  const sendWebhook = async (bodyObj, sigOverride = null) => {
    const raw = JSON.stringify(bodyObj);
    const sig =
      sigOverride !== null
        ? sigOverride
        : crypto.createHmac("sha256", "mock_webhook_secret").update(raw).digest("hex");
    return fetch(`${srv.baseUrl}/api/payments/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sig ? { "x-razorpay-signature": sig } : {}),
      },
      body: raw,
    });
  };

  // 1. Missing webhook secret -> fail closed (500), no side effects
  webhookSecretOverride = "";
  const prevEnvSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.RAZORPAY_WEBHOOK_SECRET = "";
  const noSecretRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_1",
          order_id: "order_wh_app1",
          amount: 50000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(noSecretRes.status, 500);
  webhookSecretOverride = "mock_webhook_secret";
  process.env.RAZORPAY_WEBHOOK_SECRET = prevEnvSecret || "";

  // 2. Invalid webhook signature -> 400
  const badSigRes = await sendWebhook(
    {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_1",
            order_id: "order_wh_app1",
            amount: 50000,
            currency: "INR",
            status: "captured",
            notes: { applicationId: app1._id },
          },
        },
      },
    },
    "invalid_signature_hex"
  );
  assert.equal(badSigRes.status, 400);

  // 3. Incorrect application payment amount -> 400
  const badAmtRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_bad_amt",
          order_id: "order_wh_app1",
          amount: 100,
          currency: "INR",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(badAmtRes.status, 400);

  // 4. Incorrect currency -> 400
  const badCurrRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_bad_curr",
          order_id: "order_wh_app1",
          amount: 50000,
          currency: "USD",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(badCurrRes.status, 400);

  // 5. Missing payment ID (and Razorpay API returns no payments) -> 400
  orderFetchPaymentsResult = { items: [] };
  const noPayIdRes = await sendWebhook({
    event: "order.paid",
    payload: {
      order: {
        entity: {
          id: "order_wh_app1",
          amount: 50000,
          currency: "INR",
          status: "paid",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(noPayIdRes.status, 400);

  // 6. Missing order ID -> 400
  const noOrderIdRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_no_ord",
          amount: 50000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(noOrderIdRes.status, 400);

  // 7. Null stored application order ID -> 400
  const nullStoredOrdRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_null_ord",
          order_id: "order_anything",
          amount: 50000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: appNoOrder._id },
        },
      },
    },
  });
  assert.equal(nullStoredOrdRes.status, 400);

  // 8. Wrong stored order ID -> 400
  const wrongOrdRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_wrong_ord",
          order_id: "order_different",
          amount: 50000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(wrongOrdRes.status, 400);

  // 9. notes.applicationId and orderId resolving to different applications -> 400
  const conflictRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_conflict",
          order_id: "order_wh_app2",
          amount: 50000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(conflictRes.status, 400);

  // 10. Invalid payment status -> 400
  const badStatusRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_bad_status",
          order_id: "order_wh_app1",
          amount: 50000,
          currency: "INR",
          status: "authorized",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(badStatusRes.status, 400);

  // Confirm zero side effects from all rejected events above
  assert.equal(appsStore.get(app1._id).paymentStatus, "pending");
  assert.equal(appsStore.get(app2._id).paymentStatus, "pending");
  assert.equal(appsStore.get(appNoOrder._id).paymentStatus, "pending");
  assert.equal(smsCalls.length, 0);
  assert.equal(certCreateCalls.length, 0);

  // 11. Valid order.paid event (using server fetchPayments fallback) -> marks app1 paid
  orderFetchPaymentsResult = {
    items: [
      {
        id: "pay_order_paid_1",
        order_id: "order_wh_app1",
        amount: 50000,
        currency: "INR",
        status: "captured",
        method: "netbanking",
      },
    ],
  };
  const validOrderPaidRes = await sendWebhook({
    event: "order.paid",
    payload: {
      order: {
        entity: {
          id: "order_wh_app1",
          amount: 50000,
          currency: "INR",
          status: "paid",
          notes: { applicationId: app1._id },
        },
      },
    },
  });
  assert.equal(validOrderPaidRes.status, 200);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(appsStore.get(app1._id).paymentStatus, "paid");
  assert.equal(appsStore.get(app2._id).paymentStatus, "pending");
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);

  // 12. Duplicate & concurrent payment.captured webhooks for app2 -> 1 SMS, 1 certificate
  smsCalls = [];
  certCreateCalls = [];
  const validApp2Event = {
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_app2_1",
          order_id: "order_wh_app2",
          amount: 50000,
          currency: "INR",
          status: "captured",
          method: "upi",
          notes: { applicationId: app2._id },
        },
      },
    },
  };
  const [c1, c2, c3] = await Promise.all([
    sendWebhook(validApp2Event),
    sendWebhook(validApp2Event),
    sendWebhook(validApp2Event),
  ]);
  assert.equal(c1.status, 200);
  assert.equal(c2.status, 200);
  assert.equal(c3.status, 200);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(appsStore.get(app2._id).paymentStatus, "paid");
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);

  // 13. Invalid MOU amount / currency / order ID -> 400 and mouStatus remains pending
  const badMouAmtRes = await sendWebhook({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_mou_bad",
          order_id: "order_mou_1",
          amount: 50000, // expected 100000
          currency: "INR",
          status: "captured",
          notes: { applicationId: appMou._id, type: "mou_payment" },
        },
      },
    },
  });
  assert.equal(badMouAmtRes.status, 400);
  assert.equal(appsStore.get(appMou._id).mouStatus, "pending");

  // 14. Concurrent valid MOU webhooks -> marks mouStatus paid atomically & upgrades user role
  const validMouEvent = {
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_mou_ok",
          order_id: "order_mou_1",
          amount: 100000,
          currency: "INR",
          status: "captured",
          notes: { applicationId: appMou._id, type: "mou_payment" },
        },
      },
    },
  };
  const [m1, m2] = await Promise.all([
    sendWebhook(validMouEvent),
    sendWebhook(validMouEvent),
  ]);
  assert.equal(m1.status, 200);
  assert.equal(m2.status, 200);
  assert.equal(appsStore.get(appMou._id).mouStatus, "paid");
  assert.equal(appsStore.get(appMou._id).mouPaymentId, "pay_mou_ok");
  assert.equal(usersStore.get(userId).role, "employee");
});

test("Phase 3.4 Raw Webhook Body Security: reject missing/empty rawBody without fallback", async (t) => {
  usersStore.clear();
  appsStore.clear();
  jobsStore.clear();
  certsStore.clear();
  smsCalls = [];
  certCreateCalls = [];
  installMocks();

  const jobId = makeId();
  jobsStore.set(jobId, {
    _id: jobId,
    title: "District Manager",
    post: { en: "District Manager", hi: "जिला प्रबंधक" },
    feeStructure: { male_general: "500" },
    status: "Active",
  });
  const userId = makeId();
  usersStore.set(userId, { _id: userId, phone: "9876500222", role: "applicant" });

  const app = await Application.create({
    applicationNumber: "222333444",
    candidateName: "RawBody Test",
    fatherName: "Father RB",
    mobile: "9876500222",
    district: "Patna",
    higherEducation: "Graduate",
    gender: "male",
    category: "general",
    jobPostingId: jobId,
    createdBy: userId,
    orderId: "order_rb_1",
    paymentStatus: "pending",
  });

  // Server WITHOUT rawBody capture (simulating missing rawBody)
  const noRawApp = express();
  noRawApp.use(express.json());
  noRawApp.use("/api/payments", paymentsRouter);
  const noRawSrv = http.createServer(noRawApp);
  await new Promise((resolve) => noRawSrv.listen(0, "127.0.0.1", resolve));
  const noRawUrl = `http://127.0.0.1:${noRawSrv.address().port}`;

  // Server WITH empty Buffer rawBody
  const emptyRawApp = express();
  emptyRawApp.use(express.json({ verify: (req) => { req.rawBody = Buffer.alloc(0); } }));
  emptyRawApp.use("/api/payments", paymentsRouter);
  const emptyRawSrv = http.createServer(emptyRawApp);
  await new Promise((resolve) => emptyRawSrv.listen(0, "127.0.0.1", resolve));
  const emptyRawUrl = `http://127.0.0.1:${emptyRawSrv.address().port}`;

  // Normal server WITH rawBody Buffer capture (like server.js)
  const validRawApp = express();
  validRawApp.use(express.json({ verify: (req, _res, buf) => { req.rawBody = buf; } }));
  validRawApp.use("/api/payments", paymentsRouter);
  const validRawSrv = http.createServer(validRawApp);
  await new Promise((resolve) => validRawSrv.listen(0, "127.0.0.1", resolve));
  const validRawUrl = `http://127.0.0.1:${validRawSrv.address().port}`;

  t.after(async () => {
    await new Promise((r) => noRawSrv.close(r));
    await new Promise((r) => emptyRawSrv.close(r));
    await new Promise((r) => validRawSrv.close(r));
  });

  const payloadObj = {
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_rb_1",
          order_id: "order_rb_1",
          amount: 50000,
          currency: "INR",
          status: "captured",
          method: "upi",
          notes: { applicationId: app._id },
        },
      },
    },
  };
  const rawJson = JSON.stringify(payloadObj);
  const validSig = crypto
    .createHmac("sha256", "mock_webhook_secret")
    .update(rawJson)
    .digest("hex");

  // 1. Valid JSON body + valid signature, but missing req.rawBody -> rejected (400)
  const resMissing = await fetch(`${noRawUrl}/api/payments/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-razorpay-signature": validSig },
    body: rawJson,
  });
  assert.equal(resMissing.status, 400);

  // 2. Empty req.rawBody Buffer -> rejected (400)
  const resEmpty = await fetch(`${emptyRawUrl}/api/payments/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-razorpay-signature": validSig },
    body: rawJson,
  });
  assert.equal(resEmpty.status, 400);

  // 3. Valid rawBody + invalid signature -> rejected (400)
  const resBadSig = await fetch(`${validRawUrl}/api/payments/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-razorpay-signature": "bad_sig" },
    body: rawJson,
  });
  assert.equal(resBadSig.status, 400);

  // Ensure rejected requests caused zero side effects
  assert.equal(appsStore.get(app._id).paymentStatus, "pending");
  assert.equal(smsCalls.length, 0);
  assert.equal(certCreateCalls.length, 0);

  // 4. Valid rawBody Buffer + valid signature -> accepted (200)
  const resValid = await fetch(`${validRawUrl}/api/payments/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-razorpay-signature": validSig },
    body: rawJson,
  });
  assert.equal(resValid.status, 200);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(appsStore.get(app._id).paymentStatus, "paid");
  assert.equal(smsCalls.length, 1);
  assert.equal(certCreateCalls.length, 1);
});
