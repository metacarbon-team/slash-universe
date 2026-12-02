import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

// The root opens the App design space.
export default async function Home() {
  await requireUser();
  redirect("/app-design");
}
