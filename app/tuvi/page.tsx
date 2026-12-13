import type { Metadata } from "next";
import ZiweiClient from "@/components/ziwei/ZiweiClient";

export const metadata: Metadata = {
  title: "Tử Vi Đẩu Số — Vietnamese Purple Star Astrology",
  description: "Lá số Tử Vi from the Vietnamese lunar calendar (UTC+7): 12 cung, 14 chính tinh, Tứ Hóa, đại hạn, Tràng Sinh and lưu niên.",
};

export default function Page() {
  return <ZiweiClient variant="vn" />;
}
