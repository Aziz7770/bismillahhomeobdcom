import { useState } from "react";
import { ExternalLink, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FacebookVideo({ url, number }: { url: string; number: number }) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const embedUrl = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=560&height=315`;

  return (
    <div className="w-full">
      <div className="aspect-video overflow-hidden rounded-lg border border-border bg-card">
        {failed ? (
          <div role="status" className="flex size-full flex-col items-center justify-center gap-3 px-4 text-center text-sm text-muted-foreground">
            <p>ভিডিওটি এই মুহূর্তে পাওয়া যাচ্ছে না।</p>
            <Button variant="outline" size="sm" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>
              <RotateCw aria-hidden="true" /> আবার চেষ্টা করুন
            </Button>
          </div>
        ) : (
          <iframe
            key={attempt}
            className="size-full border-0"
            src={embedUrl}
            title={`ফেসবুক ভিডিও ${number}`}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <Button asChild variant="link" className="mt-2 h-auto px-0 text-sm">
        <a href={url} target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" /> ফেসবুকে ভিডিও দেখুন
        </a>
      </Button>
    </div>
  );
}