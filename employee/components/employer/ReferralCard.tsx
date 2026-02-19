"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Share2 } from "lucide-react";

type Language = "en" | "ta" | "hi";

const translations = {
  en: { title: "Invite Employers", subtitle: "2 coins per signup" },
  ta: { title: "வேலையடிப்படை அழைக்கவும்", subtitle: "பதிவு செய்ய 2 நாணயங்கள்" },
  hi: { title: "नियोक्ताओं को आमंत्रित करें", subtitle: "साइनअप पर 2 सिक्के" },
};

interface ReferralCardProps {
  language: Language;
}

export function ReferralCard({ language }: ReferralCardProps) {
  const [data, setData] = useState<{
    code: string;
    shareUrl: string;
    referredCount: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/referral", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d && typeof d.code === "string") {
          setData({
            code: d.code,
            shareUrl: typeof d.shareUrl === "string" ? d.shareUrl : "",
            referredCount: typeof d.referredCount === "number" ? d.referredCount : 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  if (!data) return null;

  const t = translations[language];

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-zinc-200">{t.title}</span>
        <span className="text-xs text-zinc-500">{data.referredCount} referred</span>
      </div>
      <p className="text-xs text-zinc-500 mb-3">{t.subtitle}</p>
      <div className="flex items-center gap-2">
        <div className="flex-1 rounded border border-zinc-700 bg-zinc-900/50 px-2 py-1.5 font-mono text-xs text-zinc-100 truncate">
          {data.code}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0 border-zinc-700 text-zinc-400 hover:text-zinc-100"
          onClick={() => navigator.clipboard.writeText(data.shareUrl)}
          title="Copy link"
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0 border-zinc-700 text-zinc-400 hover:text-zinc-100"
          onClick={() => {
            if (navigator.share && data.shareUrl) {
              navigator.share({
                title: "WorkNearMe+ Employer",
                text: "Join WorkNearMe+ for employers. Use my code: " + data.code,
                url: data.shareUrl,
              });
            } else {
              navigator.clipboard.writeText(data.shareUrl);
            }
          }}
          title="Share"
        >
          <Share2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
