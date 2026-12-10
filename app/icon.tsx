import { ImageResponse } from "next/og";
import BrandMark from "@/components/BrandMark";

// PNG site icon. Google Search needs a raster icon (a multiple of
// 48px) to show your logo next to results instead of a blank globe.
export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<BrandMark size={192} />, { ...size });
}
