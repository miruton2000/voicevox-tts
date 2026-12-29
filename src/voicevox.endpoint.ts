import { type HttpRequestor } from "./http.request";
import type { AudioQuery, GetSpeakersParams, PostAudioQueryFromPresetParams, PostAudioQueryParams, PostInitializeSpeakerParams, PostSynthesisParams, Preset, Speaker } from "./voicevox.types";

const asJson = <T>(res: Response) => res.json() as Promise<T>;
const withJson = <T>(json: T) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(json),
});

export const createVoicevoxRouter = (requestor: HttpRequestor) => ({
  audioQuery:
    requestor('/audio_query'),
  audioQueryFromPreset:
    requestor('/audio_query_from_preset'),
  synthesis:
    requestor('/synthesis'),
  initializeSpeaker:
    requestor('/initialize_speaker'),
  presets:
    requestor('/presets'),
  addPreset:
    requestor('/add_preset'),
  updatePreset:
    requestor('/update_preset'),
  speakers:
    requestor('/speakers'),
  version:
    requestor('/version'),
});

type VoicevoxRouter = ReturnType<typeof createVoicevoxRouter>;

//#region API
export const createVoicevoxEndpoint = (router: VoicevoxRouter) => ({
  postAudioQuery: (params: PostAudioQueryParams) => (
    router.audioQuery.post(params)()
    .then(asJson<AudioQuery>)
  ),

  postAudioQueryFromPreset: (params: PostAudioQueryFromPresetParams)=> (
    router.audioQueryFromPreset.post(params)()
    .then(asJson<AudioQuery>)
  ),

  postSynthesis: (params: PostSynthesisParams, body: AudioQuery) => (
    router.synthesis.post(params)(withJson(body))
    .then(res => {
      if (res.body === null) {
        throw new Error('body is null');
      }
      
      return res.body;
    })
  ),

  postInitializeSpeaker: (params: PostInitializeSpeakerParams) => (
    router.initializeSpeaker.post(params)()
    .then(_ => {})
  ),

  getPresets: () => (
    router.presets.get()()
    .then(asJson<Preset[]>)
  ),

  postAddPreset: (body: Preset) => (
    router.addPreset.post()(withJson(body))
    .then(asJson<number>)
  ),

  postUpdatePreset: (body: Preset) => (
    router.updatePreset.post()(withJson(body))
    .then(asJson<number>)
  ),

  getSpeakers: (params: GetSpeakersParams) => (
    router.speakers.get(params)()
    .then(asJson<Speaker[]>)
  ),

  getVersion: () => (
    router.version.get()()
    .then(asJson<string>)
  ),
});

export type VoicevoxEndpoint = ReturnType<typeof createVoicevoxEndpoint>;

//#endregion
