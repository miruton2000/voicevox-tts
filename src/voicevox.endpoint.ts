import { httpRequestor } from "./http.request";
import type { AudioQuery, GetSpeakersParams, PostAudioQueryFromPresetParams, PostAudioQueryParams, PostInitializeSpeakerParams, PostSynthesisParams, Preset, Speaker } from "./voicevox.types";

const asJson = <T>(res: Response) => res.json() as Promise<T>;
const withJson = <T>(json: T) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(json),
});

type HttpClient = ReturnType<ReturnType<typeof httpRequestor>>;

const router = (client: HttpClient) => ({
  audioQuery:
    client('/audio_query'),
  audioQueryFromPreset:
    client('/audio_query_from_preset'),
  synthesis:
    client('/synthesis'),
  initializeSpeaker:
    client('/initialize_speaker'),
  presets:
    client('/presets'),
  addPreset:
    client('/add_preset'),
  updatePreset:
    client('/update_preset'),
  speakers:
    client('/speakers'),
  version:
    client('/version'),
});

type Router = ReturnType<typeof router>;

const endpoint = (router: Router) => ({
  postAudioQuery: (params: PostAudioQueryParams) => (
    router.audioQuery('POST')(params)()
    .then(asJson<AudioQuery>)
  ),

  postAudioQueryFromPreset: (params: PostAudioQueryFromPresetParams)=> (
    router.audioQueryFromPreset('POST')(params)()
    .then(asJson<AudioQuery>)
  ),

  postSynthesis: (params: PostSynthesisParams, body: AudioQuery) => (
    router.synthesis('POST')(params)(withJson(body))
    .then(res => {
      if (res.body === null) {
        throw new Error('body is null');
      }
      
      return res.body;
    })
  ),

  postInitializeSpeaker: (params: PostInitializeSpeakerParams) => (
    router.initializeSpeaker('POST')(params)()
    .then(_ => {})
  ),

  getPresets: () => (
    router.presets('GET')()()
    .then(asJson<Preset[]>)
  ),

  postAddPreset: (body: Preset) => (
    router.addPreset('POST')()(withJson(body))
    .then(asJson<number>)
  ),

  postUpdatePreset: (body: Preset) => (
    router.updatePreset('POST')()(withJson(body))
    .then(asJson<number>)
  ),

  getSpeakers: (params: GetSpeakersParams) => (
    router.speakers('GET')(params)()
    .then(asJson<Speaker[]>)
  ),

  getVersion: () => (
    router.version('GET')()()
    .then(asJson<string>)
  ),
});

//#region API
export const createVoicevoxEndpoint = (baseUrl: string) => {
  const client = httpRequestor(fetch)(baseUrl);
  const voicevoxRouter = router(client);
  return endpoint(voicevoxRouter);
};

export type VoicevoxEndpoint = ReturnType<typeof createVoicevoxEndpoint>;

//#endregion
