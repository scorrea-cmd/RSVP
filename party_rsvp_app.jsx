import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2, PartyPopper, Users, Mail, Phone } from "lucide-react";

const WEBHOOK_URL = ""; // Paste your Formspree, Google Apps Script, or other endpoint here.

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  guests: "1",
  attending: "yes",
  notes: "",
  consent: false,
};

export default function PartyRSVPApp() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const attendingLabel = useMemo(() => {
    if (form.attending === "yes") return "Awesome — we’ll be expecting you.";
    if (form.attending === "no") return "Thanks for letting us know.";
    return "Please choose an RSVP response.";
  }, [form.attending]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};

    if (!form.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (form.phone && !/^[+()\-\s0-9]{6,}$/.test(form.phone)) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!form.attending) nextErrors.attending = "Please choose yes or no.";
    if (!form.consent) nextErrors.consent = "Please agree before submitting.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    setIsSubmitting(true);

    const payload = {
      ...form,
      guests: Number(form.guests || 1),
      submittedAt: new Date().toISOString(),
    };

    try {
      if (WEBHOOK_URL) {
        const response = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error("Submission failed.");
        }
      } else {
        // Demo fallback so the app works in preview even before a backend is connected.
        await new Promise((resolve) => setTimeout(resolve, 900));
        console.log("RSVP payload", payload);
      }

      setIsSubmitted(true);
      setForm(initialForm);
    } catch (error) {
      setSubmitError("Your RSVP could not be sent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 p-4 md:p-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="overflow-hidden rounded-3xl border-0 shadow-xl">
            <div className="bg-slate-900 px-6 py-10 text-white md:px-10">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm">
                <PartyPopper className="h-4 w-4" />
                Party RSVP
              </div>
              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">You’re invited</h1>
              <p className="mt-3 max-w-xl text-sm text-slate-200 md:text-base">
                Please let us know if you’ll be joining the celebration. Fill in your details and send your RSVP in less than a minute.
              </p>
            </div>

            <CardContent className="p-6 md:p-10">
              {isSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-3xl border bg-white p-8 text-center shadow-sm"
                >
                  <CheckCircle2 className="mx-auto mb-4 h-12 w-12" />
                  <h2 className="text-2xl font-semibold">Thanks for your reply</h2>
                  <p className="mt-2 text-slate-600">
                    Your RSVP has been recorded successfully.
                  </p>
                  <Button
                    className="mt-6 rounded-2xl"
                    onClick={() => setIsSubmitted(false)}
                  >
                    Submit another RSVP
                  </Button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="grid gap-5">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="firstName">First name</Label>
                      <Input
                        id="firstName"
                        value={form.firstName}
                        onChange={(e) => updateField("firstName", e.target.value)}
                        placeholder="First name"
                        className="rounded-2xl"
                      />
                      {errors.firstName ? <p className="text-sm text-red-600">{errors.firstName}</p> : null}
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="lastName">Last name</Label>
                      <Input
                        id="lastName"
                        value={form.lastName}
                        onChange={(e) => updateField("lastName", e.target.value)}
                        placeholder="Last name"
                        className="rounded-2xl"
                      />
                      {errors.lastName ? <p className="text-sm text-red-600">{errors.lastName}</p> : null}
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          placeholder="name@example.com"
                          className="rounded-2xl pl-9"
                        />
                      </div>
                      {errors.email ? <p className="text-sm text-red-600">{errors.email}</p> : null}
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="phone">Phone number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                          id="phone"
                          value={form.phone}
                          onChange={(e) => updateField("phone", e.target.value)}
                          placeholder="Optional"
                          className="rounded-2xl pl-9"
                        />
                      </div>
                      {errors.phone ? <p className="text-sm text-red-600">{errors.phone}</p> : null}
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="guests">Number of attendees</Label>
                      <Input
                        id="guests"
                        type="number"
                        min="1"
                        max="10"
                        value={form.guests}
                        onChange={(e) => updateField("guests", e.target.value)}
                        className="rounded-2xl"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label>Will you attend?</Label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => updateField("attending", "yes")}
                          className={`rounded-2xl border px-4 py-3 text-left transition ${
                            form.attending === "yes" ? "border-slate-900 bg-slate-900 text-white" : "bg-white"
                          }`}
                        >
                          Yes, attending
                        </button>
                        <button
                          type="button"
                          onClick={() => updateField("attending", "no")}
                          className={`rounded-2xl border px-4 py-3 text-left transition ${
                            form.attending === "no" ? "border-slate-900 bg-slate-900 text-white" : "bg-white"
                          }`}
                        >
                          No, sorry
                        </button>
                      </div>
                      <p className="text-sm text-slate-500">{attendingLabel}</p>
                      {errors.attending ? <p className="text-sm text-red-600">{errors.attending}</p> : null}
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={form.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                      placeholder="Dietary restrictions, guest names, or anything else"
                      className="min-h-[120px] rounded-2xl"
                    />
                  </div>

                  <label className="flex items-start gap-3 rounded-2xl border p-4 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => updateField("consent", e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      I agree that my information may be used to manage this RSVP and contact me about the event.
                    </span>
                  </label>
                  {errors.consent ? <p className="text-sm text-red-600">{errors.consent}</p> : null}

                  {submitError ? (
                    <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {submitError}
                    </p>
                  ) : null}

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-12 rounded-2xl text-base"
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending RSVP
                      </span>
                    ) : (
                      "Send RSVP"
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="grid gap-6"
        >
          <Card className="rounded-3xl border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl">What this app does</CardTitle>
              <CardDescription>
                Ready for publishing as a simple party signup page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm text-slate-600">
              <div className="flex items-start gap-3 rounded-2xl border p-4">
                <Users className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-medium text-slate-900">Captures personal details</p>
                  <p>First name, last name, email, phone, guest count, and notes.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-medium text-slate-900">Tracks RSVP status</p>
                  <p>Guests can clearly choose whether they are attending or not.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border p-4">
                <PartyPopper className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-medium text-slate-900">Can connect to a spreadsheet</p>
                  <p>Just paste your webhook URL at the top to send every submission to Google Sheets or another database.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl">Next setup step</CardTitle>
              <CardDescription>
                To save entries into a spreadsheet, connect a backend endpoint.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <p>
                Easiest route: host this on Netlify or Vercel, then connect the form to Google Sheets using Formspree, Zapier, or a Google Apps Script webhook.
              </p>
              <div className="rounded-2xl bg-slate-50 p-4 font-mono text-xs text-slate-700">
                const WEBHOOK_URL = "https://your-endpoint-here";
              </div>
              <p>
                Once that URL is added, every RSVP can be written into a spreadsheet automatically.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
