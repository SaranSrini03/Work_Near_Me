"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, Square } from "lucide-react";

type Lang = "en" | "ta" | "hi" | "kn" | "te" | "ml" | "ko";

type VoiceIntent = "jobs" | "employer" | "profile" | "home" | "repeat" | "human";

interface IVRVoiceChatProps {
  lang: Lang;
  translations: {
    tapToSpeak: string;
    listening: string;
    speaking: string;
  };
  /** When true, first message is "What can I help you with?" instead of full IVR welcome. */
  simpleGreeting?: boolean;
  /** Called when user intent requires navigation or action (e.g. "show jobs" -> jobs). */
  onAction?: (intent: VoiceIntent) => void;
}

interface JobItem {
  id: string;
  title: string;
  wage: number;
  wageUnit: string;
  location: string;
  workType: string;
  employerName: string;
}

const IVR_PROMPTS: Record<Lang, { greeting: string; welcome: string; jobSeeker: string; employer: string; noJobs: string; repeat: string; human: string; openingJobs: string }> = {
  en: {
    greeting: "What can I help you with? Say show me jobs, post a job, or profile.",
    welcome: "What can I help you with? Say show me jobs, post a job, or profile.",
    jobSeeker: "Fetching jobs for you.",
    employer: "To post a job, use our app or website. Say repeat to hear again.",
    noJobs: "No jobs available right now. Check back later.",
    repeat: "Say repeat to hear again.",
    human: "For support, call our helpline or dial 108 for emergency.",
    openingJobs: "Opening jobs for you.",
  },
  ta: {
    greeting: "உங்களுக்கு எதில் உதவ முடியும்? வேலைகள் காட்டு, வேலை வெளியிடு, அல்லது சுயவிவரம் என்று சொல்லுங்கள்.",
    welcome: "உங்களுக்கு எதில் உதவ முடியும்? வேலைகள் காட்டு, வேலை வெளியிடு, அல்லது சுயவிவரம் என்று சொல்லுங்கள்.",
    jobSeeker: "உங்களுக்கான வேலைகளைப் பெறுகிறோம்.",
    employer: "வேலை வெளியிட, எங்கள் ஆப் அல்லது இணையதளத்தைப் பயன்படுத்துங்கள். மீண்டும் கேட்க திரும்பச் சொல்லுங்கள்.",
    noJobs: "இப்போது வேலைகள் இல்லை. பிறகு சரிபார்க்கவும்.",
    repeat: "மீண்டும் கேட்க திரும்பச் சொல்லுங்கள்.",
    human: "ஆதரவுக்கு எங்கள் ஹெல்ப்லைனை அழைக்கவும் அல்லது அவசரத்திற்கு 108 ஐ டயல் செய்யவும்.",
    openingJobs: "உங்களுக்கான வேலைகளைத் திறக்கிறோம்.",
  },
  hi: {
    greeting: "मैं आपकी किस चीज़ में मदद कर सकता हूं? नौकरियां दिखाएं, नौकरी पोस्ट करें, या प्रोफाइल बोलें।",
    welcome: "मैं आपकी किस चीज़ में मदद कर सकता हूं? नौकरियां दिखाएं, नौकरी पोस्ट करें, या प्रोफाइल बोलें।",
    jobSeeker: "आपके लिए नौकरियां ला रहे हैं।",
    employer: "नौकरी पोस्ट करने के लिए हमारा ऐप या वेबसाइट इस्तेमाल करें। फिर सुनने के लिए दोहराएं बोलें।",
    noJobs: "अभी कोई नौकरी नहीं है। बाद में देखें।",
    repeat: "फिर सुनने के लिए दोहराएं बोलें।",
    human: "सहायता के लिए हेल्पलाइन पर कॉल करें या आपातकाल के लिए 108 डायल करें।",
    openingJobs: "आपके लिए नौकरियां खोल रहा हूं।",
  },
  kn: {
    greeting: "ನಿಮಗೆ ಏನಲ್ಲಿ ಸಹಾಯ ಮಾಡಲಿ? ಉದ್ಯೋಗಗಳನ್ನು ತೋರಿಸು, ಉದ್ಯೋಗ ಪೋಸ್ಟ್ ಮಾಡು, ಅಥವಾ ಪ್ರೊಫೈಲ್ ಎಂದು ಹೇಳಿ.",
    welcome: "ನಿಮಗೆ ಏನಲ್ಲಿ ಸಹಾಯ ಮಾಡಲಿ? ಉದ್ಯೋಗಗಳನ್ನು ತೋರಿಸು, ಉದ್ಯೋಗ ಪೋಸ್ಟ್ ಮಾಡು, ಅಥವಾ ಪ್ರೊಫೈಲ್ ಎಂದು ಹೇಳಿ.",
    jobSeeker: "ನಿಮಗಾಗಿ ಉದ್ಯೋಗಗಳನ್ನು ತರುತ್ತಿದ್ದೇವೆ.",
    employer: "ಉದ್ಯೋಗ ಪೋಸ್ಟ್ ಮಾಡಲು ನಮ್ಮ ಆ್ಯಪ್ ಅಥವಾ ವೆಬ್‌ಸೈಟ್ ಬಳಸಿ. ಮತ್ತೆ ಕೇಳಲು ಪುನರಾವರ್ತನೆ ಹೇಳಿ.",
    noJobs: "ಇದೀಗ ಉದ್ಯೋಗಗಳಿಲ್ಲ. ನಂತರ ಪರಿಶೀಲಿಸಿ.",
    repeat: "ಮತ್ತೆ ಕೇಳಲು ಪುನರಾವರ್ತನೆ ಹೇಳಿ.",
    human: "ಸಹಾಯಕ್ಕಾಗಿ ಹೆಲ್‌ಪ್‌ಲೈನ್ ಕರೆ ಮಾಡಿ ಅಥವಾ ತುರ್ತು ಸಂದರ್ಭಕ್ಕೆ 108 ಡಯಲ್ ಮಾಡಿ.",
    openingJobs: "ನಿಮಗಾಗಿ ಉದ್ಯೋಗಗಳನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ.",
  },
  te: {
    greeting: "మీకు ఏమి సహాయం చేయగలను? ఉద్యోగాలు చూపించు, ఉద్యోగం పోస్ట్ చేయి, లేదా ప్రొఫైల్ అని చెప్పండి.",
    welcome: "మీకు ఏమి సహాయం చేయగలను? ఉద్యోగాలు చూపించు, ఉద్యోగం పోస్ట్ చేయి, లేదా ప్రొఫైల్ అని చెప్పండి.",
    jobSeeker: "మీ కోసం ఉద్యోగాలను తెస్తున్నాం.",
    employer: "ఉద్యోగం పోస్ట్ చేయడానికి మా యాప్ లేదా వెబ్‌సైట్ ఉపయోగించండి. మళ్లీ వినడానికి పునరావృతం అని చెప్పండి.",
    noJobs: "ప్రస్తుతం ఉద్యోగాలు లేవు. తర్వాత తనిఖీ చేయండి.",
    repeat: "మళ్లీ వినడానికి పునరావృతం అని చెప్పండి.",
    human: "సహాయం కోసం హెల్ప్‌లైన్ కాల్ చేయండి లేదా ఎమర్జెన్సీకి 108 డయల్ చేయండి.",
    openingJobs: "మీ కోసం ఉద్యోగాలను తెరుస్తున్నాను.",
  },
  ml: {
    greeting: "നിങ്ങൾക്ക് എന്തിൽ സഹായം ആവശ്യമാണ്? ജോലികൾ കാണിക്കുക, ജോലി പോസ്റ്റ് ചെയ്യുക, അല്ലെങ്കിൽ പ്രൊഫൈൽ പറയുക.",
    welcome: "നിങ്ങൾക്ക് എന്തിൽ സഹായം ആവശ്യമാണ്? ജോലികൾ കാണിക്കുക, ജോലി പോസ്റ്റ് ചെയ്യുക, അല്ലെങ്കിൽ പ്രൊഫൈൽ പറയുക.",
    jobSeeker: "നിങ്ങൾക്കായി ജോലികൾ കൊണ്ടുവരുന്നു.",
    employer: "ജോലി പോസ്റ്റ് ചെയ്യാൻ ഞങ്ങളുടെ ആപ്പ് അല്ലെങ്കിൽ വെബ്‌സൈറ്റ് ഉപയോഗിക്കുക. വീണ്ടും കേൾക്കാൻ ആവർത്തനം പറയുക.",
    noJobs: "ഇപ്പോൾ ജോലികൾ ഇല്ല. പിന്നീട് പരിശോധിക്കുക.",
    repeat: "വീണ്ടും കേൾക്കാൻ ആവർത്തനം പറയുക.",
    human: "സഹായത്തിനായി ഹെൽപ്പ്‌ലൈൻ കോൾ ചെയ്യുക അല്ലെങ്കിൽ എമർജൻസിക്ക് 108 ഡയൽ ചെയ്യുക.",
    openingJobs: "നിങ്ങൾക്കായി ജോലികൾ തുറക്കുന്നു.",
  },
  ko: {
    greeting: "무엇을 도와드릴까요? 일자리 보기, 일자리 등록, 프로필을 말씀해 주세요.",
    welcome: "무엇을 도와드릴까요? 일자리 보기, 일자리 등록, 프로필을 말씀해 주세요.",
    jobSeeker: "일자리를 가져오는 중입니다.",
    employer: "일자리 등록은 앱이나 웹사이트를 이용해 주세요. 다시 듣려면 반복을 말씀해 주세요.",
    noJobs: "지금 등록된 일자리가 없습니다. 나중에 다시 확인해 주세요.",
    repeat: "다시 듣려면 반복을 말씀해 주세요.",
    human: "지원이 필요하면 헬프라인으로 전화하시거나 긴급 시 108로 전화해 주세요.",
    openingJobs: "일자리를 열어드립니다.",
  },
};

interface WebSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((e: WebSpeechRecognitionEvent) => void) | null;
}

interface WebSpeechRecognitionEvent extends Event {
  results: Array<Array<{ readonly transcript: string }>>;
}

function getSpeechRecognition() {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  const Ctor = w.webkitSpeechRecognition ?? w.SpeechRecognition ?? w.mozSpeechRecognition ?? w.msSpeechRecognition;
  return Ctor as null | { new (): WebSpeechRecognition };
}

function jobsToSpeech(jobs: JobItem[], lang: Lang): string {
  if (jobs.length === 0) return IVR_PROMPTS[lang].noJobs;
  const unit = (u: string) => (u === "per_hour" ? "per hour" : "per day");
  const parts = jobs.slice(0, 5).map((j) => `${j.title}, Rs ${j.wage} ${unit(j.wageUnit)}, ${j.location}, by ${j.employerName}`);
  return parts.join(". ") + ". " + IVR_PROMPTS[lang].repeat;
}

const LANG_PREFIX: Record<Lang, string> = {
  en: "en",
  ta: "ta",
  hi: "hi",
  kn: "kn",
  te: "te",
  ml: "ml",
  ko: "ko",
};

export function IVRVoiceChat({ lang, translations, simpleGreeting, onAction }: IVRVoiceChatProps) {
  const [status, setStatus] = useState<"idle" | "listening" | "speaking">("idle");
  const [error, setError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<WebSpeechRecognition | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const hasRecognition = getSpeechRecognition() !== null;
    const hasSpeech = typeof window !== "undefined" && "speechSynthesis" in window;
    setSpeechSupported(hasRecognition && hasSpeech);

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const stopAll = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  }, []);

  function speak(text: string, onDone?: () => void, fallbackText?: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) synth.resume();

    const langCode = { en: "en-US", ta: "ta-IN", hi: "hi-IN", kn: "kn-IN", te: "te-IN", ml: "ml-IN", ko: "ko-KR" }[lang] ?? "en-US";
    const prefix = LANG_PREFIX[lang];

    const voices = voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices();
    const matchingVoice = voices.find(
      (v) => v.lang.startsWith(prefix) || v.lang.toLowerCase().includes(prefix)
    );

    let finalText = text;
    let finalLang = langCode;

    if (!matchingVoice && lang !== "en" && fallbackText) {
      finalText = fallbackText;
      finalLang = "en-US";
    }

    const u = new SpeechSynthesisUtterance(finalText);
    u.lang = finalLang;
    u.volume = 1;
    u.rate = 0.95;
    if (matchingVoice) u.voice = matchingVoice;
    u.onend = () => {
      setStatus("idle");
      onDone?.();
    };
    u.onerror = () => {
      setStatus("idle");
      onDone?.();
    };
    setStatus("speaking");
    synth.speak(u);
  }

  function parseIntent(transcript: string): VoiceIntent | null {
    const t = transcript.trim().toLowerCase();
    if (/^(repeat|again|pardon|what|one more time)$/i.test(t)) return "repeat";
    if (/(human|support|agent|help|helpline|108)\b/i.test(t)) return "human";
    if (/\b(jobs?|work|vacancy|vacancies|show me jobs?|find jobs?|see jobs?|job list|open jobs?)\b/i.test(t)) return "jobs";
    if (/\b(employer|post job|hire|post a job|i want to hire)\b/i.test(t)) return "employer";
    if (/\b(profile|my profile|account|settings)\b/i.test(t)) return "profile";
    if (/\b(home|dashboard|main|go back)\b/i.test(t)) return "home";
    return null;
  }

  function startListening() {
    const SpeechRecognitionClass = getSpeechRecognition();
    if (!SpeechRecognitionClass) {
      setError("Use Chrome or Edge for voice");
      return;
    }
    const recognition = new SpeechRecognitionClass();
    const recLang = { en: "en-IN", ta: "ta-IN", hi: "hi-IN", kn: "kn-IN", te: "te-IN", ml: "ml-IN", ko: "ko-KR" }[lang] ?? "en-IN";
    recognition.lang = recLang;
    recognition.continuous = false;
    recognition.interimResults = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => setStatus("listening");
    recognition.onend = () => {
      recognitionRef.current = null;
      setStatus((s) => (s === "listening" ? "idle" : s));
    };
    recognition.onerror = () => {
      recognitionRef.current = null;
      setStatus("idle");
      setError("Could not hear you");
    };
    recognition.onresult = async (event: WebSpeechRecognitionEvent) => {
      const transcript = (event.results[0]?.[0]?.transcript ?? "").trim();
      const intent = parseIntent(transcript || "");

      const fallback = IVR_PROMPTS.en;
      if (intent === "repeat" || (!intent && transcript)) {
        const msg = simpleGreeting ? IVR_PROMPTS[lang].greeting : IVR_PROMPTS[lang].welcome;
        const fb = simpleGreeting ? fallback.greeting : fallback.welcome;
        speak(msg, () => setTimeout(startListening, 400), fb);
        return;
      }
      if (intent === "human") {
        speak(IVR_PROMPTS[lang].human, () => setTimeout(startListening, 400), fallback.human);
        return;
      }
      if (intent === "jobs") {
        speak(IVR_PROMPTS[lang].openingJobs, undefined, fallback.openingJobs);
        onAction?.("jobs");
        return;
      }
      if (intent === "employer") {
        speak(IVR_PROMPTS[lang].employer, () => setTimeout(startListening, 400), fallback.employer);
        return;
      }
      if (intent === "profile") {
        onAction?.("profile");
        return;
      }
      if (intent === "home") {
        onAction?.("home");
        return;
      }

      const msg = simpleGreeting ? IVR_PROMPTS[lang].greeting : IVR_PROMPTS[lang].welcome;
      const fb = simpleGreeting ? IVR_PROMPTS.en.greeting : IVR_PROMPTS.en.welcome;
      speak(msg, () => setTimeout(startListening, 400), fb);
    };

    recognition.start();
  }

  function handleSpeak() {
    setError(null);
    if (status !== "idle" && status !== "speaking") {
      stopAll();
      return;
    }
    if (status === "speaking") {
      window.speechSynthesis?.cancel();
      setStatus("idle");
      return;
    }

    const firstMessage = simpleGreeting ? IVR_PROMPTS[lang].greeting : IVR_PROMPTS[lang].welcome;
    const fallbackMsg = simpleGreeting ? IVR_PROMPTS.en.greeting : IVR_PROMPTS.en.welcome;
    setTimeout(() => {
      speak(firstMessage, () => setTimeout(startListening, 400), fallbackMsg);
    }, 50);
  }

  const statusLabel =
    status === "listening" ? translations.listening : status === "speaking" ? translations.speaking : translations.tapToSpeak;

  return (
    <div className="flex flex-col items-center justify-center gap-6 flex-1">
      {speechSupported ? (
        <button
          type="button"
          onClick={handleSpeak}
          className={`flex items-center justify-center w-24 h-24 rounded-full transition-all duration-200 ${
            status === "listening"
              ? "bg-red-500 hover:bg-red-600 text-white scale-110"
              : "bg-white/90 hover:bg-white shadow-lg text-slate-700 hover:scale-105"
          }`}
        >
          {status === "listening" ? (
            <Square className="h-10 w-10" fill="currentColor" />
          ) : (
            <Mic className="h-10 w-10" />
          )}
        </button>
      ) : (
        <p className="text-sm text-white/80">Use Chrome or Edge</p>
      )}
      <p className="text-sm text-white/90 font-medium">{statusLabel}</p>
      {error && <p className="text-xs text-red-200">{error}</p>}
    </div>
  );
}
