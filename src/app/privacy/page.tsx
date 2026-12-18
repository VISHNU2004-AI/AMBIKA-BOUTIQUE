import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | ENDI CLOTHING Luxury Fashion",
  description: "Client data confidentiality, encryption standards, and privacy manifesto.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-[#F5F3EE] min-h-screen py-12 px-4 sm:px-8 max-w-[1000px] mx-auto text-xs leading-relaxed">
      <div className="mb-10 pb-6 border-b border-[#D6D2CA]">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-1">
          LEGAL & COMPLIANCE
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#111111]">
          Client Privacy Charter
        </h1>
        <p className="text-[#666666] mt-1">
          Effective: January 2026 • House of ENDI CLOTHING
        </p>
      </div>

      <div className="space-y-6 text-[#555555]">
        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            1. Commitment to Discretion
          </h2>
          <p>
            House of ENDI CLOTHING ("we", "our", "us") holds client discretion in the highest regard. We collect only information strictly necessary to process your haute couture orders, tailor custom garments, and coordinate insured express delivery to your residence.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            2. Data We Collect
          </h2>
          <p>
            When reserving silhouettes through our interactive showroom or checking out, we collect your name, phone number, delivery address, and email. We do not store raw credit card numbers or banking passwords on our servers; all electronic transactions are processed through encrypted, PCI-DSS certified payment gateways.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            3. Sharing of Information
          </h2>
          <p>
            Your confidential information is never sold, leased, or disclosed to third-party marketing entities. Delivery addresses and phone numbers are shared solely with authorized logistics partners (e.g. BlueDart Express) for the sole purpose of fulfillment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-sm text-[#111111] uppercase tracking-wider">
            4. Client Inquiries
          </h2>
          <p>
            For inquiries regarding your stored profile data or to request complete deletion of your records, contact our Data Privacy Officer at <code className="text-[#111111]">privacy@endi.fashion</code>.
          </p>
        </section>
      </div>
    </div>
  );
}
