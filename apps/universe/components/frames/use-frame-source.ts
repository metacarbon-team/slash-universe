"use client";

// The signed links a canvas's frames load, from the loadFrame action: once when the page opens,
// again when the draft changes, and in the background before they expire, so a frame that mounts
// later still loads. Frames already running keep the document they started with.

import { useEffect, useState } from "react";
import { loadFrame } from "@/app/app-design/[canvasId]/actions";
import type { FrameSource } from "./prototype-frame";

type State = { source: FrameSource | null; problem: string | null };

const REFRESH = 20 * 60 * 1000;

export function useFrameSource(canvasId: string, version: number | null, revision: string | null): State {
  const [state, setState] = useState<State>({ source: null, problem: null });

  useEffect(() => {
    if (!revision) return;
    let live = true;
    const load = () =>
      loadFrame(canvasId, version).then(
        (result) => {
          if (!live) return;
          if ("problem" in result) setState({ source: null, problem: result.problem });
          else setState({ source: result, problem: null });
        },
        () => live && setState((s) => ({ ...s, problem: s.source ? null : "Couldn't get the prototype's files. Reload the page to try again." })),
      );
    load();
    const timer = setInterval(load, REFRESH);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [canvasId, version, revision]);

  return state;
}
