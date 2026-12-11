import { notFound } from "next/navigation";

// Unknown deep paths render the localized 404 inside the [lang] layout.
export default function CatchAll() {
  notFound();
}
