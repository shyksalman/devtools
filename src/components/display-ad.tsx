import { AdUnit } from "@/components/ad-unit";
import { adsenseClientId } from "@/lib/adsense";

export function DisplayAd({ placement }: { placement: "banner" | "content" }) {
  if (process.env.DEVTOOLBOX_ADSENSE_ENABLED !== "true") return null;

  const bannerSlot = process.env.DEVTOOLBOX_ADSENSE_BANNER_SLOT;
  const contentSlot = process.env.DEVTOOLBOX_ADSENSE_CONTENT_SLOT;
  if (!bannerSlot || !/^\d+$/.test(bannerSlot) || !contentSlot || !/^\d+$/.test(contentSlot)) {
    return null;
  }

  return <AdUnit client={adsenseClientId} slot={placement === "banner" ? bannerSlot : contentSlot} placement={placement} />;
}
