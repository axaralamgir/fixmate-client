/**
 * Creates (or repairs) the single administrator account.
 *
 * Public signup is deliberately not allowed to create admins, so this script
 * signs up with the normal customer role and then promotes the record
 * directly in MongoDB. Run it locally only:
 *
 *   npm run seed:admin
 */
import { ObjectId } from "mongodb";

import { auth, db } from "../src/lib/auth.js";

const email = (process.env.ADMIN_EMAIL || "admin@fixmate.app").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME || "FixMate Admin";

if (!password) {
  throw new Error("ADMIN_PASSWORD is missing. Set it in client/.env.local.");
}

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing. Set it in client/.env.local.");
}

async function main() {
  const users = db.collection("user");
  const existing = await users.findOne({ email });

  if (existing) {
    await users.updateOne({ _id: existing._id }, { $set: { role: "admin" } });
    console.log(`[seed] Existing account ${email} now has the admin role.`);
    return;
  }

  // The signup hook only accepts customer/technician, so promote afterwards.
  const result = await auth.api.signUpEmail({
    body: { name, email, password, role: "customer" },
  });

  const userId = result?.user?.id;
  if (!userId) {
    throw new Error(`Signup did not return a user id: ${JSON.stringify(result)}`);
  }

  // The Mongo adapter stores ids as ObjectId but returns them as strings.
  const storedId = ObjectId.isValid(userId) ? new ObjectId(userId) : userId;
  const updated = await users.updateOne({ _id: storedId }, { $set: { role: "admin" } });
  if (updated.matchedCount !== 1) {
    throw new Error(`Could not promote ${email}; user record ${userId} was not found.`);
  }

  console.log(`[seed] Created administrator ${email} (id: ${userId}).`);
}

try {
  await main();
} catch (error) {
  console.error("[seed] Failed:", error);
  process.exitCode = 1;
} finally {
  // Better Auth creates Mongo indexes in the background on first use.
  // Give those tasks a moment to finish before closing the shared pool.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await db.client.close().catch(() => {});
}
