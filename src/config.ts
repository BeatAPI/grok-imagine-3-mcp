export const SERVER_NAME = "beatapi-grok-imagine-3-mcp";
export const SERVER_VERSION = "1.1.0";
export const DEFAULT_BASE_URL = 'https://api.beatapi.io';
export const DEFAULT_MODEL = "grok-imagine-video-1.5";
export const MODEL_ENDPOINT = "/v1/videos/tasks";
export const LIVE_PAGE_URL = "https://beatapi.io/grok-imagine-video-1.5-api";

export const MODEL_SPECS = {
  "displayName": "Grok Imagine 3",
  "status": "watchlist",
  "watchlistNote": "xAI has not published a public Grok Imagine 3 API yet. This repository does not fabricate Grok Imagine 3 specs or pricing: it ships production-tested integrations targeting BeatAPI’s live **Grok Imagine Video 1.5** (`grok-imagine-video-1.5`, 1–15s up to 1080p at **64–69% off fal list**, plus up to 7 reference images) alongside companion **Grok Imagine Image 2.0** (`grok-imagine-image-2.0`, **$0.026/img**, 35% off fal), with `BEATAPI_MODEL` ready for Day-0 switching when Grok Imagine 3 launches.",
  "maker": "xAI (Grok Imagine)",
  "defaultModel": "grok-imagine-video-1.5",
  "supportedLiveModels": [
    "grok-imagine-video-1.5"
  ],
  "endpoint": "POST /v1/videos/tasks",
  "pollEndpoint": "GET /v1/tasks/{task_id}",
  "uploadEndpoint": "POST /v1/files",
  "resolutions": [
    "480p",
    "720p",
    "1080p"
  ],
  "aspectRatios": [
    "1:1",
    "16:9",
    "9:16",
    "3:2",
    "2:3",
    "auto"
  ],
  "duration": {
    "min": 1,
    "max": 15,
    "default": 8
  },
  "maxFrames": 1,
  "refs": {
    "images": 7,
    "videos": 0,
    "audios": 0,
    "audioRequiresVisual": false,
    "citationStyle": "reference_images (1–7 URLs)"
  },
  "pricingSummary": "Live Grok Imagine Video 1.5 on BeatAPI: 480p $0.025/s ($0.20/8s, 69% off fal) · 720p $0.05/s ($0.40/8s, 64% off) · 1080p $0.09/s ($0.72/8s, 64% off); Image 2.0 $0.026/img",
  "pricingTable": [
    {
      "tier": "480p (grok-imagine-video-1.5)",
      "rate": 0.025,
      "note": "$0.20 per 8s clip (69% off fal $0.64)"
    },
    {
      "tier": "720p (grok-imagine-video-1.5)",
      "rate": 0.05,
      "note": "$0.40 per 8s clip (64% off fal $1.12)"
    },
    {
      "tier": "1080p (grok-imagine-video-1.5)",
      "rate": 0.09,
      "note": "$0.72 per 8s clip (64% off fal $2.00; max 1 image)"
    }
  ],
  "livePageUrl": "https://beatapi.io/grok-imagine-video-1.5-api",
  "modelsDirectoryUrl": "https://beatapi.io/models",
  "apiKeysUrl": "https://beatapi.io/dashboard/apikeys"
} as const;

export function resolveBaseUrl(override?: string): string {
  return (override ?? process.env.BEATAPI_BASE_URL ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
}

export function resolveApiKey(override?: string): string | undefined {
  const val = (override ?? process.env.BEATAPI_API_KEY ?? '').trim();
  return val.length > 0 ? val : undefined;
}

export function resolveModel(explicit?: string): string {
  const val = (explicit ?? process.env.BEATAPI_MODEL ?? DEFAULT_MODEL).trim();
  return val.length > 0 ? val : DEFAULT_MODEL;
}
