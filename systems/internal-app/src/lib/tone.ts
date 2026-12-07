"use client";

// The status tone of the surface a control sits on, like a danger alert. Button
// and IconButton read it as their default tone, so an alert's buttons match it
// without a prop. A surface in a tone wraps its controls in <ToneContext value="danger">.

import { createContext, useContext } from "react";

export type StatusTone = "info" | "success" | "warning" | "danger";

export const ToneContext = createContext<StatusTone | undefined>(undefined);

/** The tone of the surface around, if it has one. */
export const useSurfaceTone = () => useContext(ToneContext);
