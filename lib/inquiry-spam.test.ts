import assert from "node:assert/strict";
import { test } from "node:test";
import { spamReason } from "./inquiry-spam";

// Invented people and numbers. The texts have the shape of the spam the form got in December 2026.
const SPAM_TEXTS = [
  "Могу не ответить, если что пишите в ватсапп +79990000001",
  "Могу не ответить, если что, пишите в WhatsApp +79990000001",
  "Здравствуйте, если не отвечаю на звонок напишите в макс или ватсап +79990000001",
  "Если не получится дозвониться, напишите мне в макс или ватсап +7 (999) 000-00-01",
  "Добрый день! Лучше сразу напишите в Телеграм, 8 999 000 00 01",
];

for (const message of SPAM_TEXTS) {
  test(`spam: ${message}`, () => {
    assert.equal(spamReason({ phone: "+7 (999) 000-00-01", message }), "only_messenger");
  });
}

const REAL_REQUESTS: [string, { phone: string; message?: string }][] = [
  ["short message", { phone: "+77010000001", message: "Нужны аморы" }],
  ["no message at all", { phone: "+77010000001", message: "" }],
  ["message field missing", { phone: "+77010000001" }],
  ["Russian number, no message", { phone: "+79990000001", message: "" }],
  [
    "Russian number, names the part",
    { phone: "+79990000001", message: "Здравствуйте, сколько стоит комплект амортизаторов для Додж Рам 2021 года" },
  ],
  [
    "Russian number, names the part and asks for WhatsApp",
    { phone: "+79990000001", message: "Нужен фаркоп, если не отвечу, пишите в WhatsApp +79990000001" },
  ],
  ["Russian number, only a year besides", { phone: "+79990000001", message: "2021, пишите в WhatsApp" }],
  [
    "Kazakhstan number, asks to write in WhatsApp",
    { phone: "8 (701) 000-00-01", message: "Могу не ответить, пишите в WhatsApp +77010000001" },
  ],
  ["Kazakh", { phone: "+77010000001", message: "Сәлеметсіз бе, Тундраға амортизатор керек, WhatsApp-қа жазыңыз" }],
  ["English", { phone: "+15550000001", message: "Need a front bumper for a Tacoma, WhatsApp me please" }],
];

for (const [name, lead] of REAL_REQUESTS) {
  test(`real request: ${name}`, () => {
    assert.equal(spamReason({ ...lead, trap: "", elapsedMs: 20_000 }), null);
  });
}

test("a filled hidden field is spam, spaces are not", () => {
  const lead = { phone: "+77010000001", message: "Нужны аморы" };
  assert.equal(spamReason({ ...lead, trap: "https://example.com" }), "trap");
  assert.equal(spamReason({ ...lead, trap: "  " }), null);
});

test("a form sent within three seconds is spam, an unknown time is not", () => {
  const lead = { phone: "+77010000001", message: "Нужны аморы" };
  assert.equal(spamReason({ ...lead, elapsedMs: 900 }), "too_fast");
  assert.equal(spamReason({ ...lead, elapsedMs: 3_000 }), null);
  assert.equal(spamReason({ ...lead, elapsedMs: Number.NaN }), null);
  assert.equal(spamReason(lead), null);
});

test("a very long message is judged quickly and is not spam by its text", () => {
  const started = performance.now();
  assert.equal(spamReason({ phone: "+79990000001", message: "WhatsApp " + "1 ".repeat(400_000) }), null);
  assert.ok(performance.now() - started < 200);
});
