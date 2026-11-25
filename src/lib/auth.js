import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";

const APP_URL =
  process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const ROLE_VALUES = ["customer", "technician", "admin"];
const SELF_SIGNUP_ROLES = ["customer", "technician"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * One MongoClient per process. Reusing it across HMR reloads avoids leaking
 * connection pools during development.
 */
const globalForMongo = globalThis;

const createMongoConnection = () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from client/.env.local");
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  return {
    client,
    db: client.db(process.env.DATABASE_NAME || "fixmate"),
  };
};

const mongo = globalForMongo.__fixmateMongo ?? createMongoConnection();

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__fixmateMongo = mongo;
}

export const auth = betterAuth({
  appName: "FixMate",
  baseURL: APP_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [APP_URL],
  database: mongodbAdapter(mongo.db, { client: mongo.client }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  user: {
    additionalFields: {
      role: {
        type: ROLE_VALUES,
        required: false,
        defaultValue: "customer",
        input: true,
      },
      phone: { type: "string", required: false, input: true },
      area: { type: "string", required: false, input: true },
      bio: { type: "string", required: false, input: true },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            // Signup can only ever produce a customer or technician account.
            role: SELF_SIGNUP_ROLES.includes(user.role) ? user.role : "customer",
            phone: user.phone ?? "",
            area: user.area ?? "",
            bio: user.bio ?? "",
          },
        }),
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const body = ctx.body ?? {};
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const password = typeof body.password === "string" ? body.password : "";
      const role = body.role ?? "customer";

      if (name.length < 2) {
        throw new APIError("BAD_REQUEST", { message: "Enter your full name." });
      }

      if (!EMAIL_PATTERN.test(email)) {
        throw new APIError("BAD_REQUEST", { message: "Enter a valid email address." });
      }

      if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include an uppercase and a lowercase letter.",
        });
      }

      // Public signup must never be able to create an admin.
      if (!SELF_SIGNUP_ROLES.includes(role)) {
        throw new APIError("BAD_REQUEST", { message: "Invalid account type." });
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        issuer: APP_URL,
        audience: APP_URL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }),
      },
    }),
    // Must stay last: writes auth cookies from server actions/route handlers.
    nextCookies(),
  ],
});

export const db = mongo.db;
