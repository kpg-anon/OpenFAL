import { defineModel } from "./_schema.js";

export default defineModel({
  key: "h3max-i2v",
  id: "minimax/h3-max/image-to-video",
  label: "H3 Max Image-to-Video",
  order: 80,
  blurb: "MiniMax video model. Optional first and last frame, optional soundtrack; 1–15 s output at 480P / 768P / 1080P.",
  docs: "https://fal.ai/models/minimax/h3-max/image-to-video",
  hosting: "partner",

  // fal's schema lists no authorisation requirement for false, unlike Wan 3.0's
  safety: { param: "enable_safety_checker", value: false, kind: "off" },
  note: "Video output. The canvas follows the first frame, or the last frame if only that is given; with neither, the request runs as text-to-video at 16:9. There is no aspect-ratio field. Output can run up to about 0.7 s longer than requested. A soundtrack replaces the generated audio: at least 2 s, at most 15 MB, trimmed or padded to the duration. 1080P is a refinement of a native 768P render. fal's schema does not say enable_safety_checker: false needs authorisation, but whether MiniMax honours it has not been checked against a live run.",

  images: null,
  named: [
    { field: "image_url", label: "first frame", media: "image" },
    { field: "end_image_url", label: "last frame", media: "image" },
    { field: "target_audio_url", label: "soundtrack", media: "audio", maxMB: 15 },
  ],
  output: "video",

  size: { kind: "none" },
  params: ["h3_resolution", "duration", "expansion_mode"],
  overrides: { duration: { min: 1, max: 15 } },
  pricing: { perSecond: { "480P": 0.05, "768P": 0.08, "1080P": 0.16 }, by: "h3_resolution" },

  validate(input) {
    if (input.target_audio_url && input.duration < 2) return "A soundtrack needs a duration of at least 2 s";
  },
});
