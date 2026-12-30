import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { notifyNewLead } from "./lead-notification";

const TOKEN = "test-token";
let logged: string[] = [];

beforeEach(() => {
  logged = [];
  mock.method(console, "error", (...args: unknown[]) => void logged.push(args.map(String).join(" ")));
  process.env.TELEGRAM_BOT_TOKEN = TOKEN;
  process.env.TELEGRAM_CHAT_ID = "42";
});

afterEach(() => {
  mock.restoreAll();
  delete process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.TELEGRAM_CHAT_ID;
});

test("sends nothing until the destination is set", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response("{}"));
  delete process.env.TELEGRAM_CHAT_ID;
  assert.equal(await notifyNewLead(), "off");
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("sends a link to the admin to the chosen chat", async () => {
  const fetchMock = mock.method(globalThis, "fetch", async () => new Response("{}"));
  assert.equal(await notifyNewLead(), "sent");
  const [url, init] = fetchMock.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.equal(url, `https://api.telegram.org/bot${TOKEN}/sendMessage`);
  const body = JSON.parse(String(init.body));
  assert.equal(body.chat_id, "42");
  assert.match(body.text, /\/admin\/inquiries\?status=new$/);
});

test("a refusal or a network error is logged without the token and does not throw", async () => {
  mock.method(globalThis, "fetch", async () => new Response("{}", { status: 401 }));
  assert.equal(await notifyNewLead(), "failed");
  mock.method(globalThis, "fetch", async () => {
    throw new TypeError(`cannot reach https://api.telegram.org/bot${TOKEN}/sendMessage`);
  });
  assert.equal(await notifyNewLead(), "failed");
  assert.equal(logged.length, 2);
  assert.ok(logged.every((line) => !line.includes(TOKEN)));
});
