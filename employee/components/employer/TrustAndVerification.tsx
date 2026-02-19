"use client";

interface TrustAndVerificationProps {
  employerVerified: boolean;
  language: "en" | "ta" | "hi";
}

const copy = {
  en: { title: "Trust & Verification", employerBadge: "Employer Verified", communityBadge: "Community Verified Workers", antiFraud: "We verify employer and worker profiles to reduce fraud. Report suspicious activity." },
  ta: { title: "நம்பிக்கை மற்றும் சரிபார்ப்பு", employerBadge: "முதலாளி சரிபார்க்கப்பட்டது", communityBadge: "சமூக சரிபார்க்கப்பட்ட தொழிலாளர்கள்", antiFraud: "மோசடியைக் குறைக்க நாங்கள் சரிபார்க்கிறோம்." },
  hi: { title: "विश्वास और सत्यापन", employerBadge: "नियोक्ता सत्यापित", communityBadge: "समुदाय सत्यापित श्रमिक", antiFraud: "धोखाधड़ी कम करने के लिए हम प्रोफाइल सत्यापित करते हैं।" },
};

export function TrustAndVerification({ employerVerified, language }: TrustAndVerificationProps) {
  const t = copy[language];
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
      <p className="text-sm font-medium text-zinc-100">{t.title}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {employerVerified ? (
          <span className="inline-flex items-center rounded-full bg-emerald-950/50 px-2.5 py-0.5 text-xs font-medium text-emerald-400">{t.employerBadge}</span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-500">{t.employerBadge} (pending)</span>
        )}
        <span className="inline-flex items-center rounded-full bg-blue-950/50 px-2.5 py-0.5 text-xs font-medium text-blue-400">{t.communityBadge}</span>
      </div>
      <p className="mt-3 text-xs text-zinc-500">{t.antiFraud}</p>
    </div>
  );
}
