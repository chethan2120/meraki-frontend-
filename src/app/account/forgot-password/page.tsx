import type { Metadata } from "next";
import { ForgotPasswordView } from "@/components/account/ForgotPasswordView";

export const metadata: Metadata = {
  title: { absolute: "Forgot Password" },
  description: "Reset your Meraki Blends account password securely.",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
