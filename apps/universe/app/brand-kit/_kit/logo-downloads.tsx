"use client";

// A logo's downloads, under its preview: the SVG, a PNG 512px tall, and the SVG's code to paste.

import { useState } from "react";
import { Check, Copy, DownloadSimple } from "@phosphor-icons/react";
import { Button } from "@slash-universe/internal-app";
import { LOGOMARK, LOGOTYPE, logoSvg } from "@/components/slash-logo";

const VARIANTS = { logotype: LOGOTYPE, logomark: LOGOMARK };

/** A PNG's height in pixels: the logotype comes out 1536px wide, the logomark 324px. */
const PNG_HEIGHT = 512;

function save(href: string, file: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = file;
  a.click();
}

export function LogoDownloads({ variant: id, color, name }: { variant: keyof typeof VARIANTS; color: string; name: string }) {
  const variant = VARIANTS[id];
  const svg = logoSvg(variant, color);
  const [copied, setCopied] = useState(false);

  const downloadSvg = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    save(url, `${name}.svg`);
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.height = PNG_HEIGHT;
      canvas.width = Math.round((variant.width / variant.height) * PNG_HEIGHT);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      save(canvas.toDataURL("image/png"), `${name}.png`);
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const copy = async () => {
    await navigator.clipboard.writeText(svg);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="-ml-2 flex flex-wrap items-center gap-1">
      <Button variant="ghost" size="sm" icon={<DownloadSimple />} onClick={downloadSvg}>
        SVG
      </Button>
      <Button variant="ghost" size="sm" icon={<DownloadSimple />} onClick={downloadPng}>
        PNG
      </Button>
      <Button variant="ghost" size="sm" icon={copied ? <Check /> : <Copy />} onClick={copy}>
        {copied ? "Copied" : "Copy SVG"}
      </Button>
    </div>
  );
}
