"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageSquare,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "Mumbai Atelier (Kala Ghoda)",
    date: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F5F3EE] min-h-screen py-12 px-4 sm:px-8 max-w-[1400px] mx-auto">
      {/* Editorial Header */}
      <div className="mb-12 pb-8 border-b border-[#D6D2CA]">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[#777777] block mb-2">
          CLIENT CONCIERGE & ATELIER
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#111111]">
          Connect with House of ENDI CLOTHING
        </h1>
        <p className="text-xs sm:text-sm text-[#555555] mt-2 font-light max-w-xl">
          Whether you wish to reserve a private fitting, inquire about bespoke customizations, or track your shipment, our client concierge is at your service.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#D6D2CA] p-6 sm:p-10">
          <h2 className="text-xs tracking-[0.25em] uppercase font-bold text-[#111111] pb-4 border-b border-[#D6D2CA] mb-6">
            RESERVE A PRIVATE ATELIER CONSULTATION
          </h2>

          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#111111] text-[#39FF14] flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6 stroke-[1.5]" />
              </div>
              <h3 className="font-serif text-2xl text-[#111111]">
                Consultation Request Received
              </h3>
              <p className="text-xs text-[#666666] max-w-md mx-auto leading-relaxed">
                Thank you, {form.name}. Our senior styling concierge will contact you via WhatsApp / phone to confirm your private salon appointment.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 border border-[#111111] px-6 py-2.5 text-xs tracking-wider uppercase font-semibold"
              >
                Send Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Aanya Sharma"
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="client@domain.com"
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 98200 12345"
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                    Preferred Atelier Location
                  </label>
                  <select
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                  >
                    <option value="Mumbai Atelier (Kala Ghoda)">
                      Mumbai Flagship (Kala Ghoda, Fort)
                    </option>
                    <option value="New Delhi Salon (Golf Links)">
                      New Delhi Salon (Golf Links)
                    </option>
                    <option value="Virtual Styling Video Consultation">
                      Virtual Video Concierge (Pan-India / International)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                  Preferred Appointment Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#555555] mb-1">
                  How may we assist you? (Occasion, sizing, custom styling)
                </label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Tell us about the silhouette you are interested in or event dates..."
                  className="w-full bg-[#F5F3EE] border border-[#D6D2CA] p-3 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#111111] text-[#F5F3EE] py-4 text-xs tracking-[0.25em] uppercase font-semibold hover:bg-[#333333] transition-colors"
              >
                REQUEST APPOINTMENT CONFIRMATION
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Physical Showrooms & Direct Contacts */}
        <div className="lg:col-span-5 space-y-6">
          {/* Mumbai Atelier */}
          <div className="bg-[#EAE7E0]/50 border border-[#D6D2CA] p-6 space-y-3 text-xs">
            <span className="text-[10px] tracking-widest uppercase font-bold text-[#777777] block">
              FLAGSHIP ATELIER
            </span>
            <h3 className="font-serif text-xl text-[#111111]">
              ENDI CLOTHING Mumbai Showroom
            </h3>
            <p className="text-[#555555] leading-relaxed">
              14 Kala Ghoda, Heritage Arts Enclave, Fort, Mumbai 400001
            </p>
            <div className="pt-2 text-[11px] text-[#666666] space-y-1">
              <p>Direct: +91 98200 12345</p>
              <p>Hours: Mon–Sat: 10:30 AM – 7:30 PM IST</p>
            </div>
          </div>

          {/* Delhi Salon */}
          <div className="bg-[#EAE7E0]/50 border border-[#D6D2CA] p-6 space-y-3 text-xs">
            <span className="text-[10px] tracking-widest uppercase font-bold text-[#777777] block">
              PRIVATE SALON
            </span>
            <h3 className="font-serif text-xl text-[#111111]">
              ENDI CLOTHING New Delhi
            </h3>
            <p className="text-[#555555] leading-relaxed">
              Bungalow 4, Golf Links, New Delhi, Delhi 110003
            </p>
            <div className="pt-2 text-[11px] text-[#666666] space-y-1">
              <p>Appointments: +91 99201 55667</p>
              <p>Hours: By Prior Private Invitation & Booking</p>
            </div>
          </div>

          {/* Direct WhatsApp Concierge */}
          <div className="bg-[#111111] text-[#F5F3EE] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#39FF14]">
              <MessageSquare className="w-4 h-4" />
              <span>DIRECT WHATSAPP CONCIERGE</span>
            </div>
            <p className="text-xs text-[#AAAAAA] leading-relaxed font-light">
              Chat instantly with an atelier stylist for size guidance, custom color swatches, or express order tracking.
            </p>
            <a
              href="https://wa.me/919820012345"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#39FF14] text-[#111111] px-5 py-2.5 text-xs font-bold tracking-wider uppercase hover:bg-[#32e012] transition-colors"
            >
              CHAT ON WHATSAPP (+91 98200 12345)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
