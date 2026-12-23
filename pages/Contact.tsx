import { useEffect, useRef, useState } from "react";
import type { ContactSelection } from "../components/Layout";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { MapPin, Phone, Mail, MessageCircle, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { WhatsAppButton, CallButton } from "../components/ui/Buttons";
import { MapActions, ReviewActions } from "../components/ui/GoogleProfile";
import { HouseFields } from "../components/HouseFields";
import { acceptedEnquiry, emit, serviceCode } from "../components/enquiryEvents";
import { areaChoices, areaCode, business, commercialService, telLink, houseService, whatsappLink, servicePages } from "@/config";
import { breadcrumbSchema, localBusinessSchema } from "../components/schema";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact" },
];

type Status = "idle" | "submitting" | "success" | "error";

export function Component() {
  const { initialService, service, setService } = useOutletContext<ContactSelection>();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const started = useRef(false);
  const sending = useRef(false);
  const house = service === houseService;
  const commercial = service === commercialService;
  const requestedArea = new URLSearchParams(useLocation().search).get("area");
  const area = areaChoices.find((name) => areaCode(name) === requestedArea) ?? "";

  useEffect(() => {
    if (status === "success") document.getElementById("quote-success")?.focus();
    if (status === "error") document.getElementById("quote-error")?.focus();
  }, [status]);

  function startAttempt() {
    if (started.current) return;
    started.current = true;
    emit({ name: "quote_start", page_type: "contact", service: serviceCode(initialService) });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    startAttempt();
    sending.current = true;
    setStatus("submitting");
    setError("");

    const form = e.currentTarget;
    const fields = new FormData(form);
    const data = {
      ...Object.fromEntries(fields),
      ...(house && { scope: fields.getAll("scope") }),
    };
    let failure: "network" | "validation" | "rate_limit" | "delivery" = "network";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(20000),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok || body?.ok !== true || fields.get("company")) {
        failure = res.status === 429 ? "rate_limit"
          : [400, 413].includes(res.status) ? "validation" : "delivery";
        throw new Error(res.status === 413 ? "Please shorten your message and try again."
          : body?.error || "We could not confirm delivery. Please call or WhatsApp us.");
      }

      acceptedEnquiry(fields);
      setStatus("success");
      started.current = false;
    } catch (err) {
      const timedOut = err instanceof Error && err.name === "TimeoutError";
      emit({ name: "quote_error", error_class: timedOut ? "timeout" : failure });
      setStatus("error");
      setError(timedOut ? "The request timed out. Please call or WhatsApp us."
        : failure === "network" ? "Check your connection and try again, or call us."
        : err instanceof Error ? err.message : "Please try again.");
    } finally {
      sending.current = false;
    }
  }

  return (
    <>
      <Seo
        title="Glass Shop in Tauheed Block, Bahria Town Lahore"
        rawTitle
        description={"Contact " + business.name + " in Lahore for a quotation. Call or WhatsApp " + business.phone.display + " or send your requirement through the form."}
        path="/contact"
        jsonLd={[localBusinessSchema(), breadcrumbSchema(crumbs)]}
      />

      <header className="bg-graphite-900 pt-28 pb-16 text-white md:pt-32 md:pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">
            Contact Us
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">
            Find our glass shop in Tauheed Block, Bahria Town, Lahore. Call before visiting or request a measurement at your property.
          </p>
        </div>
      </header>

      <section className="bg-surface py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Contact details */}
          <div className="min-w-0 space-y-6">
            <div className="rounded-2xl border border-graphite-100 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-graphite-900">Get in touch</h2>
              <Link to="/service-areas-lahore" className="mt-3 inline-block text-sm font-semibold text-glass-700 underline">Check areas we serve</Link>
              <ul className="mt-5 space-y-4 text-graphite-600">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-glass-600" aria-hidden="true" />
                  <span>{business.address.full}</span>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-glass-600" aria-hidden="true" />
                  <a href={`tel:${business.phone.tel}`} className="hover:text-glass-600">
                    {business.phone.display}{" "}
                    <span className="text-graphite-400">({business.phone.international})</span>
                  </a>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-glass-600" aria-hidden="true" />
                  <a href={`mailto:${business.email}`} className="break-all hover:text-glass-600">
                    {business.email}
                  </a>
                </li>
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-glass-600" aria-hidden="true" />
                  <a
                    href={whatsappLink(service || undefined)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-glass-600"
                  >
                    Message us on WhatsApp
                  </a>
                </li>
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton service={service || undefined} />
                <CallButton className="border border-graphite-300 text-graphite-900 hover:bg-graphite-900 hover:text-white">
                  Call now
                </CallButton>
              </div>
            </div>

            {/* Map */}
            <div className="overflow-hidden rounded-2xl border border-graphite-100 bg-white shadow-card">
              <iframe
                src={business.maps.embedSrc}
                title={`Map showing ${business.name} in ${business.address.locality}`}
                width="100%"
                height="300"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer"
                allowFullScreen
              />
              <div className="space-y-5 p-5">
                <MapActions />
                <div className="border-t border-graphite-100 pt-5"><ReviewActions /></div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div id="quote-form" tabIndex={-1} className="min-w-0 scroll-mt-28 rounded-2xl border border-graphite-100 bg-white p-4 shadow-card sm:p-6 md:p-8">
            {status === "success" ? (
              <div id="quote-success" tabIndex={-1} role="status" className="flex flex-col items-center py-12 text-center">
                <CheckCircle2 className="h-14 w-14 text-green-600" aria-hidden="true" />
                <h2 className="mt-4 text-xl font-bold text-graphite-900">
                  Thank you — message sent
                </h2>
                <p className="mt-2 max-w-sm text-graphite-500">
                  We’ve received your enquiry and will get back to you shortly. For
                  anything urgent, please call or WhatsApp us.
                </p>
                <button
                  type="button"
                  onClick={() => { setService(initialService); setStatus("idle"); document.getElementById("quote-form")?.focus(); }}
                  className="mt-6 rounded-full border border-graphite-300 px-6 py-2.5 text-sm font-semibold text-graphite-900 transition-colors hover:bg-graphite-100"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form method="post" action="/api/contact" onSubmit={handleSubmit} onInput={startAttempt} onChange={startAttempt} className="space-y-5" aria-busy={status === "submitting"}>
                <h2 className="text-lg font-bold text-graphite-900">
                  {house ? "Request a house quotation" : commercial ? "Request a commercial quotation" : "Request a quotation"}
                </h2>

                <fieldset disabled={status === "submitting"} className="min-w-0 space-y-5">
                  {/* Honeypot — hidden from users, catches bots */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="company">Company (leave blank)</label>
                    <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Your name" name="name" required autoComplete="name" />
                    <Field label="Phone number" name="phone" type="tel" required autoComplete="tel" />
                  </div>
                  <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
                  <div>
                    <label htmlFor="service" className="mb-1.5 block text-sm font-medium text-graphite-700">Service</label>
                    <select id="service" name="service" value={service} onChange={(event) => setService(event.target.value)} className="w-full rounded-xl border border-graphite-200 bg-surface px-2 py-3 text-graphite-900 sm:px-4">
                      <option value="">Choose a service (optional)</option>
                      <option value={houseService}>{houseService}</option>
                      <option value={commercialService}>Commercial project</option>
                      {servicePages.map((page) => <option key={page.slug} value={page.whatsappService}>{page.h1.replace(" in Lahore", "")}</option>)}
                      <option value="Other glass or aluminium work">Other glass or aluminium work</option>
                    </select>
                  </div>
                  <Field key={area} defaultValue={area} label="Area, block, phase or city" name="area" placeholder="Select or type any location" />
                  <datalist id="areas">
                    {areaChoices.map((name) => <option key={name} value={name} />)}
                  </datalist>
                  {area && <p className="text-sm text-graphite-600">Add your block or phase above. We’ll check site access, timing and any visit charges with you.</p>}
                  <HouseFields active={house} />
                  {commercial && (
                    <p className="rounded-xl bg-surface p-4 text-sm leading-relaxed text-graphite-700" id="boq-guidance">
                      Include building type, floors or units, glazing quantities, BOQ revision and target handover date if known. We can discuss drawings privately.
                    </p>
                  )}

                  <div>
                    <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-graphite-700">
                      Your requirement <span className="text-glass-600">*</span>
                    </label>
                    <textarea
                      id="message"
                      aria-describedby={commercial ? "boq-guidance" : undefined}
                      name="message"
                      required
                      maxLength={3000}
                      rows={5}
                      placeholder={house ? "List rooms, openings and any fitting details you know." : commercial ? "e.g. 2 office floors, 6 meeting rooms and a glazed entrance" : "Tell us what you need, e.g. windows for 3 rooms or a glass shop front."}
                      className="w-full rounded-xl border border-graphite-200 bg-surface px-4 py-3 text-graphite-900 outline-none transition-colors placeholder:text-graphite-400 focus:border-glass-400 focus:ring-2 focus:ring-glass-100"
                    />
                  </div>
                </fieldset>
                {status === "error" && (
                  <div
                    id="quote-error"
                    tabIndex={-1}
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-graphite-900 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-graphite-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "submitting" ? (
                    "Sending…"
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {house ? "Request a house quotation" : commercial ? "Request a project quote" : "Send message"}
                    </>
                  )}
                </button>
                <p className="text-center text-sm font-medium text-glass-700">
                  <a href={telLink} className="underline">Call {business.phone.display}</a>
                  {" or "}
                  <a href={whatsappLink(service || undefined)} className="underline" target="_blank" rel="noopener noreferrer">{house ? "open a WhatsApp draft" : "message us on WhatsApp"}</a>.
                </p>
                <p className="text-center text-xs text-graphite-600">We use your details to respond to your enquiry. <Link to="/privacy-policy" className="underline">Privacy policy</Link></p>
                <noscript><p>Please call or use the WhatsApp link above to request a quotation when JavaScript is unavailable.</p></noscript>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
  autoComplete,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-graphite-700">
        {label} {required && <span className="text-glass-600">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        list={name === "area" ? "areas" : undefined}
        pattern={type === "tel" ? "(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[0-9+ .\\(\\)\\-]+" : undefined}
        title={type === "tel" ? "Enter a phone number with 7 to 15 digits" : undefined}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        maxLength={name === "phone" ? 40 : name === "name" ? 100 : 120}
        className="w-full rounded-xl border border-graphite-200 bg-surface px-4 py-3 text-graphite-900 outline-none transition-colors placeholder:text-graphite-400 focus:border-glass-400 focus:ring-2 focus:ring-glass-100"
      />
    </div>
  );
}
