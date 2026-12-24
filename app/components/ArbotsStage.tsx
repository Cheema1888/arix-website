"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** The 3D room behind the opening sections. Each child section carries data-beat; the scene follows them. */
export function ArbotsStage({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    import("../lib/arbots-scene")
      .then(({ startScene }) => {
        if (cancelled || !host.current || !canvas.current) return;
        stop = startScene(host.current, canvas.current);
        setState("ready");
      })
      .catch((error) => {
        // No WebGL: the still image stands in and every word on the page still works.
        console.warn("VBot scene unavailable", error);
        if (!cancelled) setState("failed");
      });
    return () => { cancelled = true; stop?.(); };
  }, []);

  return (
    <div className="ab-stage" data-state={state} ref={host}>
      <div className="ab-stage-rail" aria-hidden="true">
        <div className="ab-stage-view"><canvas ref={canvas} /></div>
      </div>
      {children}
    </div>
  );
}
