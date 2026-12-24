"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="ab-brand" href="/arbots" aria-label="ARbots home" onClick={onClick}>
      <Image src="/arbots/logo.svg" alt="" width={138} height={34} unoptimized loading="eager" />
    </Link>
  );
}

export function ArbotsNavigation() {
  const [open, setOpen] = useState(false);
  const onTeam = usePathname() === "/arbots/team";
  const close = () => setOpen(false);

  return (
    <header className="ab-header" data-open={open}>
      <div className="ab-nav">
        <Brand onClick={close} />
        <button className="ab-menu" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="ab-links" onClick={() => setOpen(!open)}><span /><span /></button>
        <nav id="ab-links" aria-label="ARbots">
          <Link href="/arbots#day" onClick={close}>A day with VBot</Link>
          <Link href="/arbots#platform" onClick={close}>Platform</Link>
          <Link href="/arbots#progress" onClick={close}>Progress</Link>
          <Link href="/arbots/team" aria-current={onTeam ? "page" : undefined} onClick={close}>Team</Link>
          <Link className="ab-nav-cta" href="/arbots#pilot" onClick={close}>Join the pilot</Link>
        </nav>
      </div>
    </header>
  );
}

export function ArbotsFooter() {
  return (
    <footer className="ab-footer">
      <div className="ab-shell">
        <div>
          <Brand />
          <p>Care that stays when you can’t.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/arbots#platform">Platform</Link>
          <Link href="/arbots#progress">Progress</Link>
          <Link href="/arbots/team">Team</Link>
          <Link href="/arbots/survey">Survey</Link>
          <Link href="/">ARIX</Link>
          <a href="https://www.linkedin.com/company/arix-solutions/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://www.instagram.com/arbots_/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="mailto:team@arix.pk">team@arix.pk</a>
        </nav>
        <p className="ab-fine">© 2026 ARbots. Amina and her family are an example. Product scenes are renders of the design in development, and app screens show example data.</p>
      </div>
    </footer>
  );
}
