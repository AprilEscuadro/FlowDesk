import { redirect } from "next/navigation";
import { getPrefs } from "@/lib/prefs";

export default async function RootPage() {
  const prefs = await getPrefs();
  // Not signed in: /home sends the visitor on to /login.
  redirect(prefs?.landingPage ?? "/home");
}