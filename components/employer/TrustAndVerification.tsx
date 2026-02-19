"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TrustAndVerificationProps {
  employerVerified: boolean;
  language: "en" | "ta" | "hi";
}

const copy = {
  en: {
    title: "Trust & Verification",
    employerBadge: "Employer Verified",
    communityBadge: "Community Verified Workers",
    antiFraud: "We verify employer and worker profiles to reduce fraud. Report suspicious activity.",
  },
  ta: {
    title: "நம்பிக்கை மற்றும் சரிபார்ப்பு",
    employerBadge: "முதலாளி சரிபார்க்கப்பட்டது",
    communityBadge: "சமூக சரிபார்க்கப்பட்ட தொழிலாளர்கள்",
    antiFraud: "மோசடியைக் குறைக்க நாங்கள் சரிபார்க்கிறோம். சந்தேக நடவடிக்கையை புகாரளிக்கவும்.",
  },
  hi: {
    title: "विश्वास और सत्यापन",
    employerBadge: "नियोक्ता सत्यापित",
    communityBadge: "समुदाय सत्यापित श्रमिक",
    antiFraud: "धोखाधड़ी कम करने के लिए हम प्रोफाइल सत्यापित करते हैं। संदिग्ध गतिविधि की रिपोर्ट करें।",
  },
};

export function TrustAndVerification({
  employerVerified,
  language,
}: TrustAndVerificationProps) {
  const t = copy[language];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {employerVerified ? (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
              {t.employerBadge}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
              {t.employerBadge} (pending)
            </span>
          )}
          <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            {t.communityBadge}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{t.antiFraud}</p>
      </CardContent>
    </Card>
  );
}
