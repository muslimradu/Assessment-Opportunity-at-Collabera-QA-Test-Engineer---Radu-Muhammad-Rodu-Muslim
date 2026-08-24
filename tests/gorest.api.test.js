import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = "https://gorest.co.in/public/v2";

loadDotEnv(join(ROOT, ".env"));

const TOKEN = process.env.GOREST_TOKEN?.trim();

function loadDotEnv(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const separator = line.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

async function request(method, path, { token, body } = {}) {
  const headers = { Accept: "application/json" };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload;
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: payload
  });

  const text = await response.text();
  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
  }

  return { response, json };
}

function requireToken() {
  assert.ok(
    TOKEN,
    "GOREST_TOKEN is missing. Sign in at https://gorest.co.in, create a token at https://gorest.co.in/my-account/access-tokens, then set it in .env or as an environment variable."
  );
}

describe("GoRest Users API", () => {
  test("Scenario 1: create a user and verify the returned id is numerical", async () => {
    requireToken();

    const payload = {
      name: "Radu QA Employee",
      gender: "male",
      email: `radu.qa.${Date.now()}@mail.test`,
      status: "active"
    };

    const { response, json } = await request("POST", "/users", {
      token: TOKEN,
      body: payload
    });

    assert.equal(
      response.status,
      201,
      `Expected HTTP 201 when creating a user, got ${response.status}: ${JSON.stringify(json)}`
    );
    assert.ok(json && typeof json === "object", "Response body should be a JSON object");
    assert.ok(json.id !== undefined && json.id !== null, "Response must include an id");
    assert.match(
      String(json.id),
      /^\d+$/,
      `id should be numerical, received: ${json.id}`
    );
    assert.equal(json.name, payload.name);
    assert.equal(json.email, payload.email);
    assert.equal(json.gender, payload.gender);
    assert.equal(json.status, payload.status);
  });

  test("Scenario 2: first user status is only active or inactive", async () => {
    const { response, json } = await request("GET", "/users");

    assert.equal(response.status, 200, `Expected HTTP 200, got ${response.status}`);
    assert.ok(Array.isArray(json), "Users response should be an array");
    assert.ok(json.length > 0, "Users list should not be empty");

    const { status } = json[0];
    assert.ok(
      status === "active" || status === "inactive",
      `First entry status must be only "active" or "inactive", received: ${status}`
    );
  });
});
