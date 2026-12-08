/**
 * Framework-agnostic registration handler. The Vite dev/preview servers mount
 * it via registrationPlugin.ts; on Vercel, api/register.js (bundled from
 * vercelFunction.ts) wraps the same function. Validation comes from the shared schema.
 *
 * Storage, picked from the environment:
 *  - Upstash Redis (KV_REST_API_URL/TOKEN or UPSTASH_REDIS_REST_URL/TOKEN) — durable, use in production.
 *  - On Vercel without Redis: no store. Registrations are refused with 503 rather than
 *    accepted into /tmp, where Vercel would silently wipe real people's details.
 *  - Locally: data/registrations.json.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import {
  hasErrors,
  normalizeRegistration,
  validateRegistration,
  type RegistrationRecord,
} from "../src/shared/registration/schema";
import { event } from "../src/shared/content/event";

interface Store {
  /** Saves the record unless its email is already registered. */
  add(record: RegistrationRecord): Promise<"saved" | "duplicate">;
}

function fileStore(file: string): Store {
  let queue: Promise<unknown> = Promise.resolve();
  const readAll = async (): Promise<RegistrationRecord[]> => {
    try {
      return JSON.parse(await fs.readFile(file, "utf8"));
    } catch {
      return [];
    }
  };
  return {
    add(record) {
      // Serialize writes so concurrent submissions can't clobber the file.
      const job = queue.then(async () => {
        const all = await readAll();
        if (all.some((r) => r.email === record.email)) return "duplicate" as const;
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify([...all, record], null, 2));
        return "saved" as const;
      });
      queue = job.catch(() => undefined);
      return job;
    },
  };
}

function redisStore(url: string, token: string): Store {
  const command = async (...args: string[]) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
    });
    if (!res.ok) throw new Error(`Redis responded ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async add(record) {
      // SET … NX is atomic: one key per email doubles as the duplicate check.
      const ok = await command("SET", `registration:${record.email}`, JSON.stringify(record), "NX");
      if (ok !== "OK") return "duplicate";
      await command("RPUSH", "registrations", JSON.stringify(record));
      return "saved";
    },
  };
}

let store: Store | null | undefined;
/** null = no durable store available (on Vercel without Redis). */
function getStore(): Store | null {
  if (store !== undefined) return store;
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) store = redisStore(url, token);
  else if (process.env.VERCEL) {
    console.warn("[registration] No Redis configured: refusing registrations so none are lost.");
    store = null;
  } else store = fileStore(path.resolve(process.cwd(), "data", "registrations.json"));
  return store;
}

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handleRegistration(rawBody: unknown): Promise<HandlerResult> {
  if (!rawBody || typeof rawBody !== "object") {
    return { status: 400, body: { message: "Send the registration as a JSON object." } };
  }
  const input = normalizeRegistration(rawBody as Record<string, unknown>);
  const errors = validateRegistration(input);
  if (hasErrors(errors)) {
    return { status: 422, body: { message: "Some fields need attention.", errors } };
  }

  const target = getStore();
  if (!target) {
    return { status: 503, body: { message: "Online registration opens shortly. Please check back soon." } };
  }

  const record: RegistrationRecord = {
    ...input,
    id: `YGM-${randomBytes(3).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
  };
  if ((await target.add(record)) === "duplicate") {
    return {
      status: 409,
      body: {
        message: `This email is already registered for ${event.name}.`,
        errors: { email: "Already registered." },
      },
    };
  }
  return { status: 201, body: { id: record.id, createdAt: record.createdAt } };
}
