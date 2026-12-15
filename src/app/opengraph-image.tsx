import { ogSize, renderOg } from "@/lib/og";

export const alt = "Job Rotator: Connecting Talent with Opportunity";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOg("Connecting Talent with Opportunity.", "Recruitment and workforce rotation");
}
