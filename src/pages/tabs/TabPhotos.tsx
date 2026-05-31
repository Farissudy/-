/*
Noir Romance / Glassmorphism
- Photos tab: ❤MY Heart❤ gallery
*/

import { GlassCard } from "@/components/GlassCard";
import { MobileShell } from "@/components/MobileShell";
import { PhotoGallery } from "@/components/PhotoGallery";
import { galleryPhotos } from "@/assets/photos/galleryPhotos";
import { APP } from "@/content/appContent";
import { Image as ImageIcon } from "lucide-react";

const NAMES = APP.names.primary;

export default function TabPhotos() {
  return (
    <MobileShell title={NAMES} subtitle="عالمنا الصغير" wide left={iconBox(<ImageIcon className="h-5 w-5" />)}>
      <div className="text-[20px] font-extrabold">صورك</div>
      <div className="text-[12px] text-muted-foreground">{APP.loverTagline}</div>

      <GlassCard className="mt-3">
        <div className="p-4">
          <div className="font-extrabold">❤ MY Heart ❤</div>
          <div className="pt-1 text-[12px] text-muted-foreground leading-relaxed">
            {galleryPhotos.length} صورة — لحظات من حياتي وأجمل أيامنا
          </div>
        </div>
      </GlassCard>

      <PhotoGallery />
    </MobileShell>
  );
}

function iconBox(node: React.ReactNode) {
  return (
    <div className="grid place-items-center h-10 w-10 rounded-2xl bg-white/5 border border-border text-primary">
      {node}
    </div>
  );
}
