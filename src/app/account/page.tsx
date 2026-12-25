import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your Meraki Blends profile, wishlist, and orders.",
  robots: { index: false },
};

export default function AccountPage() {
  return <AccountView />;
}
