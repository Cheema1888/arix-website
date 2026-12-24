import type { Metadata } from "next";
import { Noto_Nastaliq_Urdu } from "next/font/google";
import { ArbotsFooter, ArbotsNavigation } from "../components/ArbotsChrome";
import "./arbots.css";

const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], weight: "400", preload: false });

const title = "ARbots | Care that stays when you can’t";
const description = "The home care platform for an aging world. VBot is an AI companion that lives in your parent's room. It talks with them, keeps their medicines on time, checks on a fall and keeps the whole family close through one app.";
const image = { url: "/arbots-og.jpg", width: 1200, height: 630, alt: "VBot, a small white companion robot with bright blue eyes, under a lit ARbots sign" };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  // Named here because the ARIX icons in the root layout win over icon files alone.
  icons: { icon: "/arbots/icon.png", shortcut: "/arbots/icon.png", apple: "/arbots/apple-icon.png" },
  openGraph: { title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default function ArbotsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className={`arbots-site ${nastaliq.variable}`}><ArbotsNavigation />{children}<ArbotsFooter /></div>;
}
