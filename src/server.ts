import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { BeatApiClient, BeatApiError, type BeatApiTask, extractOutputUrl } from './client.js';
import { LIVE_PAGE_URL, MODEL_SPECS, SERVER_NAME, SERVER_VERSION, resolveModel } from './config.js';

const httpsUrl = z.string().url().startsWith('https://');
const resolutionEnum = z.enum(["480p","720p","1080p"] as [string, ...string[]]).default("720p");
const ratioEnum = z.enum(["1:1","16:9","9:16","3:2","2:3","auto"] as [string, ...string[]]).optional();

function okJson(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function errJson(err: unknown) {
  if (err instanceof BeatApiError) {
    return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err.message, status_code: err.statusCode, error_code: err.errorCode, docs: LIVE_PAGE_URL }, null, 2) }] };
  }
  return { isError: true, content: [{ type: 'text' as const, text: JSON.stringify({ error: err instanceof Error ? err.message : String(err) }, null, 2) }] };
}

function summarize(task: BeatApiTask) {
  return {
    task_id: task.id,
    status: task.status,
    stage: task.stage,
    model: task.model,
    video_url: extractOutputUrl(task),
    poll_after_seconds: task.poll_after_seconds ?? 8,
    usage: task.usage,
    error: task.error ?? (task.error_message ? { code: task.error_code, message: task.error_message } : null),
  };
}

async function submit(client: BeatApiClient, payload: Record<string, unknown>, wait: boolean, timeout: number) {
  const created = await client.createTask(payload);
  if (!wait) {
    return okJson({ ...summarize(created), next_step: `Call grok_imagine3_get_task with task_id="${created.id}".` });
  }
  return okJson(summarize(await client.pollUntilDone(created.id, timeout)));
}

export function createMcpServer(options?: { apiKey?: string; baseUrl?: string; localUploads?: boolean }): McpServer {
  const client = new BeatApiClient(options);
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });

  server.resource('grok-imagine-3-specs', 'grok-imagine-3://specs', async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(MODEL_SPECS, null, 2) }],
  }));

  const common = {
    model: z.string().optional().describe('Optional BeatAPI model ID override (defaults to grok-imagine-video-1.5).'),
    duration: z.number().int().min(1).max(15).default(8).describe('Duration in whole seconds (1–15).'),
    resolution: resolutionEnum,
    
    
    callback_url: httpsUrl.optional(),
    wait_until_done: z.boolean().default(false),
    timeout_seconds: z.number().int().min(15).max(1800).default(600),
  };

  server.tool(
    'grok_imagine3_text_to_video',
    'Generate a 1–15s video from text via BeatAPI (Grok Imagine 3 watchlist · defaults to live grok-imagine-video-1.5).',
    { prompt: z.string().min(1).max(4096), aspect_ratio: ratioEnum, ...common },
    async (args) => {
      try {
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          
          
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'grok_imagine3_image_to_video',
    'Animate a starting image (and optional end frame) into video via BeatAPI (grok-imagine-video-1.5).',
    {
      prompt: z.string().min(1).max(4096),
      first_frame_url: httpsUrl,
      
      
      ...common,
    },
    async (args) => {
      try {
        const images = [args.first_frame_url];
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          images,
          duration: args.duration,
          resolution: args.resolution,
          
          
          
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );

  server.tool(
    'grok_imagine3_reference_to_video',
    'Generate multi-modal reference video with up to 7 images, 0 videos, and 0 audio files (reference_images (1–7 URLs)) via BeatAPI.',
    {
      prompt: z.string().min(1).max(4096),
      reference_images: z.array(httpsUrl).min(1).max(7).optional(),
      
      
      aspect_ratio: ratioEnum,
      ...common,
    },
    async (args) => {
      try {
        const hasImg = (args.reference_images?.length ?? 0) > 0;
        const hasVid = false;
        const hasAud = false;
        if (!hasImg && !hasVid && !hasAud) {
          throw new BeatApiError('Provide at least one visual reference (reference_images).', 400, 'missing_reference');
        }
        const payload: Record<string, unknown> = {
          model: resolveModel(args.model),
          prompt: args.prompt,
          ...(hasImg ? { reference_images: args.reference_images } : {}),
          
          
          duration: args.duration,
          resolution: args.resolution,
          ...(args.aspect_ratio ? { aspect_ratio: args.aspect_ratio } : {}),
          
          
          ...(args.callback_url ? { callback_url: args.callback_url } : {}),
        };
        return await submit(client, payload, args.wait_until_done, args.timeout_seconds);
      } catch (e) { return errJson(e); }
    },
  );



  server.tool(
    'grok_imagine3_get_task',
    'Check BeatAPI task status and retrieve the final MP4 URL by task_id (optional wait_until_done polling).',
    {
      task_id: z.string().min(1),
      wait_until_done: z.boolean().default(false),
      timeout_seconds: z.number().int().min(15).max(1800).default(600),
    },
    async (args) => {
      try {
        const task = args.wait_until_done ? await client.pollUntilDone(args.task_id, args.timeout_seconds) : await client.getTask(args.task_id);
        return okJson(summarize(task));
      } catch (e) { return errJson(e); }
    },
  );

  if (options?.localUploads !== false) {
    server.tool(
      'grok_imagine3_upload_file',
      'Upload a local image, video, or audio file to BeatAPI POST /v1/files and get back a public HTTPS URL.',
      { file_path: z.string().min(1) },
      async (args) => {
        try { return okJson(await client.uploadFile(args.file_path)); } catch (e) { return errJson(e); }
      },
    );
  }

  server.tool(
    'grok_imagine3_pricing_and_specs',
    'Inspect Grok Imagine 3 watchlist status, live BeatAPI grok-imagine-video-1.5 specs, and verified per-second pricing. Works without an API key.',
    {},
    async () => okJson(MODEL_SPECS),
  );

  return server;
}
