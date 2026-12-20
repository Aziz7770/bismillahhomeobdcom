import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { hasBrowserOrder, markBrowserOrder, useBrowserOrder } from "@/hooks/use-browser-order";
import { firePixelWhenPermitted, metaContext, trackMetaEvent } from "@/lib/meta-track";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

const productPhoto = { url: "/images/product.webp" };
import { submitOrder } from "@/lib/order.functions";
import { orderSchema } from "@/lib/order-schema";
import { Button } from "@/components/ui/button";
import { districts, upazilasByDistrict } from "@/lib/bd-locations";
import { metaGeo } from "@/lib/bd-geo";
import { canonicalUrl } from "@/lib/meta-policy";
import { getOrderId } from "@/lib/order-id";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "চেকআউট | বিসমিল্লাহ হোমিও চেম্বার" },
      { name: "description", content: "ডেলিভারি তথ্য দিয়ে ক্যাশ অন ডেলিভারিতে অর্ডার কনফার্ম করুন।" },
      { property: "og:title", content: "চেকআউট | বিসমিল্লাহ হোমিও চেম্বার" },
      { property: "og:description", content: "ডেলিভারি তথ্য দিয়ে ক্যাশ অন ডেলিভারিতে অর্ডার কনফার্ম করুন।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: canonicalUrl("/checkout") },
    ],
    links: [{ rel: "canonical", href: canonicalUrl("/checkout") }],
  }),
  component: CheckoutPage,
});

const OTHER = "অন্যান্য";

const ORDER_FALLBACK_URL = "/api/public/order";

const WHATSAPP_NUMBER = "8801354452108";

function whatsappOrderUrl(
  f: { name: string; phone: string; district: string; address: string; note: string },
  upazila: string,
) {
  const lines = [
    "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই।",
    "পণ্য: হোমিও কম্বো প্যাক × ১ — ৳১৩০০",
    `নাম: ${f.name}`,
    `মোবাইল: ${f.phone}`,
    `জেলা: ${f.district}`,
    `থানা/উপজেলা: ${upazila}`,
    `ঠিকানা: ${f.address || "—"}`,
    f.note ? `নোট: ${f.note}` : "",
    "পেমেন্ট: ক্যাশ অন ডেলিভারি",
  ].filter(Boolean);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

const input =
  "h-10 w-full rounded-md border border-input bg-secondary/40 px-3 text-sm text-foreground outline-none focus:border-primary disabled:opacity-60";

function CheckoutPage() {
  const send = useServerFn(submitOrder);
  const { locked, ready } = useBrowserOrder();
  const submitting = useRef(false);
  const [form, setForm] = useState({ name: "", phone: "", district: "", upazila: "", address: "", note: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const [upazilaChoice, setUpazilaChoice] = useState("");
  useEffect(() => {
    if (!ready || locked) return;
    const t = setTimeout(() => {
      void trackMetaEvent("InitiateCheckout");
    }, 800);
    return () => clearTimeout(t);
  }, [ready, locked]);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => {
    setErr("");
    setForm({ ...form, [k]: e.target.value });
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || locked || hasBrowserOrder() || submitting.current) return;
    setErr("");
    const validated = orderSchema.safeParse({
      ...form,
      upazila: upazilaChoice === OTHER ? form.upazila : upazilaChoice,
    });
    if (!validated.success) return setErr(validated.error.issues.map((issue) => issue.message).join(" "));
    submitting.current = true;
    setStatus("sending");
    // Facebook's in-app browser can lack crypto.randomUUID or block cookies; tracking data is optional and never stops an order.
    const orderId = getOrderId();
    let ctx: ReturnType<typeof metaContext> = {};
    try {
      ctx = metaContext();
    } catch {
      /* optional */
    }
    const payload = { ...validated.data, orderId, eventId: orderId, ...ctx };
    let ok = false;
    let confirmedOrderId = orderId;
    const postHosted = async () => {
      try {
        const res = await fetch(ORDER_FALLBACK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = (await res.json()) as { ok?: boolean; orderId?: string };
        if (result.ok && result.orderId) confirmedOrderId = result.orderId;
        return result.ok === true;
      } catch {
        return false;
      }
    };
    const viaServer = async () => {
      try {
        const result = await send({ data: payload });
        if (result.ok) confirmedOrderId = result.orderId ?? orderId;
        return result.ok === true;
      } catch {
        return false;
      }
    };
    // On the owner's own domain (Hostinger) the local server has no order credentials and sits behind
    // Hostinger's bot check, so send straight to the Lovable-hosted endpoint first.
    const ownDomain = !/(\.lovable\.app|localhost|127\.0\.0\.1)$/.test(window.location.hostname);
    const attempts = ownDomain ? [postHosted, postHosted, viaServer] : [viaServer, postHosted, postHosted];
    for (const attempt of attempts) {
      if (ok) break;
      ok = await attempt();
    }
    if (ok) {
      markBrowserOrder();
      setStatus("done");
      // Same eventID as the server event; wait for permission without delaying the success screen.
      const { name: cName, phone: cPhone, district: cDistrict } = validated.data;
      const digits = cPhone.replace(/\D/g, "").replace(/^00/, "");
      const ph = digits.startsWith("880") ? digits : "880" + digits.replace(/^0/, "");
      const nameParts = cName.trim().split(/\s+/);
      const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
      const userData: Record<string, string> = { country: "bd" };
      if (ph.length >= 12) {
        userData["ph"] = ph;
        userData["external_id"] = ph;
      }
      if (clean(nameParts[0] ?? "")) userData["fn"] = clean(nameParts[0] ?? "");
      if (nameParts.length > 1 && clean(nameParts[nameParts.length - 1] ?? ""))
        userData["ln"] = clean(nameParts[nameParts.length - 1] ?? "");
      // English district as city and division as state: Meta cannot match Bengali place names (see bd-geo.ts).
      const geo = metaGeo(cDistrict);
      if (geo.ct) userData["ct"] = geo.ct;
      if (geo.st) userData["st"] = geo.st;
      void firePixelWhenPermitted(
        "Purchase",
        confirmedOrderId,
        "testEventCode" in ctx ? ctx.testEventCode : undefined,
        userData,
      );
    } else {
      submitting.current = false;
      setStatus("error");
      setErr(
        "সারা দেশ থেকে অসংখ্য অর্ডার গৃহীত হওয়ার ফলে অর্ডারটি সঠিকভাবে পাঠাতে ব্যর্থ হয়েছে। প্রয়োজনে নিচের WhatsApp বাটনে চাপ দিয়ে আপনার অর্ডারটি লিখে পাঠিয়ে দিন।",
      );
    }
  }

  if (status === "done" || locked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-5">
        <div className="max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-primary" />
          <h1 className="mt-3 text-2xl font-bold text-foreground">অর্ডার সম্পন্ন হয়েছে</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            ধন্যবাদ! শীঘ্রই আমরা আপনার নম্বরে কল করে অর্ডার নিশ্চিত করব।
          </p>
          <Link className="mt-5 inline-block text-sm font-semibold text-primary" to="/">
            হোমে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Link className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" to="/">
          <ArrowLeft className="size-3" /> পণ্যের পাতায় ফিরুন
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-foreground">চেকআউট</h1>
        <form className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]" onSubmit={onSubmit} noValidate>
          <div className="space-y-4">
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-bold text-foreground">ডেলিভারি তথ্য</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="text-sm text-foreground">
                  আপনার নাম *
                  <input
                    className={`${input} mt-1`}
                    maxLength={80}
                    onChange={set("name")}
                    placeholder="পূর্ণ নাম"
                    required
                    value={form.name}
                  />
                </label>
                <label className="text-sm text-foreground">
                  মোবাইল নম্বর *
                  <input
                    className={`${input} mt-1`}
                    type="tel"
                    inputMode="numeric"
                    maxLength={40}
                    onChange={set("phone")}
                    placeholder="১১ সংখ্যার নম্বর"
                    required
                    value={form.phone}
                  />
                </label>
                <label className="text-sm text-foreground">
                  জেলা *
                  <select
                    className={`${input} mt-1`}
                    onChange={(e) => {
                      setForm({ ...form, district: e.target.value, upazila: "" });
                      setUpazilaChoice("");
                    }}
                    required
                    value={form.district}
                  >
                    <option value="">জেলা নির্বাচন করুন</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm text-foreground">
                  থানা / উপজেলা *
                  <select
                    className={`${input} mt-1`}
                    disabled={!form.district}
                    onChange={(e) => setUpazilaChoice(e.target.value)}
                    required
                    value={upazilaChoice}
                  >
                    <option value="">{form.district ? "থানা / উপজেলা নির্বাচন করুন" : "আগে জেলা নির্বাচন করুন"}</option>
                    {(upazilasByDistrict[form.district] ?? []).map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                    {form.district && <option value={OTHER}>অন্যান্য (নিজে লিখুন)</option>}
                  </select>
                  {upazilaChoice === OTHER && (
                    <input
                      className={`${input} mt-2`}
                      maxLength={60}
                      onChange={set("upazila")}
                      placeholder="থানা / উপজেলার নাম লিখুন"
                      required
                      value={form.upazila}
                    />
                  )}
                </label>
              </div>
              <label className="mt-4 block text-sm text-foreground">
                সম্পূর্ণ ঠিকানা
                <textarea
                  className={`${input} mt-1 h-20 py-2`}
                  maxLength={300}
                  onChange={set("address")}
                  placeholder="বাসা/ফ্ল্যাট নং, রোড, গ্রাম/এলাকা"
                  value={form.address}
                />
              </label>
              <label className="mt-4 block text-sm text-foreground">
                বিশেষ নোট (ঐচ্ছিক)
                <input
                  className={`${input} mt-1`}
                  maxLength={300}
                  onChange={set("note")}
                  placeholder="যেকোনো বিশেষ নির্দেশনা"
                  value={form.note}
                />
              </label>
            </section>
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-bold text-foreground">পেমেন্ট পদ্ধতি</h2>
              <div className="mt-4 flex items-center gap-3 rounded-lg border-2 border-primary bg-secondary/40 p-4">
                <span className="flex size-5 items-center justify-center rounded-full border-2 border-primary">
                  <span className="size-2.5 rounded-full bg-primary" />
                </span>
                <span>
                  <span className="block font-semibold text-foreground">ক্যাশ অন ডেলিভারি</span>
                  <span className="text-xs text-muted-foreground">পণ্য হাতে পেয়ে টাকা দিন</span>
                </span>
              </div>
            </section>
            {err && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {err}
              </p>
            )}
            {status === "error" && (
              <a
                className="flex h-11 w-full items-center justify-center rounded-md bg-whatsapp text-sm font-semibold text-whatsapp-foreground shadow-md hover:opacity-90"
                href={whatsappOrderUrl(form, upazilaChoice === OTHER ? form.upazila : upazilaChoice)}
                rel="noreferrer"
                target="_blank"
              >
                WhatsApp-এ অর্ডার পাঠান
              </a>
            )}
            <Button className="h-11 w-full" disabled={!ready || status === "sending"} type="submit">
              {status === "sending" ? "পাঠানো হচ্ছে..." : "অর্ডার কনফার্ম করুন"}
            </Button>
          </div>
          <aside className="h-fit rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">আপনার অর্ডার</h2>
            <div className="mt-4 flex items-center gap-3 border-b border-border pb-4 text-sm">
              <img
                alt="কম্বো প্যাক"
                className="size-10 rounded-md border border-border object-contain"
                src={productPhoto.url}
              />
              <span className="flex-1 text-foreground">হোমিও কম্বো প্যাক × ১</span>
              <span className="text-foreground">৳১৩০০</span>
            </div>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>সাবটোটাল</span>
                <span>৳১৩০০</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি</span>
                <span>ফ্রি</span>
              </div>
            </div>
            <div className="mt-3 flex justify-between border-t border-border pt-3 font-bold text-foreground">
              <span>মোট</span>
              <span className="text-primary">৳১৩০০</span>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
}
