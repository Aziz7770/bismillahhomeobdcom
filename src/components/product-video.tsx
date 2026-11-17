import { useState } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProductVideo({ url, number }: { url: string; number: number }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  return (
    <div className="aspect-video overflow-hidden rounded-xl border border-border bg-card">
      {failed ? (
        <div role="status" className="flex size-full flex-col items-center justify-center gap-3 px-4 text-center text-sm text-muted-foreground">
          <AlertCircle aria-hidden="true" className="size-6" />
          <p>ভিডিওটি এই মুহূর্তে পাওয়া যাচ্ছে না।</p>
          <Button variant="outline" size="sm" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>
            <RotateCw aria-hidden="true" /> আবার চেষ্টা করুন
          </Button>
        </div>
      ) : (
        <video
          key={attempt}
          className="size-full bg-foreground object-contain"
          controls
          controlsList="nodownload"
          playsInline
          preload="metadata"
          src={url}
          title={`ভিডিও ${number}`}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}