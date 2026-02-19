# IVR Design - Voice Job Matching

Multilingual voice IVR for the rural job matching platform, designed for low-literacy users and basic feature phones (when used via telephony; in-app uses smartphone voice).

## Flow

### Language
Language is auto-detected from location (Tamil Nadu/Puducherry = Tamil, others = Hindi) or defaults to English.

### User Type Selection
- Press 1 or say "one": Job Seeker
- Press 2 or say "two": Employer
- Say "human", "support", "agent", "help": Fallback to helpline / 108 for emergency

### Job Seeker Flow
1. Register (phone number – in-app user is already logged in)
2. Select job type: Agriculture, Construction, Driving, Domestic work, Farm work, Mason, Plumber, Electrician
3. Select preferred location or village
4. Hear latest nearby job openings from database
5. Option to repeat or connect to employer

### Employer Flow
1. Post a job using voice
2. Specify: job type, wages (Rs), location, number of workers needed
3. Voice confirmation after each input
4. (SMS confirmation – future; requires telephony integration)

### Principles
- Simple language, no technical terms
- Number-based options (1, 2, etc.)
- Offer "repeat" after each step
- Fallback to human support (108 for emergency)
- Short TTS-friendly responses (1–2 sentences)

## Implementation

- **Component**: `components/ivr/IVRVoiceChat.tsx` – Browser TTS (default system voice) + Speech Recognition
- **Entry**: Phone icon in seeker header opens "Voice Job Assistant" modal
- **Data**: Jobs fetched from `/api/jobs` when user selects job seeker (1)

## Telephony (Feature Phones)

For basic phones without internet, integrate with:
- Twilio / Exotel / similar for PSTN
- Map DTMF (1, 2, 3) and voice to the same IVR flow
- Use TTS (e.g. Twilio) for playback
- Store interactions in backend for AI matching
