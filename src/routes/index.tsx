import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FlaskConical,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Wallet,
  Droplets,
  Info,
  MessageCircle,
} from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import productPhoto from "@/assets/gynecomastia-combo-product.jpg.asset.json";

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
    ],
  }),
  component: ProductPage,
});

const packageFeatures = [
  "দুটি ৩০ মি.লি. কম্বিনেশন ড্রপের সেট",
  "উপাদানের তালিকা বোতলের গায়ে মুদ্রিত",
  "সিল করা প্যাকেজিং",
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
      "বোতলের লেবেল ও চিকিৎসকের দেওয়া নির্দেশনা অনুযায়ী ব্যবহার করুন।",
    ],
  },
  {
    icon: Info,
    title: "জরুরি তথ্য",
    lines: [
      "এই পৃষ্ঠার তথ্য কেবল পণ্যের পরিচিতি।",
      "ব্যবহারের আগে একজন রেজিস্টার্ড হোমিও চিকিৎসকের পরামর্শ নিন।",
    ],
  },
];

// Paste YouTube/Facebook embed URLs here (e.g. https://www.youtube.com/embed/VIDEO_ID)
const reviewVideos: string[] = ["", ""];

const faqs = [
  { q: "কীভাবে অর্ডার করব?", a: "\"এখনই অর্ডার করুন\" বাটনে চাপ দিয়ে চেকআউট পাতায় নাম, ঠিকানা ও ফোন নম্বর দিন।" },
  { q: "ডেলিভারিতে কত দিন লাগে?", a: "সাধারণত ২–৩ দিনের মধ্যে সারা দেশে ডেলিভারি দেওয়া হয়।" },
  { q: "পেমেন্ট কীভাবে করব?", a: "পণ্য হাতে পেয়ে মূল্য পরিশোধ করতে পারবেন (ক্যাশ অন ডেলিভারি)।" },
  { q: "প্যাকেজে কয়টি বোতল থাকে?", a: "দুটি — প্রতিটি ৩০ মি.লি. কম্বিনেশন ড্রপ।" },
  { q: "ব্যবহারের নিয়ম কোথায় পাব?", a: "বোতলের লেবেলে দেওয়া আছে; বিস্তারিত জানতে আমাদের ডাক্তারের সাথে কথা বলুন।" },
  { q: "পরামর্শ নিতে চাইলে?", a: "০১৩৫৪৪৫২১০৮ নম্বরে কল বা WhatsApp করুন।" },
];

function OrderButton({ className = "" }: { className?: string }) {
  return (
    <Link
      className={`flex h-11 w-full items-center justify-center gap-2 rounded-md bg-destructive text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 ${className}`}
      to="/checkout"
    >
      <CreditCard aria-hidden="true" className="size-4" /> এখনই অর্ডার করুন
    </Link>
  );
}

function ProductPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary py-1 text-center text-xs text-primary-foreground">
        দিবা রাত্রি আপনাদের সেবায় নিয়োজিত
      </div>

      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <a className="flex items-center gap-2" href="#top">
            <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              বি
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold text-foreground">বিসমিল্লাহ হোমিও চেম্বার</span>
              <span className="block text-[10px] text-muted-foreground">হোমিওপ্যাথিক ঔষধ ও পরামর্শ</span>
            </span>
          </a>
          <nav aria-label="প্রধান নেভিগেশন" className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
            <a className="hover:text-foreground" href="#top">হোম</a>
            <a className="hover:text-foreground" href="#top">সকল ঔষধ</a>
            <a className="hover:text-foreground" href={orderLink} rel="noreferrer" target="_blank">ডাক্তার পরামর্শ</a>
            <a className="hover:text-foreground" href="#contact">আমাদের সম্পর্কে</a>
            <a className="hover:text-foreground" href="#contact">যোগাযোগ</a>
          </nav>
          <a aria-label="অর্ডার করুন" className="text-foreground" href={orderLink} rel="noreferrer" target="_blank">
            <ShoppingCart className="size-5" />
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16" id="top">
        <a className="mt-6 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" href="#top">
          <ArrowLeft className="size-3" /> সকল ঔষধ
        </a>

        <section className="mt-5 grid gap-6 lg:grid-cols-2">
          <div className="flex items-center justify-center rounded-xl border border-border bg-card p-6">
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
            <h1 className="mt-2 text-3xl font-bold text-foreground">হোমিও কম্বো প্যাক</h1>
            <p className="mt-1 text-xs text-muted-foreground">Combo Pack · ২ × ৩০ মি.লি.</p>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-primary">৳১৪৫০</span>
              <span className="text-sm text-muted-foreground line-through">৳১৭০০</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              দুটি হোমিওপ্যাথিক কম্বিনেশন ড্রপের একটি সেট। প্রতিটি বোতল ৩০ মি.লি.। উপাদানের তালিকা বোতলের গায়ে
              মুদ্রিত আছে। ব্যবহারের আগে চিকিৎসকের পরামর্শ নিন।
            </p>
            <OrderButton className="mt-6" />
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                { icon: Truck, label: "২-৩ দিনে ডেলিভারি" },
                { icon: Wallet, label: "ক্যাশ অন ডেলিভারি" },
                { icon: ShieldCheck, label: "১০০% আসল পণ্য" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card p-3 text-center text-[11px] text-foreground">
                  <Icon aria-hidden="true" className="size-4 text-primary" />
                  {label}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">অর্ডার বা পরামর্শের জন্য কল করুন: ০১৩৫৪৪৫২১০৮</p>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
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
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-bold text-foreground">ব্যবহারের নিয়ম</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              বোতলের লেবেলে দেওয়া নির্দেশনা অথবা আপনার চিকিৎসকের পরামর্শ অনুযায়ী সেবন করুন। ব্যবহারের নিয়ম নিয়ে
              প্রশ্ন থাকলে আমাদের সাথে যোগাযোগ করুন।
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5" id="ingredients">
            <h2 className="font-bold text-foreground">উপাদান</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              উপাদানের পূর্ণ তালিকা প্রতিটি বোতলের গায়ে মুদ্রিত আছে।
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-foreground">পণ্যটি সম্পর্কে বিস্তারিত</h2>
          <p className="mt-2 text-sm text-muted-foreground">অর্ডার করার আগে নিচের তথ্যগুলো দেখে নিন:</p>
          <div className="mt-4 space-y-3">
            {infoBlocks.map(({ icon: Icon, title, lines }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-4">
                <h3 className="flex items-center gap-2 font-bold text-primary">
                  <Icon aria-hidden="true" className="size-4" /> {title}
                </h3>
                {lines.map((line) => (
                  <p key={line} className="mt-1.5 text-sm text-muted-foreground">{line}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border-2 border-primary/40 bg-secondary/40 p-4 text-center">
            <p className="text-sm text-foreground">
              পণ্যটি অর্ডার করতে নিচের বাটনে চাপ দিন। অর্ডারের পর আমরা ফোন করে নিশ্চিত করব।
            </p>
            <OrderButton className="mt-3" />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-foreground">ভিডিও</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviewVideos.map((url, i) => (
              <div key={i} className="aspect-video overflow-hidden rounded-xl border border-border bg-card">
                {url ? (
                  <iframe allowFullScreen className="size-full" src={url} title={`ভিডিও ${i + 1}`} />
                ) : (
                  <div className="flex size-full items-center justify-center text-sm text-muted-foreground">ভিডিও শীঘ্রই যুক্ত হবে</div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-foreground">সাধারণ জিজ্ঞাসা ({faqs.length.toLocaleString("bn-BD")})</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {faqs.map(({ q, a }) => (
              <div key={q} className="rounded-xl border border-border bg-card p-4">
                <h3 className="text-sm font-semibold text-foreground">{q}</h3>
                <p className="mt-2 border-t border-border pt-2 text-sm text-muted-foreground">{a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card" id="contact">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold text-foreground">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">বি</span>
              বিসমিল্লাহ হোমিও চেম্বার
            </p>
            <p className="mt-3 text-sm text-muted-foreground">হোমিওপ্যাথিক ঔষধের অনলাইন শপ ও পরামর্শ কেন্দ্র।</p>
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
        <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © ২০২৬ বিসমিল্লাহ হোমিও চেম্বার। সর্বস্বত্ব সংরক্ষিত।
        </p>
      </footer>

      <a
        aria-label="WhatsApp-এ যোগাযোগ"
        className="fixed bottom-5 right-5 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
        href={orderLink}
        rel="noreferrer"
        target="_blank"
      >
        <MessageCircle className="size-6" />
      </a>
    </div>
  );
}
