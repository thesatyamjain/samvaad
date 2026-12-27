# Samvaad — Expressive Indian-Language AI Audio Studio & Voice Lab

> Built for the **Sarvam AI Year-End Hackathon (Dec 25 – Dec 30, 2026)** · **Beta Testers Track**

[![Live App](https://img.shields.io/badge/Live%20App-samvaad.satyamjain.workers.dev-orange)](https://samvaad.satyamjain.workers.dev)
[![Demo](https://img.shields.io/badge/60s%20Demo-%2Fdemo-blue)](https://samvaad.satyamjain.workers.dev/demo)
[![Sarvam AI](https://img.shields.io/badge/Powered%20by-7%20Sarvam%20AI%20Products-green)](https://docs.sarvam.ai)

**Samvaad** (*dialogue / conversation*) turns any spoken prompt, written topic, PDF, scan, or study notes into an expressive **two-host Indian-language audio conversation**, evaluates the script with calibrated AI scoring, translates episodes across **11 Indian languages** in one click, and exports stitched `.wav` audio — paired with a side-by-side **Voice Lab** built on **Sarvam's latest TTS model**.

| Link | URL |
| :--- | :--- |
| **Landing Page** | [samvaad.satyamjain.workers.dev](https://samvaad.satyamjain.workers.dev) |
| **Full Studio & Voice Lab** | [samvaad.satyamjain.workers.dev/studio](https://samvaad.satyamjain.workers.dev/studio) |
| **60-Second Demo** | [samvaad.satyamjain.workers.dev/demo](https://samvaad.satyamjain.workers.dev/demo) |
| **Checkpoint 2 Recording** | [samvaad.satyamjain.workers.dev/checkpoint2](https://samvaad.satyamjain.workers.dev/checkpoint2) |

---

## Why Samvaad?
Most AI voice tools sound flat and robotic in Indian languages — zero warmth, pacing, or conversational flow. **Samvaad** puts Sarvam AI at the heart of the entire production pipeline so creators, educators, and families can generate, direct, translate, evaluate, and export natural Indian-language audio in seconds.

---

## Architecture Pipeline

```mermaid
flowchart LR
    A["Input<br/>Voice (Saaras v3) · PDF/Doc (Document AI) · Prompt"] --> B["Script Writer<br/>Sarvam 105B · Token Factory"]
    B --> C["Quality Check<br/>Sarvam Prism (/v2/systemone)"]
    C --> D["Director Mode<br/>Inline Edit · Emotion/Sound Tags"]
    D --> E["Localize<br/>Sarvam Translate (11 Languages)"]
    E --> F["Expressive Audio<br/>Sarvam's Latest TTS · Voice Lab A/B · WAV Export"]
```

---

## 7 Sarvam AI Products Used

| # | Product | Endpoint / Model | Role in Samvaad |
| :---: | :--- | :--- | :--- |
| 1 | **Saaras STT** | `/speech-to-text` (`saaras:v3`) | Speak a podcast topic or story prompt in any Indian language. |
| 2 | **Document AI** | `/doc-ai/v1/job/parse` (`sarvam-vision-v1`) | Upload PDFs, scans, or images (plus `.txt`/`.md`) and convert them into dialogue prompts. |
| 3 | **Sarvam 105B** | `/v1/chat/completions` (`sarvam-105b`) | Generates structured, emotion-tagged 2-host dialogue scripts (`reasoning_effort: low` + auto-fallback). |
| 4 | **Token Factory** | `/v2/chat/completions` | Lets creators switch and compare open-weight writers (`Gemma 4 31B`, `Qwen 3.8 27B`, `GLM 5.3 Flash`, `DeepSeek V4.1 Flash`). |
| 5 | **Sarvam Prism** | `/v2/systemone` (`sarvam-prism`) | Calibrated Decisions API scoring Naturalness %, Engagement Quality, and Episode Vibe. |
| 6 | **Sarvam Translate** | `/translate` (`sarvam-translate:v1`) | 1-click localization of generated episodes across **11 Indian languages**. |
| 7 | **Bulbul TTS** | `/text-to-speech` (`SARVAM_TTS_MODEL` — Sarvam's latest TTS model) | Multi-speaker expressive audio synthesis, inline emotion/sound tags, Voice Lab A/B Compare, and `.wav` export. |
| 8 | **Content Studio (Voice Cloning)** | `/voices/clone` | Record or upload a 5–15s reference clip and speak any Indian-language text in your cloned voice. |
| 9 | **Sarvam Dictate** | `/v2/dictate` (`dictate-v1`) | Clean, punctuated voice-to-topic and spoken follow-up dictation (with automatic `saaras:v3` fallback). |

---

## Key Features
* **Landing Page (`/`) & Console (`/studio`):** Plain-English editorial UI with **interactive Nāda-Bindu host mascots** (eye-tracking, blinking, lip-sync, and tap-to-speak) and 1-click sample topics.
* **"Ask the Hosts" (Interactive Mid-Episode Q&A):** Type or speak a follow-up question anytime during playback — the two hosts pause, answer in character using `Sarvam 105B` + Bulbul, and resume seamlessly.
* **Public Article URL Import (`/api/fetch-url`):** Paste any public news or blog link to extract readable text and turn it into an audio conversation.
* **Director Mode:** Edit any dialogue line inline, insert per-turn emotion/sound tags (`<happy>`, `<sad>`, `<angry>`, `<fear>`, `<confused>`, `<whisper>`, `<shout>`, `[LAUGH]`), and re-voice just that turn.
* **Studio Transport Deck:** Gapless 2-turn lookahead pre-fetching, live active-speaker indicator, voiced progress bar, **Prev / Next** turn navigation, and **Copy Script**.
* **Voice Lab (Beta Eval):** Side-by-side **Take A vs Take B** comparison across 13 curated regional persona voices + **Clone Your Voice**, with **Pace** (`0.5x–2.0x`), **Pitch** (`-0.5` to `+0.5`), `request_id` & `warnings` readout, and feedback notes.
* **11 Supported Indian Languages:** Hindi (`hi-IN`), English India (`en-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), Kannada (`kn-IN`), Bengali (`bn-IN`), Marathi (`mr-IN`), Gujarati (`gu-IN`), Malayalam (`ml-IN`), Punjabi (`pa-IN`), and Odia (`od-IN`).
* **Full Episode `.wav` Export:** Client-side PCM WAV stitching joins every host turn into a single downloadable audio file.

---

## Local Setup

1. **Clone & install:**
   ```bash
   git clone https://github.com/thesatyamjain/samvaad.git
   cd samvaad
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Required | Description |
   | :--- | :---: | :--- |
   | `SARVAM_API_KEY` | Yes | Your API key from [Indus Key Management](https://indus.sarvam.ai/key-management). |
   | `SARVAM_TTS_MODEL` | Yes | Server-side secret configuring Sarvam's latest TTS model. |

3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (landing page) or [http://localhost:3000/studio](http://localhost:3000/studio).

---

## Deployment
Deployed on **Cloudflare Workers** using `@opennextjs/cloudflare` with auto-deploy from `main`. All API keys and model identifiers are stored exclusively as Cloudflare Runtime Secrets (never exposed to the client or repository).

## Tech Stack
* **Framework:** Next.js 16 (App Router, Turbopack), React, TypeScript
* **Styling:** Tailwind CSS + custom Ribbon design tokens (`src/app/tokens.css`)
* **Hosting:** Cloudflare Workers (`wrangler.jsonc`, `open-next.config.ts`)
