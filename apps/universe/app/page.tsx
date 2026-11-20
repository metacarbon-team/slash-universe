import { redirect } from "next/navigation";

// Until the other spaces land, the root opens the design system space.
export default function Home() {
  redirect("/design-systems/internal-app");
}
