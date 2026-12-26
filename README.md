# Samvaad — Multilingual AI Audio & Voice Lab

Built for the **Sarvam AI Year-End Hackathon (Dec 25 – Dec 30, 2026)** — **Beta Testers Track**.

* **Live App:** [samvaad.satyamjain.workers.dev](https://samvaad.satyamjain.workers.dev)
* **GitHub Repo:** [github.com/thesatyamjain/samvaad](https://github.com/thesatyamjain/samvaad)

**Samvaad** (*dialogue / conversation*) turns any spoken or written topic into an expressive, two-host Indian-language audio conversation, translates episodes across 11 Indian languages in one click, exports full episodes as `.wav`, and includes a **Bulbul Voice Stress-Test Lab** for evaluating speakers, pace, pitch, and expressive tags.

## Sarvam AI Products Used
1. **Sarvam 105B** (`/v1/chat/completions`) — Generates structured, natural two-host dialogue scripts with emotion and sound tags.
2. **Token Factory** (`/v2/chat/completions`) — Lets creators switch and compare scriptwriters (`Gemma 4 31B`, `Qwen 3.8 27B`, `GLM 5.3 Flash`, `DeepSeek V4.1 Flash`).
3. **Sarvam Prism** (`/v2/systemone`, `sarvam-prism`) — Calibrated Decisions API that scores generated scripts for naturalness probability, engagement quality, and episode vibe.
4. **Sarvam Translate** (`/translate`, `sarvam-translate:v1`) — Translates generated episodes across 11 Indian languages in real time.
5. **Bulbul TTS** (`/text-to-speech`, `bulbul:v3` / configurable via `SARVAM_TTS_MODEL` for Sarvam's latest TTS model) — Synthesizes multi-speaker expressive audio for each host turn and powers the A/B Voice Lab.
6. **Saaras STT** (`/speech-to-text`, `saaras:v3`) — Lets creators speak their podcast topic or story prompt directly in Indian languages.
7. **Document AI** (`/doc-ai/v1/job/parse`, `sarvam-vision-v1`) — Extracts text from uploaded PDFs, scans, and notes to turn documents into two-host dialogues.

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/thesatyamjain/samvaad.git
   cd samvaad
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   # Add your SARVAM_API_KEY from https://indus.sarvam.ai/key-management
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
