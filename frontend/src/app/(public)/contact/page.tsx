"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, ExternalLink, Send } from "lucide-react";
import {
  OPENING_HOURS,
  RESTAURANT_ADDRESS,
  RESTAURANT_EMAIL,
  RESTAURANT_NAME,
  RESTAURANT_PHONE,
} from "@/config/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

const MAP_QUERY = encodeURIComponent("42 Anna Salai, Teynampet, Chennai, Tamil Nadu 600018");

export default function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Thank you! Our hospitality team will reach out shortly.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Visit or Reach Out
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-secondary sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Visit {RESTAURANT_NAME} in Teynampet, Chennai for dine-in, takeaway, or private family
          celebrations.
        </p>
      </div>

      {/* Contact Info + Inquiry Form */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Restaurant Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-semibold text-secondary">Address</h3>
                  <p className="text-sm text-gray-600">{RESTAURANT_ADDRESS}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-semibold text-secondary">Phone</h3>
                  <p className="text-sm text-gray-600">{RESTAURANT_PHONE}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="text-sm font-semibold text-secondary">Email</h3>
                  <p className="text-sm text-gray-600">{RESTAURANT_EMAIL}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Opening Hours
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {OPENING_HOURS.map((item) => (
                <div
                  key={item.day}
                  className="flex items-center justify-between border-b border-orange-50 pb-2 text-sm last:border-0 last:pb-0"
                >
                  <span className="font-medium text-secondary">{item.day}</span>
                  <span className="text-gray-600">{item.hours}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Send Us a Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleInquiry} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Full Name
                </label>
                <Input
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Email Address
                </label>
                <Input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Message / Event Inquiry
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your group booking, catering, or feedback..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button type="submit" className="w-full gap-2 rounded-xl">
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Embedded Google Map */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-secondary">Find Us on Google Maps</h2>
            <p className="text-xs text-gray-500">{RESTAURANT_ADDRESS}</p>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm" className="gap-1.5 rounded-xl">
              Open in Google Maps
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </a>
        </div>

        <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
          <iframe
            title="DineSmart Spice Kitchen Location"
            src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
            className="h-80 w-full border-0 sm:h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
