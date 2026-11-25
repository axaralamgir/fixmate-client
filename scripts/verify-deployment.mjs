/**
 * Reusable deployment smoke test. It only reads public endpoints and role
 * dashboards; it never mutates application data.
 *
 * Local:
 *   node --env-file=.env.local scripts/verify-deployment.mjs
 *
 * Deployed stack:
 *   PHASE12_APP_URL=https://<frontend> PHASE12_API_URL=https://<api>/api \
 *     node scripts/verify-deployment.mjs
 */
import assert from "node:assert/strict";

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

const ACCOUNTS = [
  {
    role: "admin",
    email: process.env.SMOKE_ADMIN_EMAIL || "admin@fixmate.app",
    password: process.env.SMOKE_ADMIN_PASSWORD || "Admin@12345",
    dashboard: "/dashboard/admin",
    forbiddenDashboard: "/dashboard/customer",
  },
  {
    role: "customer",
    email: process.env.SMOKE_CUSTOMER_EMAIL || "demo.customer@fixmate.app",
    password: process.env.SMOKE_CUSTOMER_PASSWORD || "Customer@123",
    dashboard: "/dashboard/customer",
    forbiddenDashboard: "/dashboard/admin",
  },
  {
    role: "technician",
    email: process.env.SMOKE_TECHNICIAN_EMAIL || "demo.tech1@fixmate.app",
    password: process.env.SMOKE_TECHNICIAN_PASSWORD || "Technician@123",
    dashboard: "/dashboard/technician",
    forbiddenDashboard: "/dashboard/customer",
  },
];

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

  const signInResponse = await fetch(`${APP_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: APP_URL },
    body: JSON.stringify({ email: account.email, password: account.password }),
  });
  collect(signInResponse);
  expectStatus(
    signInResponse.status,
    200,
    `sign in ${account.role}`,
    await readBody(signInResponse.clone()),
  );

  const tokenResponse = await fetch(`${APP_URL}/api/auth/token`, {
    headers: { origin: APP_URL, cookie: cookieHeader(cookies) },
  });
  collect(tokenResponse);
  const tokenBody = await readBody(tokenResponse);
  expectStatus(tokenResponse.status, 200, `token ${account.role}`, tokenBody);
  assert.equal(typeof tokenBody?.token, "string", `token ${account.role}: missing token`);

  return { token: tokenBody.token, cookie: cookieHeader(cookies) };
};

console.log(`Deployment smoke test\n  app: ${APP_URL}\n  api: ${API_URL}`);

let firstServiceId = null;

await check("API health reports a connected database", async () => {
  const response = await fetch(`${API_URL}/health`);
  const body = await readBody(response.clone());
  expectStatus(response.status, 200, "health", body);
  assert.equal(body?.success, true);
  assert.equal(body?.status, "ok");
  assert.equal(body?.database?.status, "connected");
});

await check("Better Auth publishes JWKS", async () => {
  const response = await fetch(`${APP_URL}/api/auth/jwks`);
  const body = await readBody(response.clone());
  expectStatus(response.status, 200, "jwks", body);
  assert.ok(Array.isArray(body?.keys) && body.keys.length > 0, "JWKS is empty");
});

await check("Express allows the production frontend origin", async () => {
  const response = await fetch(`${API_URL}/health`, {
    method: "OPTIONS",
    headers: {
      origin: APP_URL,
      "access-control-request-method": "GET",
    },
  });
  expectStatus(response.status, 204, "CORS preflight", await readBody(response));
  assert.equal(response.headers.get("access-control-allow-origin"), APP_URL);
});

await check("public pages and one service detail load directly", async () => {
  for (const path of ["/", "/about", "/services"]) {
    const response = await fetch(`${APP_URL}${path}`);
    expectStatus(response.status, 200, `GET ${path}`, (await readBody(response.clone()))?.slice?.(0, 200));
  }

  const listResponse = await fetch(`${API_URL}/services?limit=1`);
  const listBody = await readBody(listResponse.clone());
  expectStatus(listResponse.status, 200, "service list", listBody);
  firstServiceId = listBody?.data?.[0]?.id;
  assert.ok(firstServiceId, "no approved service available for detail check");

  const detailResponse = await fetch(`${APP_URL}/services/${firstServiceId}`);
  expectStatus(
    detailResponse.status,
    200,
    "service detail",
    (await readBody(detailResponse.clone()))?.slice?.(0, 200),
  );
});

await check("unknown URL renders the custom 404", async () => {
  const response = await fetch(`${APP_URL}/does-not-exist-phase12`);
  const body = await readBody(response.clone());
  expectStatus(response.status, 404, "custom 404", String(body).slice(0, 200));
  assert.match(String(body), /Page not found/);
});

for (const account of ACCOUNTS) {
  await check(`${account.role} session persists and role guard redirects`, async () => {
    const { token, cookie } = await signIn(account);

    const meResponse = await fetch(`${API_URL}/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
    });
    const meBody = await readBody(meResponse.clone());
    expectStatus(meResponse.status, 200, `${account.role} auth/me`, meBody);
    assert.equal(meBody?.user?.role, account.role);

    const ownResponse = await fetch(`${APP_URL}${account.dashboard}`, {
      headers: { cookie },
    });
    expectStatus(
      ownResponse.status,
      200,
      `GET ${account.dashboard}`,
      (await readBody(ownResponse.clone()))?.slice?.(0, 200),
    );

    const forbiddenResponse = await fetch(`${APP_URL}${account.forbiddenDashboard}`, {
      headers: { cookie },
      redirect: "manual",
    });
    const forbiddenBody = await readBody(forbiddenResponse.clone());
    const statusRedirect = [302, 307, 308].includes(forbiddenResponse.status);
    const streamedRedirect =
      forbiddenResponse.status === 200 &&
      typeof forbiddenBody === "string" &&
      forbiddenBody.includes("NEXT_REDIRECT") &&
      forbiddenBody.includes(account.dashboard);

    assert.ok(
      statusRedirect || streamedRedirect,
      `expected a redirect from ${account.forbiddenDashboard}, got ${forbiddenResponse.status}`,
    );
    if (statusRedirect) {
      assert.ok(
        forbiddenResponse.headers.get("location")?.includes(account.dashboard),
        `redirect did not point to ${account.dashboard}: ${forbiddenResponse.headers.get("location")}`,
      );
    }
  });
}

console.log(`\nDeployment smoke test: ${failures === 0 ? "ALL PASSED" : `${failures} FAILED`}`);
process.exitCode = failures === 0 ? 0 : 1;
