/**
 * Tells form spam from customers' requests.
 *
 * The spam of December 2026 came through a real browser on the home page: a name, a Russian
 * mobile number and "I may not answer, write to me on WhatsApp", with no word about a part. So a
 * request is spam when it fills the hidden field, arrives sooner than a person can type, or says
 * nothing except "write to me in a messenger" and leaves a number from outside Kazakhstan.
 *
 * A mistake must not lose a customer: spam is saved with the status `spam` (server/leads.ts), and
 * anything in doubt counts as a real request.
 */

/** The form's hidden field. People never see it; a bot that fills every input does. */
export const TRAP_FIELD = "homepage";
/** Milliseconds from the form appearing to its submit. */
export const ELAPSED_FIELD = "elapsed";

const MIN_FILL_MS = 3_000;
/** Longer texts say something of their own; this also bounds the work of the patterns below. */
const MAX_MESSENGER_TEXT = 300;

export type SpamReason = "trap" | "too_fast" | "only_messenger";

export type SpamSignals = {
  trap?: string;
  elapsedMs?: number;
};

const MESSENGER =
  /^(whats?app?|wh?atsap+|в[ао]тс?[ао]п+|вацап+|в[ао]тс?ап+|telegram|телеграм+|телега|телегу|viber|вайбер|max|макс|мессенджер)/u;

/** Words of "I may not pick up, write to me": nothing in them says what the person needs. */
const FILLER_WORDS = new Set(
  (
    "а бы в вам вас во вы да день дня добрый доброе доброго если есть и или к как когда ли лучше меня мне могу " +
    "может можно мой моем моём мою на не нет но номер номеру ну о он по просто с сам сама сразу со сообщением сообщение " +
    "спасибо так также тел телефон телефону то тогда только тоже у утро вечер что чтобы это этот этому этом я трубку " +
    "привет салем раз сейчас сегодня всегда всё все обязательно удобно удобнее"
  ).split(" ")
);
const FILLER_STEMS =
  /^(здравствуй|пожалуйст|ответ|отвеч|отпи[сш]|пиш|писат|напи[сш]|звон|позвон|перезвон|созвон|дозвон|дозван|звонк|получ|возьм|беру|недоступ|занят|свяж|связ|буду|смогу|смож)/u;

/** +7 7xx and +7 6xx are Kazakhstan; +7 9xx, 8xx, 4xx and 3xx are Russia. */
function isKazakhstanPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  const national = digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits;
  return national.length === 10 && /^[67]/.test(national);
}

function saysOnlyWriteToMessenger(message: string): boolean {
  if (message.length > MAX_MESSENGER_TEXT) return false;
  const text = message.toLowerCase().replace(/\+?\d[\d\s()-]{8,}\d/g, " ");
  // A year, a size or a part number is about the order
  if (/\d/.test(text)) return false;

  const words = text.match(/\p{L}+/gu) ?? [];
  const others = words.filter((word) => !MESSENGER.test(word));
  if (others.length === words.length) return false;
  return others.every((word) => FILLER_WORDS.has(word) || FILLER_STEMS.test(word));
}

/** Why the request is spam, or `null` for a request to answer. */
export function spamReason({
  phone,
  message,
  trap,
  elapsedMs,
}: { phone: string; message?: string | null } & SpamSignals): SpamReason | null {
  if (trap?.trim()) return "trap";
  if (elapsedMs !== undefined && elapsedMs < MIN_FILL_MS) return "too_fast";
  if (message && !isKazakhstanPhone(phone) && saysOnlyWriteToMessenger(message)) return "only_messenger";
  return null;
}

/** Reads the signals the form sends next to its visible fields. */
export function readSpamSignals(formData: FormData): SpamSignals {
  const elapsed = formData.get(ELAPSED_FIELD);
  return {
    trap: String(formData.get(TRAP_FIELD) ?? ""),
    elapsedMs: elapsed ? Number(elapsed) : undefined,
  };
}
