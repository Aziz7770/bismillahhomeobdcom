import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { canonicalUrl } from "@/lib/meta-policy";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "গোপনীয়তা নীতি | বিসমিল্লাহ হোমিও চেম্বার" },
      {
        name: "description",
        content: "অর্ডারের তথ্য, Meta পরিমাপ, আঞ্চলিক সীমাবদ্ধতা এবং গোপনীয়তা নিয়ন্ত্রণের বিবরণ।",
      },
      { property: "og:title", content: "গোপনীয়তা নীতি | বিসমিল্লাহ হোমিও চেম্বার" },
      {
        property: "og:description",
        content: "অর্ডারের তথ্য, Meta পরিমাপ, আঞ্চলিক সীমাবদ্ধতা এবং গোপনীয়তা নিয়ন্ত্রণের বিবরণ।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: canonicalUrl("/privacy") },
    ],
    links: [{ rel: "canonical", href: canonicalUrl("/privacy") }],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "অর্ডারের তথ্য",
    lines: [
      "অর্ডার করতে দেওয়া নাম, মোবাইল নম্বর, জেলা, থানা/উপজেলা, ঠিকানা ও নোট অর্ডার প্রক্রিয়া এবং ডেলিভারির জন্য ব্যবহৃত হয়।",
      "এই তথ্য ব্যবসায়িক পরিচালকের Telegram অর্ডার চ্যানেলে পাঠানো হয়। Meta-তে গ্রাহকের নাম, ফোন, ঠিকানা, জেলা, থানা বা customer ID ম্যাচিংয়ের জন্য পাঠানো হয় না।",
    ],
  },
  {
    title: "Meta পরিমাপ",
    lines: [
      "অনুমোদিত অঞ্চলে Meta Pixel এবং Conversions API দিয়ে PageView, ViewContent, InitiateCheckout ও Purchase পরিমাপ করা হয়। PageView সার্ভার থেকে পাঠানো হয় না।",
      "অনুমোদিত ইভেন্টে পাতার ঠিকানা, ইভেন্টের সময় ও আইডি, পণ্যের আইডি, ১২০০ টাকার মূল্য, BDT মুদ্রা, IP ঠিকানা, ব্রাউজারের তথ্য এবং উপলব্ধ হলে fbp/fbc যেতে পারে।",
      "এই তথ্য বিজ্ঞাপনের ফলাফল মাপা ও অপটিমাইজেশনের জন্য Meta-তে যায়। Browser এবং server ইভেন্টে একই আইডি ব্যবহার করা হয়, যাতে একই ঘটনা দুইবার গণনা না হয়।",
    ],
  },
  {
    title: "আঞ্চলিক সীমা ও আপনার নিয়ন্ত্রণ",
    lines: [
      "EU/EEA, যুক্তরাজ্য, সুইজারল্যান্ড ও কানাডায় Meta পরিমাপ বন্ধ থাকে। অবস্থান জানা না গেলে, অবস্থান যাচাই ব্যর্থ হলে বা Tor ব্যবহার করলেও পরিমাপ বন্ধ থাকে।",
      "ব্রাউজারে Global Privacy Control চালু থাকলে সব অঞ্চলে Meta Pixel ও Conversions API বন্ধ থাকে। এটি চালু করা হলে এই পছন্দ নতুন ইভেন্টেই প্রযোজ্য হয়; আগে পাঠানো ইভেন্ট পুনরায় পাঠানো হয় না।",
      "গোপনীয়তা সংক্রান্ত প্রশ্নের জন্য bismillahhomeochamber@gmail.com-এ যোগাযোগ করুন।",
    ],
  },
];

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Link className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" to="/">
          <ArrowLeft className="size-3" /> পণ্যের পাতায় ফিরুন
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">গোপনীয়তা নীতি</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          আপনার তথ্য কীভাবে ব্যবহৃত হয় এবং কোন পরিস্থিতিতে বিজ্ঞাপন পরিমাপ বন্ধ থাকে তা নিচে ব্যাখ্যা করা হলো।
        </p>
        <div className="mt-6 space-y-4">
          {sections.map((section) => (
            <section className="rounded-xl border border-border bg-card p-6" key={section.title}>
              <h2 className="text-lg font-bold text-foreground">{section.title}</h2>
              {section.lines.map((line) => (
                <p className="mt-3 text-sm leading-6 text-muted-foreground" key={line}>
                  {line}
                </p>
              ))}
            </section>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">সর্বশেষ হালনাগাদ: ৬ ডিসেম্বর ২০২৬</p>
      </main>
    </div>
  );
}
