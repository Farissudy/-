/*
Noir Romance / Glassmorphism
- Music files served from public/music/ (original MP3s, no compression)
- Mapped from Music/ folder titles → playlist IDs in appContent.ts
*/

const base = import.meta.env.BASE_URL;

export const bundledMusicUrls: Record<string, string> = {
  "noor-einy": `${base}music/noor-einy.mp3`, // نور عيني
  "enta-agmal": `${base}music/enta-agmal.mp3`, // انت اجمل
  "bahbak-wehshtiny": `${base}music/bahbak-wehshtiny.mp3`, // بحبك وحشتيني
  "hodn-einik": `${base}music/hodn-einik.mp3`, // حضن عنيكي
  "ya-ghosn-ban": `${base}music/ya-ghosn-ban.mp3`, // يا غصن بان
};
