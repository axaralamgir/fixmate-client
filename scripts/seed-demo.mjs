/**
 * Creates idempotent, connected demo data for examiner QA.
 *
 * Run after `npm run seed:admin`:
 *
 *   npm run seed:demo     # demo data only
 *   npm run seed:all      # admin account + demo data
 *
 * Better Auth creates the user accounts and hashes their passwords. Roles,
 * services, bookings and payments are then inserted directly into the same
 * MongoDB database that both apps already use. Re-running the script updates
 * the seeded records instead of creating duplicates.
 */
import { ObjectId } from "mongodb";

import { auth, db } from "../src/lib/auth.js";
import { SERVICE_CATEGORIES, SERVICE_MODES } from "../src/lib/constants.js";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing. Set it in client/.env.local.");
}

const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date();
const daysAgo = (days) => new Date(now.getTime() - days * DAY_MS);
const dateFromToday = (days) => daysAgo(-days).toISOString().slice(0, 10);
const image = (label) =>
  `https://placehold.co/900x560/0f172a/f8fafc?text=${encodeURIComponent(label)}`;
const toStoredId = (id) => (ObjectId.isValid(id) ? new ObjectId(id) : id);

const accounts = [
  {
    key: "customer1",
    email: "demo.customer@fixmate.app",
    password: "Customer@123",
    name: "Ayesha Rahman",
    role: "customer",
    phone: "+8801711000001",
    area: "Dhanmondi, Dhaka",
    bio: "Homeowner in Dhanmondi who books repairs for family devices.",
  },
  {
    key: "customer2",
    email: "demo.customer2@fixmate.app",
    password: "Customer@123",
    name: "Tanvir Ahmed",
    role: "customer",
    phone: "+8801711000002",
    area: "Mirpur, Dhaka",
    bio: "Looks for trusted technicians for apartment appliances.",
  },
  {
    key: "customer3",
    email: "demo.customer3@fixmate.app",
    password: "Customer@123",
    name: "Nadia Islam",
    role: "customer",
    phone: "+8801711000003",
    area: "Uttara, Dhaka",
    bio: "Uses FixMate to compare prices before requesting a repair.",
  },
  {
    key: "tech1",
    email: "demo.tech1@fixmate.app",
    password: "Technician@123",
    name: "Rakibul Hasan",
    role: "technician",
    phone: "+8801722000001",
    area: "Dhanmondi, Dhaka",
    bio: "Certified electronics technician with nine years of repair experience.",
  },
  {
    key: "tech2",
    email: "demo.tech2@fixmate.app",
    password: "Technician@123",
    name: "Shamim Akter",
    role: "technician",
    phone: "+8801722000002",
    area: "Mirpur, Dhaka",
    bio: "Appliance specialist covering home visits across greater Dhaka.",
  },
];

const serviceSeeds = [
  {
    key: "smartphone-screen",
    tech: "tech1",
    title: "iPhone screen and glass replacement",
    category: "Smartphone",
    mode: "Shop Drop-off",
    price: 4500,
    duration: "45-60 minutes",
    area: "Dhanmondi, Dhaka",
    description:
      "Cracked or unresponsive iPhone screens replaced with quality panels, including touch and display testing before collection.",
    imageLabel: "Smartphone+Screen",
  },
  {
    key: "smartphone-battery",
    tech: "tech2",
    title: "Samsung battery replacement",
    category: "Smartphone",
    mode: "Shop Drop-off",
    price: 2200,
    duration: "30-45 minutes",
    area: "Mirpur, Dhaka",
    description:
      "Fast battery diagnostics and replacement for Samsung Galaxy phones, with charging and heat testing included.",
    imageLabel: "Phone+Battery",
  },
  {
    key: "laptop-keyboard",
    tech: "tech1",
    title: "Laptop keyboard and touchpad repair",
    category: "Laptop & PC",
    mode: "Shop Drop-off",
    price: 3200,
    duration: "1-2 hours",
    area: "Dhanmondi, Dhaka",
    description:
      "Repairs sticky, dead or damaged keys and touchpads on common laptop models, with a full keyboard test before return.",
    imageLabel: "Laptop+Repair",
  },
  {
    key: "laptop-tuneup",
    tech: "tech1",
    title: "Laptop performance tune-up",
    category: "Laptop & PC",
    mode: "Home Visit",
    price: 1800,
    duration: "1-2 hours",
    area: "Central Dhaka",
    description:
      "Cleans cooling systems, removes bloatware and updates drivers so older laptops run quietly and stay stable.",
    imageLabel: "Laptop+Tuneup",
  },
  {
    key: "ac-split",
    tech: "tech2",
    title: "Split AC deep cleaning and servicing",
    category: "AC",
    mode: "Home Visit",
    price: 2600,
    duration: "1-2 hours",
    area: "Mirpur and Uttara, Dhaka",
    description:
      "Deep cleans filters, coils and drainage lines, checks gas pressure and restores efficient cooling for split AC units.",
    imageLabel: "AC+Service",
  },
  {
    key: "ac-window",
    tech: "tech1",
    title: "Window AC repair and gas refill",
    category: "AC",
    mode: "Home Visit",
    price: 3000,
    duration: "2-3 hours",
    area: "Dhanmondi and central Dhaka",
    description:
      "Diagnoses weak cooling, water leakage and compressor faults, then repairs the issue and tops up refrigerant safely.",
    imageLabel: "Window+AC",
  },
  {
    key: "refrigerator-compressor",
    tech: "tech1",
    title: "Refrigerator cooling fault diagnosis",
    category: "Refrigerator",
    mode: "Home Visit",
    price: 4800,
    duration: "2-3 hours",
    area: "Dhanmondi, Dhaka",
    description:
      "Tests compressors, thermostats and refrigerant lines to find why a refrigerator has stopped cooling properly.",
    imageLabel: "Refrigerator+Repair",
  },
  {
    key: "refrigerator-maintenance",
    tech: "tech2",
    title: "Refrigerator maintenance and cleaning",
    category: "Refrigerator",
    mode: "Home Visit",
    price: 1900,
    duration: "1-2 hours",
    area: "Mirpur, Dhaka",
    description:
      "Cleans condenser coils and seals, checks temperature balance and removes odours from household refrigerators.",
    imageLabel: "Fridge+Care",
  },
  {
    key: "tv-screen",
    tech: "tech1",
    title: "LED TV screen replacement",
    category: "TV",
    mode: "Home Visit",
    price: 8500,
    duration: "2-3 hours",
    area: "Dhanmondi, Dhaka",
    description:
      "Replaces damaged LED panels for 32 to 55 inch televisions and checks backlight, colour and image stability on site.",
    imageLabel: "TV+Screen",
  },
  {
    key: "tv-smart-setup",
    tech: "tech2",
    title: "Smart TV setup and software repair",
    category: "TV",
    mode: "Home Visit",
    price: 1500,
    duration: "60-90 minutes",
    area: "Mirpur and Uttara, Dhaka",
    description:
      "Fixes stuck smart TV interfaces, updates firmware, connects Wi-Fi and installs streaming apps with account setup.",
    imageLabel: "Smart+TV",
  },
  {
    key: "washing-drum",
    tech: "tech2",
    title: "Front-load washing machine drum repair",
    category: "Washing Machine",
    mode: "Home Visit",
    price: 3900,
    duration: "2-3 hours",
    area: "Mirpur, Dhaka",
    description:
      "Repairs drum bearing noise, spin faults and door-lock problems on front-load washing machines after full diagnosis.",
    imageLabel: "Washing+Machine",
  },
  {
    key: "washing-service",
    tech: "tech2",
    title: "Washing machine deep clean and service",
    category: "Washing Machine",
    mode: "Home Visit",
    price: 2000,
    duration: "1-2 hours",
    area: "Uttara, Dhaka",
    description:
      "Removes detergent build-up and mould from drums and filters, then tests wash, rinse and spin cycles end to end.",
    imageLabel: "Washer+Clean",
  },
  {
    key: "electrical-wiring",
    tech: "tech1",
    title: "Home electrical wiring inspection",
    category: "Electrical",
    mode: "Home Visit",
    price: 2400,
    duration: "2-3 hours",
    area: "Dhanmondi, Dhaka",
    description:
      "Checks sockets, switches and distribution boards for unsafe wiring and gives a written list of recommended fixes.",
    imageLabel: "Electrical+Safety",
  },
  {
    key: "electrical-fan",
    tech: "tech2",
    title: "Ceiling fan installation and repair",
    category: "Electrical",
    mode: "Home Visit",
    price: 1200,
    duration: "60-90 minutes",
    area: "Mirpur and Uttara, Dhaka",
    description:
      "Installs new ceiling fans or repairs wobbling and noisy ones, including regulator and wiring safety checks.",
    imageLabel: "Ceiling+Fan",
  },
  {
    key: "pending-phone",
    tech: "tech1",
    title: "Water-damaged smartphone recovery",
    category: "Smartphone",
    mode: "Shop Drop-off",
    price: 2800,
    duration: "2-4 hours",
    area: "Dhanmondi, Dhaka",
    description:
      "Cleans corrosion, checks liquid damage and attempts data and board recovery for phones exposed to water.",
    imageLabel: "Phone+Recovery",
    approvalStatus: "pending",
  },
  {
    key: "pending-ac",
    tech: "tech2",
    title: "Portable AC compressor inspection",
    category: "AC",
    mode: "Home Visit",
    price: 1700,
    duration: "1-2 hours",
    area: "Mirpur, Dhaka",
    description:
      "Inspects portable AC compressors, filters and exhaust setup to diagnose weak cooling before any repair is quoted.",
    imageLabel: "Portable+AC",
    approvalStatus: "pending",
  },
];

const bookingSeeds = [
  {
    key: "requested-phone",
    customer: "customer1",
    service: "smartphone-screen",
    status: "requested",
    paymentStatus: "unpaid",
    daysAgo: 1,
    preferredInDays: 2,
    phone: "+8801711000001",
    address: "Flat 4B, Green Road, Dhanmondi, Dhaka",
    problem: "The screen cracked after a drop and the touch response is unreliable in the lower half.",
  },
  {
    key: "accepted-laptop",
    customer: "customer1",
    service: "laptop-keyboard",
    status: "accepted",
    paymentStatus: "unpaid",
    daysAgo: 3,
    preferredInDays: 1,
    phone: "+8801711000001",
    address: "Flat 4B, Green Road, Dhanmondi, Dhaka",
    problem: "Several keys do not register and the cursor jumps while typing long documents.",
  },
  {
    key: "progress-ac",
    customer: "customer2",
    service: "ac-split",
    status: "in-progress",
    paymentStatus: "unpaid",
    daysAgo: 2,
    preferredInDays: 0,
    phone: "+8801711000002",
    address: "House 18, Road 7, Mirpur 10, Dhaka",
    problem: "The split AC runs but the room never cools and water drips from the indoor unit.",
  },
  {
    key: "completed-unpaid-fridge",
    customer: "customer2",
    service: "refrigerator-compressor",
    status: "completed",
    paymentStatus: "unpaid",
    finalAmountAdjustment: -300,
    daysAgo: 8,
    preferredInDays: -7,
    phone: "+8801711000002",
    address: "House 18, Road 7, Mirpur 10, Dhaka",
    problem: "The refrigerator light works but the cabinet stopped cooling overnight and food is spoiling.",
  },
  {
    key: "completed-paid-tv",
    customer: "customer1",
    service: "tv-screen",
    status: "completed",
    paymentStatus: "paid",
    finalAmountAdjustment: -200,
    daysAgo: 12,
    preferredInDays: -11,
    phone: "+8801711000001",
    address: "Flat 4B, Green Road, Dhanmondi, Dhaka",
    problem: "A vertical pink line appeared across the television and the picture flickers on bright scenes.",
    payment: {
      transactionId: "demo_seed_pi_tv_1",
      stripeSessionId: "demo_seed_cs_tv_1",
    },
  },
  {
    key: "rejected-washer",
    customer: "customer2",
    service: "washing-drum",
    status: "rejected",
    paymentStatus: "unpaid",
    daysAgo: 15,
    preferredInDays: -12,
    phone: "+8801711000002",
    address: "House 18, Road 7, Mirpur 10, Dhaka",
    problem: "The drum makes a loud grinding noise during spin and the machine stops before rinsing.",
  },
  {
    key: "cancelled-wiring",
    customer: "customer1",
    service: "electrical-wiring",
    status: "cancelled",
    paymentStatus: "unpaid",
    daysAgo: 20,
    preferredInDays: -18,
    phone: "+8801711000001",
    address: "Flat 4B, Green Road, Dhanmondi, Dhaka",
    problem: "Some sockets spark when appliances are unplugged and one switch feels warm to the touch.",
  },
  {
    key: "requested-battery",
    customer: "customer3",
    service: "smartphone-battery",
    status: "requested",
    paymentStatus: "unpaid",
    daysAgo: 1,
    preferredInDays: 3,
    phone: "+8801711000003",
    address: "Flat 9A, Airport Road, Uttara, Dhaka",
    problem: "The phone drops to zero percent at forty percent charge and shuts down during calls.",
  },
];

async function ensureIndexes() {
  const collections = [
    ["services", "seedKey"],
    ["bookings", "seedKey"],
    ["payments", "bookingId"],
  ];

  for (const [name, key] of collections) {
    await db.collection(name).createIndex(
      { [key]: 1 },
      {
        name: `uniq_${name}_${key}`,
        unique: true,
        partialFilterExpression: { [key]: { $exists: true } },
      },
    );
  }
}

async function ensureAccount(account) {
  const users = db.collection("user");
  const email = account.email.toLowerCase();
  const existing = await users.findOne({ email });

  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          name: account.name,
          role: account.role,
          phone: account.phone,
          area: account.area,
          bio: account.bio,
        },
      },
    );
    return { ...existing, id: existing._id };
  }

  const result = await auth.api.signUpEmail({
    body: {
      name: account.name,
      email,
      password: account.password,
      role: account.role,
      phone: account.phone,
      area: account.area,
      bio: account.bio,
    },
  });

  const userId = result?.user?.id;
  if (!userId) {
    throw new Error(`Signup did not return a user id for ${email}: ${JSON.stringify(result)}`);
  }

  const storedId = toStoredId(userId);
  const updated = await users.updateOne(
    { _id: storedId },
    { $set: { role: account.role, phone: account.phone, area: account.area, bio: account.bio } },
  );
  if (updated.matchedCount !== 1) {
    throw new Error(`Could not finish creating ${email}; user record ${userId} was not found.`);
  }

  return { ...result.user, _id: storedId, id: storedId };
}

async function ensureServices(usersByKey) {
  const services = db.collection("services");
  const byKey = new Map();

  serviceSeeds.forEach((seed, index) => {
    if (!SERVICE_CATEGORIES.includes(seed.category)) {
      throw new Error(`Invalid demo category: ${seed.category}`);
    }
    if (!SERVICE_MODES.includes(seed.mode)) {
      throw new Error(`Invalid demo service mode: ${seed.mode}`);
    }
  });

  for (const [index, seed] of serviceSeeds.entries()) {
    const technician = usersByKey.get(seed.tech);
    const seedKey = `demo-service-${seed.key}`;
    const document = {
      title: seed.title,
      category: seed.category,
      description: seed.description,
      image: image(seed.imageLabel),
      basePrice: seed.price,
      estimatedDuration: seed.duration,
      serviceMode: seed.mode,
      serviceArea: seed.area,
      technicianId: technician._id,
      technicianName: technician.name,
      technicianEmail: technician.email,
      approvalStatus: seed.approvalStatus ?? "approved",
      isAvailable: true,
      updatedAt: now,
    };

    await services.updateOne(
      { seedKey },
      { $set: { ...document, seedKey }, $setOnInsert: { createdAt: daysAgo(30 - index) } },
      { upsert: true },
    );

    byKey.set(seed.key, await services.findOne({ seedKey }));
  }

  return byKey;
}

async function ensureBookings(usersByKey, servicesByKey) {
  const bookings = db.collection("bookings");
  const payments = db.collection("payments");
  let paymentCount = 0;

  for (const seed of bookingSeeds) {
    const customer = usersByKey.get(seed.customer);
    const service = servicesByKey.get(seed.service);

    if (!customer || !service) {
      throw new Error(`Demo booking ${seed.key} is missing its customer or service.`);
    }

    const finalAmount =
      seed.status === "completed"
        ? Math.round((service.basePrice + (seed.finalAmountAdjustment ?? 0) + Number.EPSILON) * 100) / 100
        : null;

    const document = {
      seedKey: `demo-booking-${seed.key}`,
      customerId: customer._id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: seed.phone,
      customerAddress: seed.address,
      serviceId: service._id,
      serviceTitle: service.title,
      serviceCategory: service.category,
      serviceImage: service.image,
      serviceArea: service.serviceArea,
      serviceMode: service.serviceMode,
      estimatedDuration: service.estimatedDuration,
      technicianId: service.technicianId,
      technicianName: service.technicianName,
      technicianEmail: service.technicianEmail,
      amount: service.basePrice,
      finalAmount,
      preferredDate: dateFromToday(seed.preferredInDays),
      problemDescription: seed.problem,
      status: seed.status,
      paymentStatus: seed.paymentStatus,
      updatedAt: now,
    };

    await bookings.updateOne(
      { seedKey: document.seedKey },
      {
        $set: document,
        $setOnInsert: { createdAt: daysAgo(seed.daysAgo) },
      },
      { upsert: true },
    );

    const booking = await bookings.findOne({ seedKey: document.seedKey });

    if (seed.payment) {
      const result = await payments.updateOne(
        { bookingId: booking._id, status: "paid" },
        {
          $setOnInsert: {
            bookingId: booking._id,
            customerId: customer._id,
            customerName: customer.name,
            customerEmail: customer.email,
            technicianName: booking.technicianName,
            serviceTitle: booking.serviceTitle,
            amount: finalAmount,
            currency: "bdt",
            transactionId: seed.payment.transactionId,
            stripeSessionId: seed.payment.stripeSessionId,
            status: "paid",
            paymentStatus: "paid",
            createdAt: daysAgo(seed.daysAgo - 1),
            updatedAt: now,
          },
        },
        { upsert: true },
      );
      if (result.upsertedId) paymentCount += 1;
    }
  }

  return { bookingCount: bookingSeeds.length, paymentCount };
}

async function revalidateServices() {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    console.log("[seed] REVALIDATE_SECRET is not set; public cache may take a few minutes to refresh.");
    return;
  }

  const appUrl = (process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

  try {
    const response = await fetch(`${appUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ tag: "services" }),
      signal: AbortSignal.timeout(3000),
    });
    console.log(
      response.ok
        ? "[seed] Expired the Next.js services cache."
        : `[seed] Cache revalidation returned ${response.status}; restart the dev server if data looks stale.`,
    );
  } catch (error) {
    console.log(`[seed] Could not reach Next.js for revalidation: ${error.message}`);
  }
}

async function main() {
  await ensureIndexes();

  const usersByKey = new Map();
  for (const account of accounts) {
    usersByKey.set(account.key, await ensureAccount(account));
  }

  const servicesByKey = await ensureServices(usersByKey);
  const { bookingCount, paymentCount } = await ensureBookings(usersByKey, servicesByKey);
  await revalidateServices();

  const approvedCount = serviceSeeds.filter((service) => (service.approvalStatus ?? "approved") === "approved").length;
  const pendingCount = serviceSeeds.length - approvedCount;
  const statuses = [...new Set(bookingSeeds.map((booking) => booking.status))].join(", ");

  console.log("[seed] Demo data ready.");
  console.log(`[seed] Users: ${accounts.length} (2 technicians, 3 customers).`);
  console.log(`[seed] Services: ${approvedCount} approved, ${pendingCount} pending review.`);
  console.log(`[seed] Bookings: ${bookingCount} across ${statuses}.`);
  console.log(`[seed] Paid payments: ${paymentCount} (one completed job remains unpaid for Stripe QA).`);
  console.log("[seed] Examiner logins:");
  for (const account of accounts) {
    console.log(`[seed]   ${account.role.padEnd(10)} ${account.email} / ${account.password}`);
  }
  console.log("[seed]   admin      admin@fixmate.app / Admin@12345 (from npm run seed:admin)");
}

try {
  await main();
} catch (error) {
  console.error("[seed] Failed:", error);
  process.exitCode = 1;
} finally {
  // Better Auth creates Mongo indexes in the background on first use.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await db.client.close().catch(() => {});
}
