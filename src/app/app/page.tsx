import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { logoutAction } from "@/app/actions/auth";
import { getCurrentPrincipal } from "@/lib/auth/current-user";

export default function AppEntryPage() {
  return <Suspense fallback={<main><p>Loading your workspace…</p></main>}><AuthenticatedEntry /></Suspense>;
}

async function AuthenticatedEntry() {
  await connection();
  const principal = await getCurrentPrincipal();
  if (!principal) redirect("/login");

  return <main className="site-container" style={{ paddingBlock: "4rem" }}>
    <h1>Welcome to SprintPro, {principal.user.fullName}.</h1>
    <p>Your email is confirmed and your session is active.</p>
    <form action={logoutAction}><button className="button button-primary" type="submit">Sign out</button></form>
  </main>;
}
