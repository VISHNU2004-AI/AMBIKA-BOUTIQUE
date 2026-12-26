import React from "react";
import { getSettingsMapCached } from "@/lib/catalog-cache";
import ContactClient from "@/components/contact/ContactClient";

export const revalidate = 60;

export const metadata = {
  title: "Contact & Atelier Appointments | ENDI CLOTHING",
  description:
    "Connect with ENDI CLOTHING client concierge for fittings, bespoke inquiries, and order assistance.",
};

export default async function ContactPage() {
  let settings: Record<string, string> = {};
  try {
    settings = await getSettingsMapCached();
  } catch {
    settings = {};
  }

  return (
    <ContactClient
      contactEmail={settings.contactEmail || "concierge@endi.fashion"}
      contactPhone={settings.contactPhone || "+91 98200 12345"}
      boutiqueAddress={
        settings.boutiqueAddress ||
        "ENDI CLOTHING Atelier & Showroom, 14 Kala Ghoda, Fort, Mumbai 400001"
      }
    />
  );
}
