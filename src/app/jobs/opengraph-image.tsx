import { ogSize, renderOg } from "@/lib/og";

export const alt = "Job Rotator job board";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg("Find your next role.", "Job board");
}
