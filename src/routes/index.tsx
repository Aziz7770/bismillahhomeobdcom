import { CheckCircle, CreditCard, Mail, MapPin, PackageCheck, Phone, ShieldCheck, Truck } from "lucide-react";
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
      { title: "গাইনেকোমাস্টিয়া ফুল কোর্স (Gynecomastia Combo Pack) - কিনুন | বিসমিল্লাহ হোমিও চেম্বার" },
      {
        name: "description",
        content:
          "গাইনেকোমাস্টিয়া (পুরুষের বুকে চর্বি জমা) সমস্যার জন্য বিশেষ কম্বো প্যাক — Gynecomastia Drop + Testo Balance Drop 30X। মূল্য ৳১২০০।",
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
  "বুকের অতিরিক্ত চর্বি কমায়",
  "হরমোন ব্যালেন্স করে",
  "টেস্টোস্টেরন লেভেল বাড়ায়",
  "জার্মানী হোমিওপ্যাথি ঔষধের কম্বিনেশন",
  "সম্পূর্ণ পার্শ্বপ্রতিক্রিয়া মুক্ত",
];

const howItWorks = [
  {
    title: "🔬 হরমোনাল রি-ব্যালেন্স",
    lines: [
      "এটি শরীরে ইস্ট্রোজেনের (স্ত্রী হরমোন) প্রভাব কমিয়ে টেস্টোস্টেরনের মাত্রা বাড়াবে, যা স্তন বৃদ্ধি স্থায়ীভাবে থামিয়ে দেবে।",
    ],
  },
  {
    title: "🔥 লিপো-রিডাকশন (চর্বি ক্ষয়)",
    lines: [
      "বুকের চারপাশে জমে থাকা জেদি চর্বি কোষগুলোকে ভেঙে দ্রুত পুরুষালি শেপে নিয়ে আসবে।",
      "স্তনের নিচে জমে থাকা শক্ত গ্রন্থি বা গ্ল্যান্ডুলার টিস্যুগুলোকে (Glandular Tissue) এই ঔষধটি ভেতর থেকে নরম করে সংকুচিত করে নিয়ে আসবে।",
    ],
  },
  {
    title: "✨ স্কিন টাইটানিং",
    lines: [
      "বুকের চারপাশের জেদি চর্বি গলিয়ে ফেলে এবং ঝুলে যাওয়া চামড়া টানটান (Skin Tightening) করে বুককে একটি সুগঠিত ও চওড়া পুরুষালি শেপ দেবে।",
      "চর্বি কমার পর চামড়া যেন ঝুলে না যায়, বরং টানটান হয়ে মাসল বা পেশির সাথে মিশে যায় তা নিশ্চিত করে।",
    ],
  },
  {
    title: "💪 অভ্যন্তরীণ শক্তি",
    lines: [
      "এই ঔষধ আপনার পুরুষত্বকে আরও সুসংহত করবে।",
      "লিবিডো বুস্টার: এটি প্রাকৃতিকভাবে কামেচ্ছা এবং মানসিক উদ্যম বাড়িয়ে দিবে।",
      "স্ট্যামিনা ও ভাইটালিটি: শারীরিক ক্লান্তি দূর করে আপনাকে আগের চেয়ে অনেক বেশি এনার্জেটিক এবং আত্মবিশ্বাসী করে তুলবে।",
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
  { q: "কীভাবে অর্ডার করব?", a: '"এখনই অর্ডার করুন" বাটনে চাপ দিয়ে চেকআউট পাতায় নাম, ঠিকানা ও ফোন নম্বর দিন।' },
  { q: "ডেলিভারিতে কত দিন লাগে?", a: "সাধারণত ২–৩ দিনের মধ্যে সারা দেশে ডেলিভারি দেওয়া হয়।" },
  { q: "পেমেন্ট কীভাবে করব?", a: "পণ্য হাতে পেয়ে মূল্য পরিশোধ করতে পারবেন (ক্যাশ অন ডেলিভারি)।" },
  { q: "প্যাকেজে কয়টি বোতল থাকে?", a: "দুটি — প্রতিটি ৩০ মি.লি. কম্বিনেশন ড্রপ।" },
  {
    q: "ব্যবহারের নিয়ম কী?",
    a: "প্রতিদিন রাতে হাফ গ্লাস পরিমাণ পানির সাথে প্রত্যেকটা বোতল থেকে ১০ ফোটা করে ওষুধ মিশিয়ে সেবন করতে হবে।",
  },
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
  const classes = `inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-offer px-8 text-sm font-medium text-offer-foreground transition-colors ${className}`;
  if (locked) {
    return (
      <Button
        aria-label="অর্ডার সম্পন্ন হয়েছে"
        className={`${classes} px-2 text-xs leading-tight whitespace-normal`}
        disabled
      >
        <CheckCircle aria-hidden="true" className="size-4" /> আপনার অর্ডার ইতিমধ্যে গ্রহণ করা হয়েছে
      </Button>
    );
  }
  if (!ready) {
    return <Button aria-label={locked ? "অর্ডার সম্পন্ন হয়েছে" : "এখনই অর্ডার করুন"} className={classes} disabled />;
  }
  return (
    <Button asChild className={classes}>
      <Link to="/checkout">
        <CreditCard aria-hidden="true" className="size-4" /> এখনই অর্ডার করুন
      </Link>
    </Button>
  );
}

function ProductPage() {
  useEffect(() => {
    // Short wait so the pixel has set its _fbp cookie for server-side matching.
    const t = setTimeout(() => {
      void trackMetaEvent("ViewContent");
    }, 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="chamber min-h-screen">
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="gradient-primary">
          <div className="container mx-auto flex items-center justify-center px-4 py-1.5 text-xs text-primary-foreground">
            <span>দিবা রাত্রি আপনাদের চিকিৎসা সেবায় নিয়োজিত</span>
          </div>
        </div>
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <a className="flex items-center gap-2" href="#top">
            <img
              alt="বিসমিল্লাহ হোমিও চেম্বার লোগো"
              className="h-10 w-10 rounded-full object-cover"
              height="256"
              src={shopLogo.url}
              width="256"
            />
            <div>
              <p className="text-lg font-bold leading-tight text-foreground">বিসমিল্লাহ হোমিও চেম্বার</p>
              <p className="text-[10px] text-muted-foreground">হোমিওপ্যাথিক অনলাইন শপ ও পরামর্শ কেন্দ্র।</p>
            </div>
          </a>
          <nav className="hidden items-center gap-6 md:flex">
            <a className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary" href="#top">
              হোম
            </a>
            <a
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="#ingredients"
            >
              উপাদান
            </a>
            <a
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="#contact"
            >
              যোগাযোগ
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <a
              aria-label="WhatsApp-এ যোগাযোগ"
              className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary md:hidden"
              href={orderLink}
              rel="noreferrer"
              target="_blank"
            >
              <WhatsAppIcon className="size-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8" id="top">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-secondary">
            <img
              alt="গাইনেকোমাস্টিয়া কম্বো প্যাকের দুটি ড্রপের বোতল"
              className="aspect-square w-full object-cover"
              height="1024"
              src={productPhoto.url}
              width="1024"
            />
          </div>

          <div>
            <span className="inline-block rounded-full bg-offer px-3 py-1 text-xs font-bold text-offer-foreground">
              ১৫% ছাড়
            </span>
            <h1 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">গাইনেকোমাস্টিয়া ফুল কোর্স</h1>
            <p className="text-sm text-muted-foreground">Gynecomastia Combo Pack</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-primary">৳১২০০</span>
              <span className="text-lg text-muted-foreground line-through">৳১৪১২</span>
            </div>
            <p className="mt-4 text-sm text-foreground">
              গাইনেকোমাস্টিয়া (পুরুষের বুকে চর্বি জমা) সমস্যার জন্য বিশেষ কম্বো প্যাক। Gynecomastia Drop + Testo
              Balance Drop 30X। এই ঔষধ আপনার বুকের টিস্যু এবং চর্বির ওপর সরাসরি ৩টি ধাপে কাজ করবে — হরমোনাল
              রি-ব্যালেন্স, লিপো-রিডাকশন ও স্কিন টাইটানিং।
            </p>
            <div className="mt-6">
              <OrderButton />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 text-[11px] text-foreground">
              {[
                { icon: Truck, label: "২-৩ দিনে ডেলিভারি" },
                { icon: PackageCheck, label: "ক্যাশ অন ডেলিভারি" },
                { icon: ShieldCheck, label: "১০০% আসল" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 rounded-lg border border-border bg-secondary/30 p-2 text-center"
                >
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs font-medium text-muted-foreground">
              অর্ডার বা পরামর্শের জন্য কল করুন: ০১৩৫৪৪৫২১০৮
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-semibold text-foreground">উপকারিতা</h2>
            <ul className="mt-3 space-y-2">
              {packageFeatures.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-foreground">
                  <CheckCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-semibold text-foreground">ব্যবহারের নিয়ম</h2>
            <p className="mt-3 text-sm text-foreground">
              প্রতিদিন রাতে হাফ গ্লাস পরিমাণ পানির সাথে প্রত্যেকটা বোতল থেকে ১০ ফোটা করে ওষুধ মিশিয়ে সেবন করতে হবে।
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5" id="ingredients">
            <h2 className="font-semibold text-foreground">উপাদান</h2>
            <p className="mt-3 text-sm text-foreground">
              Gynecomastia: Phytolacca Decandra, Ferrum Metallicum, Thuja Occidentalis। Testo Balance: Lycopodium
              Clavatum, Calcarea Carbonica, Baryta Carbonica।
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-4">
          <h2 className="text-xl font-bold text-foreground">এই ঔষধ কীভাবে কাজ করে?</h2>
          <p className="text-sm text-foreground">
            এই ঔষধ আপনার বুকের টিস্যু এবং চর্বির ওপর সরাসরি <strong>৩টি ধাপে</strong> কাজ করবে:
          </p>
          {howItWorks.map(({ title, lines }) => (
            <div key={title} className="space-y-2 rounded-xl border border-border bg-card p-5">
              <h3 className="font-semibold text-primary">{title}</h3>
              {lines.map((line) => (
                <p key={line} className="text-sm text-foreground">
                  {line}
                </p>
              ))}
            </div>
          ))}

          <div className="space-y-3 rounded-xl border-2 border-primary/30 bg-primary/5 p-5 text-center">
            <p className="text-sm text-foreground">
              হাজারো মানুষ আমাদের এই ঔষধ ব্যবহার করে আজ আত্মবিশ্বাসের সাথে টি-শার্ট পরে বাইরে বের হতে পারছেন এবং একটি
              আত্মবিশ্বাসি জীবন উপভোগ করছেন। আপনিও যদি দ্রুত এই সমস্যা থেকে মুক্তি পেতে চান, তবে দেরি না করে আজই অর্ডার
              করুন।
            </p>
            <OrderButton />
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold text-foreground">গ্রাহকের বাস্তব অভিজ্ঞতা এবং বিস্তারিত</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {reviewVideos.map((url, i) => (
              <div key={url} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <FacebookVideo url={url} number={i + 1} />
              </div>
            ))}
          </div>

          <h3 className="mt-8 text-lg font-bold text-foreground">আরও ভিডিও দেখুন</h3>
          <p className="mt-1 text-sm text-muted-foreground">নিচের ভিডিওগুলোও দেখে নিতে পারেন।</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {moreVideos.map((url, i) => (
              <div key={url} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <FacebookVideo url={url} number={reviewVideos.length + i + 1} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-bold text-foreground">সাধারণ জিজ্ঞাসা ({faqs.length.toLocaleString("bn-BD")})</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {faqs.map(({ q, a }) => (
              <div key={q} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <h3 className="text-sm font-semibold text-foreground">{q}</h3>
                <p className="mt-3 border-t border-border pt-3 text-sm text-foreground">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-card" id="contact">
        <div className="container mx-auto px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <img
                  alt=""
                  className="h-8 w-8 rounded-full object-cover"
                  height="256"
                  loading="lazy"
                  src={shopLogo.url}
                  width="256"
                />
                <span className="text-lg font-bold text-foreground">বিসমিল্লাহ হোমিও চেম্বার</span>
              </div>
              <p className="text-sm text-muted-foreground">হোমিওপ্যাথিক অনলাইন শপ ও পরামর্শ কেন্দ্র।</p>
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
              <h2 className="mb-4 text-sm font-semibold text-foreground">যোগাযোগ</h2>
              <div className="flex flex-col gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-primary" /> ০১৩৫৪৪৫২১০৮
                </span>
                <span className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" /> bismillahhomeochamber@gmail.com
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" /> গোপালগঞ্জ, কাশিয়ানী উপজেলা কেন্দ্রীয় জামে মসজিদ সংলগ্ন
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-1 border-t border-border px-4 pb-20 pt-4 text-center text-xs text-muted-foreground md:pb-4">
          <p>© ২০২৬ বিসমিল্লাহ হোমিও চেম্বার। সর্বস্বত্ব সংরক্ষিত।</p>
          <Link className="font-medium text-foreground underline-offset-4 hover:underline" to="/privacy">
            গোপনীয়তা নীতি
          </Link>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-card px-4 py-2 shadow-lg md:hidden">
        <div className="leading-tight">
          <div className="text-lg font-bold text-primary">৳১২০০</div>
          <div className="text-[10px] text-muted-foreground">ক্যাশ অন ডেলিভারি</div>
        </div>
        <a aria-label="WhatsApp-এ যোগাযোগ" className="shrink-0" href={orderLink} rel="noreferrer" target="_blank">
          <span className="flex size-11 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground">
            <WhatsAppIcon className="size-6" />
          </span>
        </a>
        <OrderButton className="flex-1" />
      </div>

      <a
        aria-label="WhatsApp-এ যোগাযোগ"
        className="fixed bottom-6 right-6 z-50 hidden transition-transform hover:scale-110 md:block"
        href={orderLink}
        rel="noreferrer"
        target="_blank"
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg">
          <WhatsAppIcon className="size-9" />
        </span>
      </a>
    </div>
  );
}
