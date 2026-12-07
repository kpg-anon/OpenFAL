import { defineModel } from "./_schema.js";

export default defineModel({
  key: "h3max-r2v",
  id: "minimax/h3-max/reference-to-video",
  label: "H3 Max Reference-to-Video",
  order: 90,
  blurb: "MiniMax video model. Up to 9 reference images, 3 videos and 3 audio clips, plus optional first / middle / last frames; 1–15 s output.",
  docs: "https://fal.ai/models/minimax/h3-max/reference-to-video",
  hosting: "partner",

  // fal's schema lists no authorisation requirement for false, unlike Wan 3.0's
  safety: { param: "enable_safety_checker", value: false, kind: "off" },
  note: "Video output. Refer to references by type and slot order in the prompt: \"Image 1 is the woman, Image 2 is her dog\", \"Video 1\", \"Audio 1\". Reference images 2:5 to 5:2; reference videos and audio clips 2–15 s each and 15 s combined. A middle frame needs both first and last frames and 480P or 768P. A soundtrack cannot be combined with reference audio. Each request includes 4,096 reference tokens; beyond that fal bills $0.02 per 1,000, and frames count too. The cost line estimates those tokens from fal's published examples. fal's schema does not say enable_safety_checker: false needs authorisation, but whether MiniMax honours it has not been checked against a live run.",

  // the endpoint takes 9 images, 3 videos and 3 audio clips, 12 files in all; the UI grid holds 9 of any mix
  images: { min: 0, max: 9, field: "reference_image_urls" },
  videos: { max: 3, field: "reference_video_urls" },
  audios: { max: 3, field: "reference_audio_urls" },
  slots: 9,
  named: [
    { field: "image_url", label: "first frame", media: "image" },
    { field: "middle_image_url", label: "middle frame", media: "image" },
    { field: "end_image_url", label: "last frame", media: "image" },
    { field: "target_audio_url", label: "soundtrack", media: "audio", maxMB: 15 },
  ],
  output: "video",

  size: { kind: "aspect", options: ["adaptive", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"], default: "adaptive" },
  params: ["h3_resolution", "duration", "middle_frame_time", "expansion_mode"],
  overrides: { duration: { min: 1, max: 15 } },
  pricing: {
    perSecond: { "480P": 0.05, "768P": 0.08, "1080P": 0.16 }, by: "h3_resolution",
    refTokens: { included: 4096, perThousand: 0.02 },
  },

  validate(input) {
    if (input.middle_image_url) {
      if (!input.image_url || !input.end_image_url) return "A middle frame needs both a first and a last frame";
      if (input.resolution === "1080P") return "A middle frame needs 480P or 768P, not 1080P";
      if (input.middle_frame_time >= input.duration) {
        return `The middle frame time (${input.middle_frame_time} s) must be before the end of the video (${input.duration} s)`;
      }
    }
    if (input.target_audio_url) {
      if (input.reference_audio_urls?.length) return "A soundtrack cannot be combined with reference audio clips";
      if (input.duration < 2) return "A soundtrack needs a duration of at least 2 s";
    }
  },
});
