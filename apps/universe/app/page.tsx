import { redirect } from "next/navigation";

// Until the shell lands, the root opens the Internal app foundations for review.
export default function Home() {
  redirect("/design-systems/internal-app/foundations");
}
