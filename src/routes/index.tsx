import { ArrowDown, ArrowUpRight, Check, Info, MessageCircle, Package } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

import productPhoto from "@/assets/gynecomastia-combo-product.jpg.asset.json";
import { Button } from "@/components/ui/button";

const orderLink =
  "https://wa.me/8801354452108?text=%E0%A6%86%E0%A6%B8%E0%A6%B8%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%AE%E0%A7%81%20%E0%A6%86%E0%A6%B2%E0%A6%BE%E0%A6%87%E0%A6%95%E0%A7%81%E0%A6%AE%2C%20%E0%A6%8F%E0%A6%87%20%E0%A6%AA%E0%A6%A3%E0%A7%8D%E0%A6%AF%E0%A7%87%E0%A6%B0%20%E0%A6%85%E0%A6%B0%E0%A7%8D%E0%A6%A1%E0%A6%BE%E0%A6%B0%E0%A7%87%E0%A6%B0%20%E0%A6%A4%E0%A6%A5%E0%A7%8D%E0%A6%AF%20%E0%A6%9C%E0%A6%BE%E0%A6%A8%E0%A6%A4%E0%A7%87%20%E0%A6%9A%E0%A6%BE%E0%A6%87%E0%A5%A4";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gynecomastia Combo Pack | Bismillah Homeo Chamber" },
      {
        name: "description",
        content:
          "Gynecomastia Combo Pack-এর প্যাকেজের বিবরণ, লেবেলে উল্লেখিত উপাদান, মূল্য ও যোগাযোগের তথ্য।",
      },
      { property: "og:title", content: "Gynecomastia Combo Pack | Bismillah Homeo Chamber" },
      {
        property: "og:description",
        content:
          "Gynecomastia Combo Pack-এর প্যাকেজের বিবরণ, লেবেলে উল্লেখিত উপাদান, মূল্য ও যোগাযোগের তথ্য।",
      },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  return (
    <main>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <a className="flex items-center gap-3 text-foreground" href="#top">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <Package aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-semibold sm:text-base">Bismillah Homeo Chamber</span>
          </a>
          <nav aria-label="প্রধান নেভিগেশন" className="flex items-center gap-5 text-sm">
            <a className="hidden text-muted-foreground transition-colors hover:text-foreground sm:block" href="#ingredients">
              উপাদান
            </a>
            <a className="text-muted-foreground transition-colors hover:text-foreground" href="#important">
              জরুরি তথ্য
            </a>
            <a aria-label="WhatsApp-এ যোগাযোগ" className="text-primary" href={orderLink} rel="noreferrer" target="_blank">
              <MessageCircle aria-hidden="true" className="size-5" />
            </a>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-2 lg:items-center lg:gap-16" id="top">
        <div className="order-2 lg:order-1">
          <p className="mb-5 flex items-center gap-2 text-sm font-medium text-primary">
            <span className="h-px w-7 bg-primary" /> পণ্যের পরিচিতি
          </p>
          <h1 className="max-w-xl text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            Gynecomastia Combo Pack
          </h1>
          <p className="mt-4 max-w-lg text-base leading-8 text-muted-foreground">
            দুইটি ৩০ মি.লি. হোমিওপ্যাথিক কম্বিনেশন ড্রপের প্যাকেজ। বোতলের লেবেল ও প্যাকেজের তথ্য নিচে দেখুন।
          </p>

          <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-label="পণ্যের প্রকাশিত মূল্য">
            <span className="text-3xl font-semibold text-foreground">৳১,৪৫০</span>
            <span className="text-base text-muted-foreground line-through">৳১,৭০০</span>
            <span className="text-xs text-muted-foreground">পণ্যের পৃষ্ঠায় দেখানো মূল্য</span>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="h-12 rounded-md px-6">
              <a href={orderLink} rel="noreferrer" target="_blank">
                <MessageCircle aria-hidden="true" /> WhatsApp-এ অর্ডার করুন
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <a className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground" href="#ingredients">
              উপাদান দেখুন <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
          <p className="mt-4 max-w-lg text-xs leading-6 text-muted-foreground">
            বর্তমান মূল্য, মজুত, ডেলিভারি ও পেমেন্টের তথ্য অর্ডারের আগে WhatsApp-এ নিশ্চিত করুন।
          </p>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative overflow-hidden rounded-lg border border-border bg-card">
            <div className="absolute left-4 top-4 z-10 rounded-sm bg-background px-3 py-1.5 text-xs font-medium text-foreground">
              কম্বো প্যাক · ২টি বোতল
            </div>
            <img
              alt="Gynecomastia Combo Pack-এর দুটি ৩০ মি.লি. ড্রপের বোতল"
              className="aspect-square w-full object-cover"
              height="1024"
              src={productPhoto.url}
              width="1024"
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>পণ্যের ছবিতে দেখানো প্যাকেজ</span>
            <span>২ × ৩০ মি.লি.</span>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50" aria-labelledby="package-title">
        <div className="mx-auto grid max-w-6xl gap-7 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-[1fr_2fr] md:items-start">
          <div>
            <p className="text-sm font-medium text-primary">প্যাকেজের বিবরণ</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground" id="package-title">প্যাকেটে যা রয়েছে</h2>
          </div>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            <li className="flex gap-3 text-sm leading-7 text-foreground">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
              Gynecomastia Combination Drop — ৩০ মি.লি.
            </li>
            <li className="flex gap-3 text-sm leading-7 text-foreground">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
              Testo Balance Combination Drop — ৩০ মি.লি.
            </li>
            <li className="flex gap-3 text-sm leading-7 text-foreground sm:col-span-2">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
              উভয় বোতলের উপাদানের নাম লেবেলে উল্লেখ রয়েছে।
            </li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16" id="ingredients">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary">লেবেলের তথ্য</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">উপাদানসমূহ</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">পণ্যের পৃষ্ঠায় দেওয়া তালিকা অনুযায়ী:</p>
        </div>
        <div className="mt-7 grid gap-8 border-t border-border pt-6 sm:grid-cols-2 sm:gap-12">
          <div>
            <h3 className="text-base font-semibold text-foreground">Gynecomastia Drop</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Phytolacca Decandra, Ferrum Metallicum, Thuja Occidentalis</p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Testo Balance Drop</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Lycopodium Clavatum, Calcarea Carbonica, Baryta Carbonica</p>
          </div>
        </div>
      </section>

      <section className="border-t border-border" id="important">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 py-10 sm:px-8 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-6 md:py-12">
          <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Info aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">ব্যবহারের আগে</h2>
            <p className="mt-1 max-w-2xl text-sm leading-7 text-muted-foreground">
              এটি পণ্যের পরিচিতি, রোগ নির্ণয় বা চিকিৎসার প্রতিশ্রুতি নয়। ব্যবহারের নির্দেশনা ও উপযোগিতা সম্পর্কে যোগ্য স্বাস্থ্য-পেশাজীবীর পরামর্শ নিন।
            </p>
          </div>
          <Button asChild variant="outline" className="w-fit">
            <a href={orderLink} rel="noreferrer" target="_blank">
              পণ্য সম্পর্কে জিজ্ঞাসা করুন <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border bg-muted">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs leading-6 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>Bismillah Homeo Chamber</span>
          <span>পণ্যের মূল্য ও অর্ডারের তথ্য WhatsApp-এ নিশ্চিত করুন।</span>
        </div>
      </footer>
    </main>
  );
}