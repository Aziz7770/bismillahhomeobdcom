import {
  CheckCircle2,
  CreditCard,
  FlaskConical,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Wallet,
  Droplets,
} from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { trackMetaEvent } from "@/lib/meta-track";
import { useBrowserOrder } from "@/hooks/use-browser-order";
import { Button } from "@/components/ui/button";
import { canonicalUrl } from "@/lib/meta-policy";
import { FacebookVideo } from "@/components/facebook-video";

const productPhoto = { url: "/images/product.webp" };
const shopLogo = { url: "/images/logo.webp" };

const facebookPageUrl = "https://www.facebook.com/share/1BuaYq83s8/";

const orderLink =
  "https://wa.me/8801354452108?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20%E0%A6%8F%E0%A6%87%20%E0%A6%AA%E0%A6%A3%E0%A7%8D%E0%A6%AF%E0%A7%87%E0%A6%B0%20%E0%A6%85%E0%A6%B0%E0%A7%8D%E0%A6%A1%E0%A6%BE%E0%A6%B0%E0%A7%87%E0%A6%B0%20%E0%A6%A4%E0%A6%A5%E0%A7%8D%E0%A6%AF%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "হোমিও কম্বো প্যাক | বিসমিল্লাহ হোমিও চেম্বার" },
      {
        name: "description",
        content: "দুটি ৩০ মি.লি. হোমিওপ্যাথিক কম্বিনেশন ড্রপের প্যাকেজ — উপাদান, মূল্য, ডেলিভারি ও যোগাযোগের তথ্য।",
      },
      { property: "og:title", content: "হোমিও কম্বো প্যাক | বিসমিল্লাহ হোমিও চেম্বার" },
      {
        property: "og:description",
        content: "দুটি ৩০ মি.লি. হোমিওপ্যাথিক কম্বিনেশন ড্রপের প্যাকেজ — উপাদান, মূল্য, ডেলিভারি ও যোগাযোগের তথ্য।",
      },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: canonicalUrl("/") },
    ],
    links: [{ rel: "canonical", href: canonicalUrl("/") }],
  }),
  component: ProductPage,
});

const packageFeatures = [
  "দুটি ৩০ মি.লি. কম্বিনেশন ড্রপের সেট",
  "উপাদানের তালিকা বোতলের গায়ে মুদ্রিত",
  "গোপনীয় ও নিরাপদ ডেলিভারি",
  "অর্ডারের আগে ফোন/WhatsApp-এ পরামর্শের সুযোগ",
];

const infoBlocks = [
  {
    icon: Package,
    title: "প্যাকেজে যা থাকছে",
    lines: ["দুটি ৩০ মি.লি. কম্বিনেশন ড্রপের বোতল।"],
  },
  {
    icon: FlaskConical,
    title: "উপাদান সম্পর্কে",
    lines: [
      "প্রতিটি বোতলের গায়ে উপাদানের তালিকা মুদ্রিত আছে।",
    ],
  },
  {
    icon: Droplets,
    title: "সংরক্ষণ ও ব্যবহার",
    lines: [
      "ঠান্ডা ও শুকনো স্থানে, সরাসরি রোদ থেকে দূরে এবং শিশুদের নাগালের বাইরে রাখুন।",
      "প্রতিটি বোতলের সাথে ব্যবহারের বিস্তারিত নির্দেশিকা বা প্রেসক্রিপশন প্রদান করা হবে।",
    ],
  },
];

// Stable video permalinks resolved from the owner's Facebook share URLs.
const reviewVideos: string[] = [
  "https://www.facebook.com/61570765826056/videos/1630914302061695/",
  "https://www.facebook.com/61570765826056/videos/1818280036177231/",
  "https://www.facebook.com/reel/29862600103378123",
];

const moreVideos: string[] = [
  "https://www.facebook.com/reel/942618655238907",
  "https://www.facebook.com/reel/2159357308281149",
];

const faqs = [
  { q: "কীভাবে অর্ডার করব?", a: "\"এখনই অর্ডার করুন\" বাটনে চাপ দিয়ে চেকআউট পাতায় নাম, ঠিকানা ও ফোন নম্বর দিন।" },
  { q: "ডেলিভারিতে কত দিন লাগে?", a: "সাধারণত ২–৩ দিনের মধ্যে সারা দেশে ডেলিভারি দেওয়া হয়।" },
  { q: "পেমেন্ট কীভাবে করব?", a: "পণ্য হাতে পেয়ে মূল্য পরিশোধ করতে পারবেন (ক্যাশ অন ডেলিভারি)।" },
  { q: "প্যাকেজে কয়টি বোতল থাকে?", a: "দুটি — প্রতিটি ৩০ মি.লি. কম্বিনেশন ড্রপ।" },
  { q: "ব্যবহারের নিয়ম কোথায় পাব?", a: "প্রতিটি বোতলের সাথে ব্যবহারের বিস্তারিত নির্দেশিকা বা প্রেসক্রিপশন প্রদান করা হবে।" },
  { q: "পরামর্শ নিতে চাইলে?", a: "০১৩৫৪৪৫২১০৮ নম্বরে কল বা WhatsApp করুন।" },
];

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function FacebookIcon({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
    </svg>
  );
}

function OrderButton({ className = "" }: { className?: string }) {
  const { locked, ready } = useBrowserOrder();
  const classes = `flex h-12 w-full items-center justify-center gap-2 rounded-lg btn-cta text-sm font-semibold text-cta-foreground transition-opacity hover:opacity-90 ${className}`;
  if (locked) {
    return (
      <Button aria-label="অর্ডার সম্পন্ন হয়েছে" className={`${classes} px-2 text-xs leading-tight whitespace-normal`} disabled>
        আপনার অর্ডার ইতিমধ্যে গ্রহণ করা হয়েছে
      </Button>
    );
  }
  if (!ready) {
    return <Button aria-label={locked ? "অর্ডার সম্পন্ন হয়েছে" : "এখনই অর্ডার করুন"} className={classes} disabled />;
  }
  return (
    <Button asChild className={classes}>
      <Link to="/checkout"><CreditCard aria-hidden="true" className="size-4" /> এখনই অর্ডার করুন</Link>
    </Button>
  );
}

function ProductPage() {
  useEffect(() => {
    // Short wait so the pixel has set its _fbp cookie for server-side matching.
    const t = setTimeout(() => { void trackMetaEvent("ViewContent"); }, 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="min-h-screen bg-page">
      <div className="topbar-gradient py-1.5 text-center text-xs font-medium text-primary-foreground">
        দিবা রাত্রি আপনাদের সেবায় নিয়োজিত
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-card shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a className="flex items-center gap-2" href="#top">
            <img alt="বিসমিল্লাহ হোমিও চেম্বার লোগো" className="size-11 rounded-full" height="256" src={shopLogo.url} width="256" />
            <span className="leading-tight">
              <span className="block text-lg font-bold text-foreground">বিসমিল্লাহ হোমিও চেম্বার</span>
              <span className="block text-[10px] text-muted-foreground">হোমিওপ্যাথিক অনলাইন শপ ও পরামর্শ কেন্দ্র।</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a className="transition-colors hover:text-primary" href="#top">হোম</a>
            <a className="transition-colors hover:text-primary" href="#ingredients">উপাদান</a>
            <a className="transition-colors hover:text-primary" href="#contact">যোগাযোগ</a>
          </nav>
          <a aria-label="WhatsApp-এ যোগাযোগ" className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary" href={orderLink} rel="noreferrer" target="_blank">
            <WhatsAppIcon className="size-5" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16" id="top">

        <section className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="gallery-card flex items-center justify-center rounded-2xl p-6">
            <img
              alt="কম্বো প্যাকের দুটি ৩০ মি.লি. ড্রপের বোতল"
              className="aspect-square w-full max-w-md object-contain"
              height="1024"
              src={productPhoto.url}
              width="1024"
            />
          </div>

          <div>
            <span className="inline-block rounded-full bg-destructive px-2.5 py-0.5 text-[11px] font-semibold text-destructive-foreground">
              ১৫% ছাড়
            </span>
            <h1 className="mt-3 text-4xl font-bold leading-tight text-foreground">হোমিও কম্বো প্যাক</h1>
            <p className="mt-1 text-xs text-muted-foreground">Combo Pack · ২ × ৩০ মি.লি.</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-primary">৳১৪৫০</span>
              <span className="text-sm text-muted-foreground line-through">৳১৭০০</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              দুটি হোমিওপ্যাথিক কম্বিনেশন ড্রপের একটি সেট। প্রতিটি বোতল ৩০ মি.লি.। উপাদানের তালিকা বোতলের গায়ে
              মুদ্রিত আছে।
            </p>
            <OrderButton className="mt-6" />
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                { icon: Truck, label: "২-৩ দিনে ডেলিভারি" },
                { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
                { icon: ShieldCheck, label: "গোপনীয় ও নিরাপদ ডেলিভারি" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="trust-box flex flex-col items-center gap-1 rounded-lg p-3 text-center text-[11px] font-medium text-foreground">
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                  {label}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">অর্ডার বা পরামর্শের জন্য কল করুন: ০১৩৫৪৪৫২১০৮</p>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="card-soft card-green rounded-xl p-5">
            <h2 className="font-bold text-foreground">প্যাকেজের বৈশিষ্ট্য</h2>
            <ul className="mt-3 space-y-2">
              {packageFeatures.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-foreground">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card-soft card-amber rounded-xl p-5">
            <h2 className="font-bold text-foreground">ব্যবহারের নিয়ম</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              প্রতিটি বোতলের সাথে ব্যবহারের বিস্তারিত নির্দেশিকা বা প্রেসক্রিপশন প্রদান করা হবে।
            </p>
          </div>
          <div className="card-soft card-blue rounded-xl p-5" id="ingredients">
            <h2 className="font-bold text-foreground">উপাদান</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              উপাদানের পূর্ণ তালিকা প্রতিটি বোতলের গায়ে মুদ্রিত আছে।
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="section-title text-xl font-bold text-foreground">গ্রাহকের বাস্তব অভিজ্ঞতা এবং বিস্তারিত</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviewVideos.map((url, i) => (
              <FacebookVideo key={url} url={url} number={i + 1} />
            ))}
          </div>

          <h3 className="mt-8 text-lg font-bold text-foreground">আরও ভিডিও দেখুন</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            নিচের ভিডিওগুলোও দেখে নিতে পারেন।
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {moreVideos.map((url, i) => (
              <FacebookVideo
                key={url}
                url={url}
                number={reviewVideos.length + i + 1}
              />
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="section-title text-xl font-bold text-foreground">পণ্যটি সম্পর্কে বিস্তারিত</h2>
          <p className="mt-2 text-sm text-muted-foreground">অর্ডার করার আগে নিচের তথ্যগুলো দেখে নিন:</p>
          <div className="info-steps mt-4 space-y-3">
            {infoBlocks.map(({ icon: Icon, title, lines }) => (
              <div key={title} className="rounded-xl p-4">
                <h3 className="flex items-center gap-2 font-bold">
                  <Icon aria-hidden="true" className="size-4" /> {title}
                </h3>
                {lines.map((line) => (
                  <p key={line} className="mt-1.5 text-sm text-muted-foreground">{line}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="closing-box mt-4 rounded-xl p-5 text-center">
            <p className="text-sm text-foreground">
              পণ্যটি অর্ডার করতে নিচের বাটনে চাপ দিন। অর্ডারের পর আমরা ফোন করে নিশ্চিত করব।
            </p>
            <OrderButton className="mt-3" />
          </div>
        </section>



        <section className="mt-10">
          <h2 className="section-title text-xl font-bold text-foreground">সাধারণ জিজ্ঞাসা ({faqs.length.toLocaleString("bn-BD")})</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {faqs.map(({ q, a }) => (
              <div key={q} className="faq-card rounded-xl p-4">
                <h3 className="text-sm font-semibold text-foreground">{q}</h3>
                <p className="mt-2 border-t border-border pt-2 text-sm text-muted-foreground">{a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer-dark border-t border-border" id="contact">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold text-foreground">
              <img alt="" className="size-9 rounded-full" height="256" loading="lazy" src={shopLogo.url} width="256" />
              বিসমিল্লাহ হোমিও চেম্বার
            </p>
            <p className="mt-3 text-sm text-muted-foreground">হোমিওপ্যাথিক অনলাইন শপ ও পরামর্শ কেন্দ্র।</p>
            <a
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              href={facebookPageUrl}
              rel="noreferrer"
              target="_blank"
            >
              <FacebookIcon className="size-5 text-facebook" /> আমাদের ফেসবুক পেইজ
            </a>
          </div>
          <div>
            <h2 className="font-bold text-foreground">যোগাযোগ</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Phone className="size-4 text-primary" /> ০১৩৫৪৪৫২১০৮</li>
              <li className="flex items-center gap-2"><Mail className="size-4 text-primary" /> bismillahhomeochamber@gmail.com</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 text-primary" /> গোপালগঞ্জ, কাশিয়ানী উপজেলা কেন্দ্রীয় জামে মসজিদ সংলগ্ন</li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-border px-5 pb-20 pt-4 text-center text-xs text-muted-foreground md:flex-row md:pb-4">
          <p>© ২০২৬ বিসমিল্লাহ হোমিও চেম্বার। সর্বস্বত্ব সংরক্ষিত।</p>
          <Link className="font-medium text-foreground underline-offset-4 hover:underline" to="/privacy">গোপনীয়তা নীতি</Link>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-card px-4 py-2 shadow-lg md:hidden">
<div className="leading-tight">
<div className="text-lg font-bold text-primary">৳১৪৫০</div>
<div className="text-[10px] text-muted-foreground">ক্যাশ অন ডেলিভারি</div>
</div>
<a aria-label="WhatsApp-এ যোগাযোগ" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground" href={orderLink} rel="noreferrer" target="_blank">
  <WhatsAppIcon className="size-6" />
</a>
<OrderButton className="flex-1" />
</div>

<a
        aria-label="WhatsApp-এ যোগাযোগ"
        className="fixed bottom-5 right-5 z-50 hidden size-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg ring-4 ring-whatsapp/20 transition-transform hover:scale-105 md:flex"
        href={orderLink}
        rel="noreferrer"
        target="_blank"
      >
        <WhatsAppIcon className="size-8" />
      </a>
    </div>
  );
}
