import { SITE_URL } from "@/lib/constants";

/**
 * Tells the owner in Telegram that a request is waiting in the admin. Off until both
 * TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set.
 *
 * The message carries no name, phone or text of the customer, only the link: the contacts stay in
 * the database. It never throws: by now the request is saved and the customer has the answer.
 */
export async function notifyNewLead(): Promise<"off" | "sent" | "failed"> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return "off";

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `Новая заявка на сайте\n${SITE_URL}/admin/inquiries?status=new`,
      }),
      signal: AbortSignal.timeout(5_000),
    });
    if (response.ok) return "sent";
    console.error(`Lead notification failed: Telegram answered ${response.status}`);
  } catch (err) {
    // Only the error's name: its message can hold the address, and the address holds the token
    console.error(`Lead notification failed: ${err instanceof Error ? err.name : "unknown error"}`);
  }
  return "failed";
}
