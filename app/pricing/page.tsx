// Redirect old /pricing URL to the canonical /replydost/pricing
import { redirect } from "next/navigation";

export default function PricingRedirect() {
  redirect("/replydost/pricing");
}
