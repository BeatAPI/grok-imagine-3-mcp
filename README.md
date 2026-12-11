<p align="center">
  <img src="assets/banner.svg" alt="Grok Imagine 3 / Grok Imagine MCP Server by BeatAPI" width="100%" />
</p>

# Grok Imagine 3 / Grok Imagine API MCP Server — Claude, Cursor & Windsurf (by BeatAPI)

[![CI](https://github.com/BeatAPI/grok-imagine-3-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/BeatAPI/grok-imagine-3-mcp/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/BeatAPI/grok-imagine-3-mcp?style=flat-square&color=1258ff)](https://github.com/BeatAPI/grok-imagine-3-mcp/releases)
[![Powered by BeatAPI](https://img.shields.io/badge/Powered%20by-BeatAPI-1258ff?style=flat-square)](https://beatapi.io/grok-imagine-video-1.5-api)
[![MCP Compatible](https://img.shields.io/badge/MCP-1.0%20Compatible-22c55e?style=flat-square)](https://modelcontextprotocol.io)
[![Official MCP Registry](https://img.shields.io/badge/Official%20MCP%20Registry-Listed-6366f1?style=flat-square)](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.BeatAPI%2Fgrok-imagine-3-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

**[Connect to Hosted MCP](https://beatapi.io/mcp)** in any Streamable HTTP client with a private Bearer credential, or run this local MCP server for model-specific tools and offline pricing inspection. [Client setup guide](https://docs.beatapi.io/integrations/mcp)

> **Watchlist Notice:** xAI has not published a public Grok Imagine 3 API yet. This repository does not fabricate Grok Imagine 3 specs or pricing: it ships production-tested integrations targeting BeatAPI’s live **Grok Imagine Video 1.5** (`grok-imagine-video-1.5`, 1–15s up to 1080p at **64–69% off fal list**, plus up to 7 reference images) alongside companion **Grok Imagine Image 2.0** (`grok-imagine-image-2.0`, **$0.026/img**, 35% off fal), with `BEATAPI_MODEL` ready for Day-0 switching when Grok Imagine 3 launches.

Production-ready **TypeScript Model Context Protocol (MCP) server** for **Grok Imagine 3 / Grok Imagine** on BeatAPI (`POST /v1/videos/tasks`, default model `grok-imagine-video-1.5`). Supports both **stdio** (Claude Desktop, Claude Code, Cursor, Windsurf, Cline, Glama) and **Streamable HTTP** (`/mcp`) with built-in `Idempotency-Key` protection, local file uploads via `POST /v1/files`, and zero-key offline pricing inspection.

- **Model Page & Docs:** [beatapi.io/grok-imagine-video-1.5-api](https://beatapi.io/grok-imagine-video-1.5-api)
- **Official Launch & SDK 3.8.0 Guide:** [Grok Imagine Video 1.5 API Guide & Pricing on BeatAPI](https://beatapi.io/blog/grok-imagine-video-1-5-api)
- **All BeatAPI Models:** [beatapi.io/models](https://beatapi.io/models)
- **Get a BeatAPI API Key:** [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys)

## Architecture

```mermaid
flowchart LR
  A["Claude / Cursor / Windsurf / Cline"] --> B["BeatAPI Grok Imagine 3 MCP Server"]
  B -->|"Optional local media"| C["POST /v1/files"]
  C -->|"Public HTTPS URL"| B
  B -->|"Idempotency-Key + model=grok-imagine-video-1.5"| D["POST /v1/videos/tasks"]
  D -->|"task_id"| E["Poll GET /v1/tasks/{id} or Webhook"]
  E -->|"succeeded"| F["MP4 Video URL + Usage Receipt"]
  E -->|"failed / moderated"| G["100% Automatic Refund"]
```

## Why Use BeatAPI for Grok Imagine 3?

| Capability | BeatAPI (`grok-imagine-video-1.5`) | Typical Third-Party Wrappers |
| --- | --- | --- |
| **Verified Pay-As-You-Go Rates** | 480p (grok-imagine-video-1.5): **$0.025**/s · 720p (grok-imagine-video-1.5): **$0.05**/s · 1080p (grok-imagine-video-1.5): **$0.09**/s | Often marked up or bundled into expiring credits |
| **Pricing Benchmark** | fal list for 8s clips: $0.64 (480p) · $1.12 (720p) · $2.00 (1080p) — BeatAPI saves 64–69% on video and 35% on Image 2.0 | Opaque credit multipliers |
| **Failed / Moderated Jobs** | **100% automatic refund** to balance | Frequently non-refundable |
| **Idempotency & Retries** | Native `Idempotency-Key` header prevents duplicate charges | Rare or manual |
| **Unified Multi-Model Gateway** | One Bearer key unlocks video, image, audio, and LLM routes on `api.beatapi.io` | Separate keys & schemas per vendor |
| **Zero-Code Day-0 Upgrade** | Override `BEATAPI_MODEL` when next-gen model ID ships | Hardcoded routes require rewrites |

## Verified Live BeatAPI Pricing

| Tier | BeatAPI Rate | Notes |
| --- | --- | --- |
| `480p (grok-imagine-video-1.5)` | **$0.025** / second | $0.20 per 8s clip (69% off fal $0.64) |
| `720p (grok-imagine-video-1.5)` | **$0.05** / second | $0.40 per 8s clip (64% off fal $1.12) |
| `1080p (grok-imagine-video-1.5)` | **$0.09** / second | $0.72 per 8s clip (64% off fal $2.00; max 1 image) |

Failed or moderation-blocked jobs are refunded automatically on BeatAPI. Pay-as-you-go with one Bearer API key across all video, image, audio, and LLM endpoints.

## Available MCP Tools & Resources

| Tool | BeatAPI Endpoint | Description |
| --- | --- | --- |
| `grok_imagine3_text_to_video` | `POST /v1/videos/tasks` | Generate 1–15s video (480p/720p/1080p) from a text prompt. |
| `grok_imagine3_image_to_video` | `POST /v1/videos/tasks` | Animate a `first_frame_url` (and optional `last_frame_url`) into smooth video. |
| `grok_imagine3_reference_to_video` | `POST /v1/videos/tasks` | Reference-guided video generation with up to 7 reference images (`reference_images`). |
| `grok_imagine3_get_task` | `GET /v1/tasks/{task_id}` | Check status, usage receipt, and final MP4 URL (supports `wait_until_done: true`). |
| `grok_imagine3_upload_file` | `POST /v1/files` | Upload local image/video/audio files directly and get back a public HTTPS URL. |
| `grok_imagine3_pricing_and_specs` | *(offline, zero-key)* | Inspect live BeatAPI `grok-imagine-video-1.5` specs, watchlist status, and verified per-second rates. |

- **MCP Resource:** `grok-imagine-3://specs` — machine-readable JSON contract, live model list, and pricing tiers.

## Quick Start

### 1. Claude Desktop / Cursor / Windsurf / Cline (`mcp.json`)

```json
{
  "mcpServers": {
    "grok-imagine-3": {
      "command": "npx",
      "args": ["-y", "github:BeatAPI/grok-imagine-3-mcp"],
      "env": {
        "BEATAPI_API_KEY": "sk-your-beatapi-key"
      }
    }
  }
}
```

### 2. Claude Code CLI

```bash
claude mcp add grok-imagine-3 -e BEATAPI_API_KEY=sk-your-beatapi-key -- npx -y github:BeatAPI/grok-imagine-3-mcp
```

### 3. Run Locally from Source (stdio & Streamable HTTP)

```bash
git clone https://github.com/BeatAPI/grok-imagine-3-mcp.git
cd grok-imagine-3-mcp
npm install && npm test
BEATAPI_API_KEY=sk-your-key npm start            # stdio transport (default)
BEATAPI_API_KEY=sk-your-key npm run start:http   # Streamable HTTP at http://localhost:8000/mcp
```

### 4. Docker (stdio & HTTP)

```bash
docker build -t beatapi-grok-imagine-3-mcp .

# Stdio mode (Claude Desktop / Glama inspection)
docker run --rm -i -e BEATAPI_API_KEY="$BEATAPI_API_KEY" beatapi-grok-imagine-3-mcp

# Streamable HTTP mode (remote gateways)
docker run --rm -p 8000:8000 -e MCP_TRANSPORT=http -e BEATAPI_API_KEY="$BEATAPI_API_KEY" beatapi-grok-imagine-3-mcp
```

## Example Agent Prompts

- *"Call `grok_imagine3_pricing_and_specs` and estimate the exact cost of a 10-second 720p clip on BeatAPI."*
- *"Generate a 8-second 720p 16:9 video of a ceramicist shaping wet clay in warm morning studio light using `grok_imagine3_text_to_video`."*
- *"Upload `./keyframe.png` with `grok_imagine3_upload_file`, then animate it into a cinematic 8-second dolly-in shot via `grok_imagine3_image_to_video`."*
- *"Poll task `tsk_12345` with `grok_imagine3_get_task` (`wait_until_done: true`) and return the final MP4 URL."*

## Production Prompt & Workflow Cookbook (Grok Imagine Video 1.5 / Grok Imagine 3 Watchlist)

Live `grok-imagine-video-1.5` on BeatAPI delivers **64–69% lower pricing than fal** (**$0.20 / $0.40 / $0.72 per 8s clip** at 480p/720p/1080p) alongside companion **Grok Imagine Image 2.0** (`$0.026/img`):

### Recipe 1: High-Volume 8s Social Video Generation at 720p (`$0.40/clip`)
- Default `duration: 8`, `resolution: "720p"`, `aspect_ratio: "9:16"` (64% below fal’s `$1.12`):
  > *"Dynamic low-angle tracking shot following a matte-silver electric coupe accelerating through a rain-slicked neon tunnel at dusk, crisp water spray and lens reflections."*

### Recipe 2: Multi-Reference Continuity (`reference_images`, 1–7 URLs)
- At `480p` or `720p`, supply up to 7 `reference_images` to anchor subjects and locations; at `1080p` (`$0.72/8s`), supply at most 1 image and **omit `aspect_ratio`** when passing a first-frame `images` array.

### Recipe 3: Image-First Storyboarding with `grok-imagine-image-2.0`
- Generate keyframe stills first on `POST /v1/images/tasks` with `model: "grok-imagine-image-2.0"` (**$0.026/img**, 35% off fal), then animate the approved frame on `grok-imagine-video-1.5`.

## Raw BeatAPI REST Equivalent

```bash
curl -sS -X POST "https://api.beatapi.io/v1/videos/tasks" \
  -H "Authorization: Bearer $BEATAPI_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: $(uuidgen)" \
  -d '{
    "model": "grok-imagine-video-1.5",
    "prompt": "Slow tracking shot across misty cedar mountains at sunrise, crisp natural wind ambience.",
    "duration": 8,
    "resolution": "720p",
    "aspect_ratio": "16:9"
  }'
```

## Configuration

| Environment Variable | Default | Purpose |
| --- | --- | --- |
| `BEATAPI_API_KEY` | *(required for generation)* | Bearer key from [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys). `grok_imagine3_pricing_and_specs` works with no key. |
| `BEATAPI_MODEL` | `grok-imagine-video-1.5` | Runtime model override for Day-0 switching (live options: `grok-imagine-video-1.5`). |
| `BEATAPI_BASE_URL` | `https://api.beatapi.io` | BeatAPI gateway base URL. |
| `MCP_TRANSPORT` | `stdio` | Set to `http` (or pass `--http`) to serve Streamable HTTP MCP at `/mcp`. |
| `PORT` | `8000` | HTTP port when running in Streamable HTTP mode. |

## Live Gateway Contract & Practical Notes

- **Gateway Base URL:** `https://api.beatapi.io`
- **Create Task Endpoint:** `POST /v1/videos/tasks`
- **Task Status Endpoint:** `GET /v1/tasks/{task_id}`
- **Media Upload Endpoint:** `POST /v1/files` (raw binary body + exact `Content-Type` + explicit `Content-Length`)
- **Default Live Model:** `grok-imagine-video-1.5` (selectable live models: `grok-imagine-video-1.5`)
- Strict OpenAPI schema (`additionalProperties: false`): supports `duration` (1–15s, default 8), `resolution` (`480p`/`720p`/`1080p`), `aspect_ratio`, `images` (1 first-frame), and `reference_images` (1–7 URLs).
- Do NOT combine `images` with `reference_images`, and omit `aspect_ratio` whenever a first-frame `images` URL is passed.
- At `1080p`, supply at most 1 image; `480p` and `720p` accept up to 7 `reference_images`.
- For still images with the same BeatAPI key, call `grok-imagine-image-2.0` on `POST /v1/images/tasks` at $0.026/img (35% off fal, up to 5 reference images).

## Troubleshooting & HTTP Status Codes

| HTTP Status | Meaning | How to Fix |
| --- | --- | --- |
| `401 Unauthorized` | Missing or invalid `BEATAPI_API_KEY` | Generate or rotate your Bearer key at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys). |
| `402 Payment Required` | Insufficient USD balance for selected tier | Top up your BeatAPI balance; failed jobs are refunded automatically. |
| `413 / 415` | Upload file exceeds size limit or unsupported MIME | Keep images/audio ≤ 50 MB and videos ≤ 100 MB; send raw bytes with exact `Content-Type` & `Content-Length`. |
| `422 Unprocessable Entity` | Parameter outside live model contract | Do not send `aspect_ratio` alongside `images` on `grok-imagine-video-1.5`; verify duration/resolution bounds. |
| `429 Too Many Requests` | Short-term burst rate limit hit | Respect `Retry-After` and reuse the same `Idempotency-Key` when retrying safely. |
| `status: "failed"` | Upstream render or safety check failed | Inspect `task.error.message`; BeatAPI automatically refunds failed tasks. |

## Frequently Asked Questions (FAQ)

### 1. Is Grok Imagine 3 / Grok Imagine officially released yet?
No. xAI (Grok Imagine) has not launched a confirmed public `grok-imagine-3` API endpoint yet. Rather than shipping fake placeholders, this MCP server runs today against BeatAPI’s live **`grok-imagine-video-1.5`** production route and lets you switch on Day 0 via `BEATAPI_MODEL`.

### 2. How much does it cost to run Grok Imagine 3 via BeatAPI?
Live Grok Imagine Video 1.5 on BeatAPI: 480p $0.025/s ($0.20/8s, 69% off fal) · 720p $0.05/s ($0.40/8s, 64% off) · 1080p $0.09/s ($0.72/8s, 64% off); Image 2.0 $0.026/img. There is no monthly seat subscription—you only pay for succeeded output seconds.

### 3. How do I switch models when a new Grok Imagine 3 model ID launches?
Set `BEATAPI_MODEL=<new-model-id>` (or pass the `model` parameter directly in your MCP server). Because BeatAPI normalizes `POST /v1/videos/tasks` and `GET /v1/tasks/{task_id}`, your integration keeps working without rewriting request or polling logic.

### 4. Does this support reference inputs and watermark-free output?
Yes. Live `grok-imagine-video-1.5` accepts up to **7 reference images** (`reference_images (1–7 URLs)`) with resolutions up to **1080p** and clean watermark-free MP4 output.

### 5. Do I get charged if a generation fails or hits content moderation?
No. BeatAPI automatically refunds 100% of the task charge when a job ends in `failed` or `canceled` status, and every `POST` request includes an `Idempotency-Key` to prevent duplicate billing on network retries.

### 6. Can I inspect pricing and specs before adding a BeatAPI API key?
Yes. The MCP server starts cleanly with no API key configured (passing Glama and local MCP inspection), and the read-only `grok_imagine3_pricing_and_specs` tool works offline without credentials.

## Testing

```bash
npm test
```

Runs strict TypeScript compilation (`tsc`) plus an end-to-end stdio JSON-RPC integration test (`initialize`, `tools/list`, and zero-key `grok_imagine3_pricing_and_specs`).

## Related BeatAPI Projects

- **Live BeatAPI Model Page & Playground:** [beatapi.io/grok-imagine-video-1.5-api](https://beatapi.io/grok-imagine-video-1.5-api)
- **Grok Imagine Image 2.0 API ($0.026/img):** [beatapi.io/grok-imagine-image-2.0-api](https://beatapi.io/grok-imagine-image-2.0-api)
- **Grok Imagine Video 1.5 vs Veo 3.1:** [beatapi.io/blog/grok-imagine-video-1-5-vs-veo-3-1](https://beatapi.io/blog/grok-imagine-video-1-5-vs-veo-3-1)
- **Grok API Pricing Overview:** [beatapi.io/blog/grok-api-pricing](https://beatapi.io/blog/grok-api-pricing)
- **All BeatAPI Models:** [beatapi.io/models](https://beatapi.io/models)
- **ComfyUI Custom Nodes:** [BeatAPI/grok-imagine-3-comfyui](https://github.com/BeatAPI/grok-imagine-3-comfyui)
- **n8n Community Node:** [BeatAPI/n8n-nodes-grok-imagine-3](https://github.com/BeatAPI/n8n-nodes-grok-imagine-3)
- **Python / Node.js / cURL Starter Kit:** [BeatAPI/grok-imagine-3-api](https://github.com/BeatAPI/grok-imagine-3-api)
- **BeatAPI CLI & Agent Skill:** [BeatAPI/beatapi-cli](https://github.com/BeatAPI/beatapi-cli) · [BeatAPI/beatapi-skill](https://github.com/BeatAPI/beatapi-skill)

## License

MIT — see [LICENSE](LICENSE).
