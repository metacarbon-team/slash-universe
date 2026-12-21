"use client";

// A logo's downloads, under its preview: the SVG, a PNG 512px tall, and the SVG's code to paste.
// SvgDownloads does the same for any one-color SVG, like Twin's mark.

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
  return <SvgDownloads svg={logoSvg(variant, color)} aspect={variant.width / variant.height} name={name} />;
}

/** Downloads for a standalone SVG whose width is `aspect` times its height. */
export function SvgDownloads({ svg, aspect, name }: { svg: string; aspect: number; name: string }) {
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
      canvas.width = Math.round(aspect * PNG_HEIGHT);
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

/** A file to download as it is, like a raster export. */
export function FileDownload({ href, file, label }: { href: string; file: string; label: string }) {
  return (
    <Button variant="ghost" size="sm" icon={<DownloadSimple />} onClick={() => save(href, file)}>
      {label}
    </Button>
  );
}
