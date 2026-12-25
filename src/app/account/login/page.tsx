import type { Metadata } from "next";
import { AuthView } from "@/components/account/AuthView";

export const metadata: Metadata = {
  title: { absolute: "Account Sign In & Registration" },
  description: "Sign in or create your Meraki Blends account to manage profile, delivery address, and orders.",
};

export default function LoginPage() {
  return <AuthView />;
}
