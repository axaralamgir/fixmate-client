/**
 * Phase 10 challenge verification.
 *
 * Exercises the four assignment challenges independently against the running
 * local stack. Challenges 1-3 use the seeded accounts and API; challenge 4
 * checks webhook signature rejection here, while a real Stripe event replay is
 * run separately with the Stripe CLI.
 *
 * The only mutation is one temporary booking owned by `demo.customer3`. It is
 * created through the normal API, driven through the status pipeline, and
 * deleted again in the cleanup step with its marker and object ID.
 *
 * Local:
 *   node --env-file=.env.local scripts/verify-challenges.mjs
 */
import assert from "node:assert/strict";
import { MongoClient, ObjectId } from "mongodb";

const APP_URL = (
  process.env.PHASE12_APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");
const API_URL = (
  process.env.PHASE12_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/$/, "");
const MONGODB_URI = process.env.MONGODB_URI;
const DATABASE_NAME = process.env.DATABASE_NAME || "fixmate";

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set. Run with --env-file=.env.local.");
}

const ACCOUNTS = {
  customer: {
    email: process.env.SMOKE_CUSTOMER3_EMAIL || "demo.customer3@fixmate.app",
    password: process.env.SMOKE_CUSTOMER3_PASSWORD || "Customer@123",
  },
  otherCustomer: {
    email: process.env.SMOKE_CUSTOMER_EMAIL || "demo.customer@fixmate.app",
    password: process.env.SMOKE_CUSTOMER_PASSWORD || "Customer@123",
  },
  paidCustomer: {
    email: process.env.SMOKE_CUSTOMER2_EMAIL || "demo.customer2@fixmate.app",
    password: process.env.SMOKE_CUSTOMER2_PASSWORD || "Customer@123",
  },
  technician: {
    email: process.env.SMOKE_TECHNICIAN_EMAIL || "demo.tech1@fixmate.app",
    password: process.env.SMOKE_TECHNICIAN_PASSWORD || "Technician@123",
  },
  otherTechnician: {
    email: process.env.SMOKE_TECHNICIAN2_EMAIL || "demo.tech2@fixmate.app",
    password: process.env.SMOKE_TECHNICIAN2_PASSWORD || "Technician@123",
  },
  admin: {
    email: process.env.SMOKE_ADMIN_EMAIL || "admin@fixmate.app",
    password: process.env.SMOKE_ADMIN_PASSWORD || "Admin@12345",
  },
};

const MARKER = `Phase 10 verification booking ${Date.now()}. Safe to delete automatically.`;
const PAID_BOOKING_ID = process.env.PAID_BOOKING_ID || null;

let failures = 0;

const check = async (name, fn) => {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL ${name}: ${error.message}`);
  }
};

const readBody = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const expectStatus = (actual, expected, label, body) => {
  assert.equal(
    actual,
    expected,
    `${label}: expected ${expected}, got ${actual}. Body=${JSON.stringify(body)}`,
  );
};

const cookieHeader = (cookies) =>
  [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const signIn = async (account) => {
  const cookies = new Map();
  const collect = (response) => {
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(";");
      const separator = pair.indexOf("=");
      if (separator > 0) {
        cookies.set(pair.slice(0, separator).trim(), pair.slice(separator + 1));
      }
    }
  };

  // Production enforces Better Auth's 3 sign-ins per 10 seconds. Wait for the
  // window to roll over instead of weakening the limit.
  let signInResponse = await fetch(`${APP_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: APP_URL },
    body: JSON.stringify({ email: account.email, password: account.password }),
  });
  if (signInResponse.status === 429) {
    await sleep(11_000);
    signInResponse = await fetch(`${APP_URL}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: APP_URL },
      body: JSON.stringify({ email: account.email, password: account.password }),
    });
  }
  collect(signInResponse);
  expectStatus(
    signInResponse.status,
    200,
    `sign in ${account.email}`,
    await readBody(signInResponse.clone()),
  );

  const tokenResponse = await fetch(`${APP_URL}/api/auth/token`, {
    headers: { origin: APP_URL, cookie: cookieHeader(cookies) },
  });
  const tokenBody = await readBody(tokenResponse.clone());
  expectStatus(tokenResponse.status, 200, `token ${account.email}`, tokenBody);
  assert.equal(typeof tokenBody?.token, "string", `token ${account.email}: missing token`);

  return tokenBody.token;
};

const api = (path, token, options = {}) =>
  fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

const getJson = async (path, token) => {
  const response = await api(path, token);
  return { response, body: await readBody(response.clone()) };
};

const postJson = async (path, token, payload) => {
  const response = await api(path, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return { response, body: await readBody(response.clone()) };
};

const patchJson = async (path, token, payload = {}) => {
  const response = await api(path, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return { response, body: await readBody(response.clone()) };
};

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

console.log(`Phase 10 challenge verification\n  app: ${APP_URL}\n  api: ${API_URL}`);

const mongo = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 20_000 });
await mongo.connect();
const db = mongo.db(DATABASE_NAME);

const users = await db
  .collection("user")
  .find({ email: { $in: Object.values(ACCOUNTS).map((account) => account.email) } })
  .toArray();
const usersByEmail = new Map(users.map((user) => [user.email, user]));

const customerUser = usersByEmail.get(ACCOUNTS.customer.email);
const technicianUser = usersByEmail.get(ACCOUNTS.technician.email);
const otherTechnicianUser = usersByEmail.get(ACCOUNTS.otherTechnician.email);
assert.ok(customerUser, "demo customer3 is missing");
assert.ok(technicianUser, "demo tech1 is missing");
assert.ok(otherTechnicianUser, "demo tech2 is missing");

const activeServiceIds = new Set(
  (
    await db
      .collection("bookings")
      .find(
        {
          customerId: customerUser._id,
          status: { $in: ["requested", "accepted", "in-progress"] },
        },
        { projection: { serviceId: 1 } },
      )
      .toArray()
  ).map((booking) => String(booking.serviceId)),
);

const approvedServices = await db
  .collection("services")
  .find({ approvalStatus: "approved", isAvailable: true })
  .toArray();
const knownTechnicianIds = new Set([
  String(technicianUser._id),
  String(otherTechnicianUser._id),
]);
const testService = approvedServices.find(
  (service) =>
    service.technicianId &&
    knownTechnicianIds.has(String(service.technicianId)) &&
    !activeServiceIds.has(String(service._id)),
);
assert.ok(testService, "no approved service is free for the verification booking");

const ownerIsTech1 = String(testService.technicianId) === String(technicianUser._id);
const ownerAccount = ownerIsTech1 ? ACCOUNTS.technician : ACCOUNTS.otherTechnician;
const wrongOwnerAccount = ownerIsTech1 ? ACCOUNTS.otherTechnician : ACCOUNTS.technician;

// Sign in after the database lookup so a misconfiguration fails fast. The
// 3-per-10s production limit applies across accounts, so pause between groups.
const tokens = {};
let signInCount = 0;
for (const [key, account] of Object.entries(ACCOUNTS)) {
  if (signInCount > 0 && signInCount % 3 === 0) {
    await sleep(11_000);
  }
  tokens[key] = await signIn(account);
  signInCount += 1;
}
const ownerToken = ownerIsTech1 ? tokens.technician : tokens.otherTechnician;
const wrongOwnerToken = ownerIsTech1 ? tokens.otherTechnician : tokens.technician;

let tempBookingId = null;
const before = {
  bookings: await db.collection("bookings").countDocuments(),
  payments: await db.collection("payments").countDocuments(),
};

console.log(`\nChallenge 1 - server-side discovery`);

await check("public directory returns approved services", async () => {
  const { response, body } = await getJson("/services?limit=50");
  expectStatus(response.status, 200, "service list", body);
  assert.ok(Array.isArray(body?.data), "service list is not an array");
  assert.ok(body.data.length >= 12, `only ${body.data.length} approved services returned`);
  assert.equal(body.count, body.data.length);
});

await check("category filter is applied in MongoDB", async () => {
  const category = "Refrigerator";
  const { response, body } = await getJson(
    `/services?category=${encodeURIComponent(category)}&limit=50`,
  );
  expectStatus(response.status, 200, "category filter", body);
  assert.ok(body.data.length > 0, `no services in ${category}`);
  assert.ok(
    body.data.every((service) => service.category === category),
    "category filter returned another category",
  );
});

await check("service mode filter is applied in MongoDB", async () => {
  const mode = "Shop Drop-off";
  const { response, body } = await getJson(`/services?mode=${encodeURIComponent(mode)}&limit=50`);
  expectStatus(response.status, 200, "mode filter", body);
  assert.ok(body.data.length > 0, `no services with mode ${mode}`);
  assert.ok(
    body.data.every((service) => service.serviceMode === mode),
    "mode filter returned another service mode",
  );
});

await check("text search matches title, category, description or technician", async () => {
  const term = "refrigerator";
  const { response, body } = await getJson(`/services?q=${term}&limit=50`);
  expectStatus(response.status, 200, "search", body);
  assert.ok(body.data.length > 0, `no services matched ${term}`);
  for (const service of body.data) {
    const haystack = [
      service.title,
      service.category,
      service.description,
      service.technicianName,
    ]
      .join(" ")
      .toLowerCase();
    assert.ok(haystack.includes(term), `result does not contain the search term: ${service.title}`);
  }
});

await check("price ascending sort is server-side", async () => {
  const { response, body } = await getJson("/services?sort=price_asc&limit=50");
  expectStatus(response.status, 200, "price ascending", body);
  for (let index = 1; index < body.data.length; index += 1) {
    assert.ok(
      body.data[index - 1].basePrice <= body.data[index].basePrice,
      "price_asc results are out of order",
    );
  }
});

await check("price descending sort is server-side", async () => {
  const { response, body } = await getJson("/services?sort=price_desc&limit=50");
  expectStatus(response.status, 200, "price descending", body);
  for (let index = 1; index < body.data.length; index += 1) {
    assert.ok(
      body.data[index - 1].basePrice >= body.data[index].basePrice,
      "price_desc results are out of order",
    );
  }
});

await check("newest sort is server-side", async () => {
  const { response, body } = await getJson("/services?sort=newest&limit=50");
  expectStatus(response.status, 200, "newest", body);
  for (let index = 1; index < body.data.length; index += 1) {
    assert.ok(
      new Date(body.data[index - 1].createdAt).getTime() >=
        new Date(body.data[index].createdAt).getTime(),
      "newest results are out of order",
    );
  }
});

await check("unknown filters fall back safely and regex input is escaped", async () => {
  const fallback = await getJson("/services?category=Nope&mode=Nope&sort=nope&limit=999");
  expectStatus(fallback.response.status, 200, "invalid filter fallback", fallback.body);
  assert.ok(fallback.body.data.length <= 50, "limit was not clamped");

  const literal = await getJson(`/services?q=${encodeURIComponent("[(")}&limit=10`);
  expectStatus(literal.response.status, 200, "literal regex search", literal.body);
  assert.equal(literal.body.data.length, 0, "regex characters should match no literal title");
});

console.log(`\nChallenge 2 - JWT verification and roles`);

await check("missing token returns 401", async () => {
  const { response, body } = await getJson("/bookings/mine");
  expectStatus(response.status, 401, "missing token", body);
});

await check("malformed token returns 401", async () => {
  const response = await fetch(`${API_URL}/bookings/mine`, {
    headers: { authorization: "Bearer not-a-jwt" },
  });
  expectStatus(response.status, 401, "malformed token", await readBody(response.clone()));
});

await check("customer cannot read admin bookings", async () => {
  const { response, body } = await getJson("/bookings/admin", tokens.customer);
  expectStatus(response.status, 403, "customer on admin route", body);
});

await check("admin cannot use the customer booking list", async () => {
  const { response, body } = await getJson("/bookings/mine", tokens.admin);
  expectStatus(response.status, 403, "admin on customer route", body);
});

await check("technician cannot use customer payment routes", async () => {
  const { response, body } = await getJson("/payments/mine", tokens.technician);
  expectStatus(response.status, 403, "technician on customer payments", body);
});

await check("customer cannot create technician services", async () => {
  const { response, body } = await postJson("/services", tokens.customer, {});
  expectStatus(response.status, 403, "customer on technician service route", body);
});

await check("ownership mismatch hides another customer's booking", async () => {
  const booking = await db
    .collection("bookings")
    .findOne({ customerId: usersByEmail.get(ACCOUNTS.paidCustomer.email)?._id });
  assert.ok(booking, "no booking found for the other customer");
  const { response, body } = await patchJson(
    `/bookings/mine/${String(booking._id)}/cancel`,
    tokens.customer,
  );
  expectStatus(response.status, 404, "wrong-owner cancel", body);
});

await check("identity and roles are reloaded from MongoDB", async () => {
  for (const [key, expectedRole] of [
    ["admin", "admin"],
    ["customer", "customer"],
    ["technician", "technician"],
  ]) {
    const { response, body } = await getJson("/auth/me", tokens[key]);
    expectStatus(response.status, 200, `auth/me ${key}`, body);
    assert.equal(body?.user?.role, expectedRole, `wrong role for ${key}`);
    assert.equal(body?.user?.email, ACCOUNTS[key].email, `wrong identity for ${key}`);
  }
});

console.log(`\nChallenge 3 - status pipeline and payment gate`);

await check("customer creates a server-owned requested booking", async () => {
  const { response, body } = await postJson("/bookings", tokens.customer, {
    serviceId: String(testService._id),
    phone: "+8801711000099",
    address: "House 10, Road 5, Dhanmondi, Dhaka",
    preferredDate: tomorrow(),
    problemDescription: MARKER,
    // These fields must all be ignored by the server.
    status: "completed",
    paymentStatus: "paid",
    amount: 1,
    finalAmount: 1,
    customerId: String(otherTechnicianUser._id),
    customerEmail: "attacker@example.com",
    technicianId: String(otherTechnicianUser._id),
  });
  expectStatus(response.status, 201, "create booking", body);
  tempBookingId = body?.data?.id;
  assert.ok(ObjectId.isValid(tempBookingId), "created booking has no valid id");

  const booking = body.data;
  assert.equal(booking.status, "requested", "client status was trusted");
  assert.equal(booking.paymentStatus, "unpaid", "client payment status was trusted");
  assert.equal(booking.amount, testService.basePrice, "client amount was trusted");
  assert.equal(booking.finalAmount, null, "client final amount was trusted");
  assert.equal(booking.customerId, String(customerUser._id), "client customer id was trusted");
  assert.equal(
    booking.technicianId,
    String(testService.technicianId),
    "client technician id was trusted",
  );
  assert.equal(booking.customerEmail, ACCOUNTS.customer.email, "client email was trusted");
});

await check("duplicate active booking returns 409", async () => {
  const { response, body } = await postJson("/bookings", tokens.customer, {
    serviceId: String(testService._id),
    phone: "+8801711000099",
    address: "House 10, Road 5, Dhanmondi, Dhaka",
    preferredDate: tomorrow(),
    problemDescription: MARKER,
  });
  expectStatus(response.status, 409, "duplicate booking", body);
});

await check("payment is rejected before completion", async () => {
  const { response, body } = await postJson("/payments/checkout", tokens.customer, {
    bookingId: tempBookingId,
  });
  expectStatus(response.status, 400, "checkout before completion", body);
});

await check("non-owner technician cannot accept the booking", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/accept`,
    wrongOwnerToken,
  );
  expectStatus(response.status, 404, "wrong-owner accept", body);
});

await check("customer cannot accept as a technician", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/accept`,
    tokens.customer,
  );
  expectStatus(response.status, 403, "customer accept", body);
});

await check("owner technician accepts a requested booking", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/accept`,
    ownerToken,
  );
  expectStatus(response.status, 200, "owner accept", body);
  assert.equal(body?.data?.status, "accepted");
});

await check("a repeated accept is rejected", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/accept`,
    ownerToken,
  );
  expectStatus(response.status, 400, "repeated accept", body);
});

await check("skipping straight to completed is rejected", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/complete`,
    ownerToken,
    { finalAmount: testService.basePrice },
  );
  expectStatus(response.status, 400, "skipped completion", body);
});

await check("owner technician starts an accepted booking", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/in-progress`,
    ownerToken,
  );
  expectStatus(response.status, 200, "start booking", body);
  assert.equal(body?.data?.status, "in-progress");
});

await check("completion requires a positive final amount", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/complete`,
    ownerToken,
    { finalAmount: 0 },
  );
  expectStatus(response.status, 400, "complete without amount", body);
});

await check("owner technician completes an in-progress booking", async () => {
  const { response, body } = await patchJson(
    `/bookings/technician/${tempBookingId}/complete`,
    ownerToken,
    { finalAmount: testService.basePrice + 150 },
  );
  expectStatus(response.status, 200, "complete booking", body);
  assert.equal(body?.data?.status, "completed");
  assert.equal(body?.data?.finalAmount, testService.basePrice + 150);
});

await check("another customer cannot pay the completed booking", async () => {
  const { response, body } = await postJson("/payments/checkout", tokens.otherCustomer, {
    bookingId: tempBookingId,
  });
  expectStatus(response.status, 404, "wrong-owner checkout", body);
});

await check("an already-paid booking is rejected", async () => {
  const paidBooking = PAID_BOOKING_ID
    ? { _id: new ObjectId(PAID_BOOKING_ID) }
    : await db
        .collection("bookings")
        .findOne({ customerId: usersByEmail.get(ACCOUNTS.paidCustomer.email)?._id, paymentStatus: "paid" });
  assert.ok(paidBooking, "no paid booking found for the payment gate check");
  const { response, body } = await postJson("/payments/checkout", tokens.paidCustomer, {
    bookingId: String(paidBooking._id),
  });
  expectStatus(response.status, 400, "paid booking checkout", body);
});

console.log(`\nChallenge 4 - webhook signature gate`);

await check("webhook rejects a missing signature", async () => {
  const response = await fetch(`${API_URL}/payments/webhook`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "checkout.session.completed" }),
  });
  expectStatus(response.status, 400, "missing webhook signature", await readBody(response.clone()));
});

await check("webhook rejects an invalid signature", async () => {
  const response = await fetch(`${API_URL}/payments/webhook`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": "t=1,v1=deadbeef",
    },
    body: JSON.stringify({ type: "checkout.session.completed" }),
  });
  expectStatus(response.status, 400, "invalid webhook signature", await readBody(response.clone()));
});

await check("rejected webhook requests create no payment records", async () => {
  const payments = await db.collection("payments").countDocuments();
  assert.equal(payments, before.payments, "a rejected webhook changed the payment count");
});

// Cleanup --------------------------------------------------------------------
if (tempBookingId && ObjectId.isValid(tempBookingId)) {
  const bookingId = new ObjectId(tempBookingId);
  await db.collection("payments").deleteMany({ bookingId });
  await db
    .collection("bookings")
    .deleteOne({ _id: bookingId, problemDescription: MARKER });
}

await check("verification booking was removed", async () => {
  const remaining = tempBookingId
    ? await db.collection("bookings").countDocuments({ _id: new ObjectId(tempBookingId) })
    : 0;
  assert.equal(remaining, 0, "verification booking still exists");
});

const after = {
  bookings: await db.collection("bookings").countDocuments(),
  payments: await db.collection("payments").countDocuments(),
};

await check("database counts are restored", async () => {
  assert.equal(after.bookings, before.bookings, "booking count changed");
  assert.equal(after.payments, before.payments, "payment count changed");
});

await mongo.close();

console.log(`\nPhase 10 verification: ${failures === 0 ? "ALL PASSED" : `${failures} FAILED`}`);
process.exitCode = failures === 0 ? 0 : 1;
