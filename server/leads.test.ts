import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "@/lib/prisma";
import { createLead } from "./leads";

// Writes rows, so it runs only against a database on this machine (CI: the job's own PostgreSQL).
const host = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).hostname : "localhost";
if (!["localhost", "127.0.0.1", "[::1]"].includes(host)) {
  throw new Error("server/leads.test.ts needs a local DATABASE_URL");
}

const NAME = "Test lead (server/leads.test.ts)";
const cleanUp = () => prisma.inquiry.deleteMany({ where: { name: NAME } });

before(cleanUp);
after(async () => {
  await cleanUp();
  await prisma.$disconnect();
});

const human = { trap: "", elapsedMs: 20_000 };

test("a normal request is saved as new", async () => {
  const lead = await createLead({ type: "quick", name: NAME, phone: "+77010000001", message: "Нужны аморы" }, human);
  assert.equal(lead.isSpam, false);
  const row = await prisma.inquiry.findUniqueOrThrow({ where: { id: lead.id } });
  assert.equal(row.status, "new");
  assert.equal(row.message, "Нужны аморы");
  assert.equal(row.phone, "+77010000001");
});

test("spam is kept, but apart from new requests", async () => {
  const message = "Могу не ответить, если что, пишите в WhatsApp +79990000001";
  const lead = await createLead({ type: "quick", name: NAME, phone: "+79990000001", message }, human);
  assert.equal(lead.isSpam, true);
  const row = await prisma.inquiry.findUniqueOrThrow({ where: { id: lead.id } });
  assert.equal(row.status, "spam");
  assert.equal(row.message, message);
});

test("a filled hidden field and an instant submit are spam", async () => {
  const data = { type: "quick", name: NAME, phone: "+77010000001", message: "Нужны аморы" };
  assert.equal((await createLead(data, { trap: "x", elapsedMs: 20_000 })).isSpam, true);
  assert.equal((await createLead(data, { trap: "", elapsedMs: 500 })).isSpam, true);
});
