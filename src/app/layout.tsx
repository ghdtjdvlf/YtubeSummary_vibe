import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YTBrief — YouTube 요약",
  description: "YouTube 링크를 넣으면 AI가 영상을 요약해드립니다",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
