/*
Noir Romance / Glassmorphism
- Background playlist: all songs in order, auto-advance
*/

import { APP, type PlaylistItem } from "@/content/appContent";
import { bundledMusicUrls } from "@/assets/music/bundledMusic";

type TrackState = {
  activeId: string;
  playing: boolean;
  blocked: boolean;
  playlistMode: boolean;
};

type Listener = (s: TrackState) => void;

const KEY = "heartlink.playlist.urls.v1";

function loadUrls(): Record<string, string> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function saveUrls(map: Record<string, string>) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getTrackUrl(t: PlaylistItem): string {
  const urls = typeof window === "undefined" ? {} : loadUrls();
  return (urls[t.id] ?? "").trim() || (bundledMusicUrls[t.id] ?? "");
}

export function setTrackUrl(trackId: string, url: string) {
  const map = loadUrls();
  map[trackId] = url;
  saveUrls(map);
}

function playlistTracks(): PlaylistItem[] {
  return [...APP.playlist];
}

class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private onEndedBound = () => this.handleEnded();
  private musicHeldForVideo = false;
  private wasPlayingBeforeVideo = false;
  private volumeBeforeVideo = 0.75;
  private state: TrackState = {
    activeId: APP.playlist[0].id,
    playing: false,
    blocked: false,
    playlistMode: true,
  };
  private listeners = new Set<Listener>();

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  private emit(next: Partial<TrackState>) {
    this.state = { ...this.state, ...next };
    for (const fn of this.listeners) fn(this.state);
  }

  getState() {
    return this.state;
  }

  /** Pause background music while a video is playing. */
  holdMusicForVideo() {
    if (this.musicHeldForVideo) return;
    this.musicHeldForVideo = true;
    this.wasPlayingBeforeVideo = this.state.playing;
    if (this.audio) {
      this.volumeBeforeVideo = this.audio.volume;
      this.audio.volume = 0;
    }
    if (this.state.playing) {
      this.audio?.pause();
      this.emit({ playing: false });
    }
  }

  /** Resume background music if it was playing before the video started. */
  releaseMusicAfterVideo() {
    if (!this.musicHeldForVideo) return;
    this.musicHeldForVideo = false;
    if (this.audio) {
      this.audio.volume = this.volumeBeforeVideo;
    }
    const shouldResume = this.wasPlayingBeforeVideo;
    this.wasPlayingBeforeVideo = false;
    if (shouldResume) {
      void this.playInternal(this.state.activeId);
    }
  }

  isMusicHeldForVideo() {
    return this.musicHeldForVideo;
  }

  private trackIndex(trackId: string) {
    return playlistTracks().findIndex((t) => t.id === trackId);
  }

  private nextTrackId(currentId: string) {
    const list = playlistTracks();
    const idx = this.trackIndex(currentId);
    if (idx < 0) return list[0]?.id;
    return list[(idx + 1) % list.length]?.id ?? list[0]?.id;
  }

  private detachAudio() {
    if (!this.audio) return;
    this.audio.removeEventListener("ended", this.onEndedBound);
    this.audio.pause();
    this.audio = null;
  }

  private ensureAudio(url: string) {
    if (!this.audio) {
      this.audio = new Audio(url);
      this.audio.loop = false;
      this.audio.volume = 0.75;
      this.audio.preload = "auto";
      this.audio.addEventListener("ended", this.onEndedBound);
    }

    if (this.audio.src !== url) {
      this.audio.pause();
      this.audio.src = url;
      this.audio.load();
    }
  }

  private handleEnded() {
    if (!this.state.playlistMode) {
      this.emit({ playing: false });
      return;
    }
    const nextId = this.nextTrackId(this.state.activeId);
    if (!nextId) {
      this.emit({ playing: false });
      return;
    }
    this.emit({ activeId: nextId });
    this.playInternal(nextId);
  }

  setActive(trackId: string) {
    if (!APP.playlist.find((x) => x.id === trackId)) return;
    this.emit({ activeId: trackId });
  }

  private playInternal(trackId: string) {
    if (this.musicHeldForVideo) {
      this.emit({ playing: false });
      return Promise.reject(new Error("music_held_for_video"));
    }

    const active = APP.playlist.find((x) => x.id === trackId) ?? APP.playlist[0];
    const url = getTrackUrl(active);
    if (!url) {
      this.emit({ playing: false, blocked: true });
      return Promise.reject(new Error("missing_url"));
    }

    this.ensureAudio(url);
    const p = this.audio!.play();
    p.then(() => {
      this.emit({ playing: true, blocked: false, activeId: trackId });
    }).catch(() => {
      this.emit({ playing: false, blocked: true });
    });
    return p;
  }

  play(trackId?: string) {
    if (this.musicHeldForVideo) {
      return Promise.reject(new Error("music_held_for_video"));
    }

    const wasBlocked = this.state.blocked;
    this.emit({ blocked: false, playlistMode: true });
    if (wasBlocked) {
      this.detachAudio();
    }

    if (trackId) this.setActive(trackId);

    return this.playInternal(this.state.activeId);
  }

  pause() {
    this.audio?.pause();
    this.emit({ playing: false });
  }

  toggle(trackId?: string) {
    if (this.state.playing) {
      this.pause();
      return;
    }
    return this.play(trackId);
  }
}

export const audioEngine = new AudioEngine();
