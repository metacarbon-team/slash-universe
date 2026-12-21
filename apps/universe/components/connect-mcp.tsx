"use client";

// Connect MCP: one way for any client that takes a remote MCP server with
// OAuth sign-in (Claude, Claude Code, Codex, Cursor, Gemini CLI, …). A short
// manual with the URL, and a button that copies a detailed prompt: pasted into
// an agent, it adds the server and starts the sign-in itself; a chat app
// answers with the steps for that app. No client has a link a web page can use
// to add a server in one click, so each way ends with signing in to Clerk.
//
// It opens from the account menu in every space's sidebar (ConnectMcpDialog,
// opened by the menu item) and from the empty canvases list (ConnectMcp, with
// its own button).

import { Check, Copy, Sparkle } from "@phosphor-icons/react";
import { Button, CodeBlock, Dialog, DialogActions, DialogBody, DialogClose, DialogPopup, DialogTrigger } from "@slash-universe/internal-app";
import { useEffect, useState, type ReactNode } from "react";

type ConnectMcpProps = {
  /** This deployment's MCP endpoint, as the person reached the page. */
  mcpUrl: string;
  /** Builders and up: the client can create and change canvases, not only read them. */
  canCreate: boolean;
};

/** A button that opens the dialog, for the empty canvases list. */
export function ConnectMcp({ variant = "default", ...props }: ConnectMcpProps & { variant?: "default" | "cta" }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant={variant} icon={<Sparkle />}>Connect MCP</Button>} />
      <ConnectMcpPopup {...props} />
    </Dialog>
  );
}

/** The dialog alone, opened from elsewhere, like the account menu. */
export function ConnectMcpDialog({ open, onOpenChange, ...props }: ConnectMcpProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ConnectMcpPopup {...props} />
    </Dialog>
  );
}

/**
 * The server's name in the client. Production's is slash-universe; a local run or a preview gets
 * its own, so adding one doesn't clash with the connector people already have.
 */
function serverName(mcpUrl: string) {
  let host = "";
  try {
    host = new URL(mcpUrl).hostname;
  } catch {
    return "slash-universe";
  }
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return "slash-universe-local";
  if (host.endsWith(".vercel.app")) return "slash-universe-preview";
  return "slash-universe";
}

/** What the copy button puts on the clipboard: enough for an agent to connect itself, in any client. */
function setupPrompt(mcpUrl: string, name: string) {
  return [
    "Connect yourself to Slash Universe, our team's review app, over MCP.",
    "",
    "Server",
    `- Name: ${name}`,
    `- URL: ${mcpUrl}`,
    "- Transport: Streamable HTTP (a remote server, not a local command).",
    "- Sign-in: OAuth. There's no API key or token to paste: the server points to its sign-in through its OAuth metadata, and your client handles the rest.",
    "",
    "Steps",
    `1. Add the server the way your client adds remote MCP servers: its CLI or its config file. If a server named ${name} is already there with a different URL, don't change it: tell me and suggest another name.`,
    `   In Claude Code, that's: claude mcp add --transport http --scope user ${name} ${mcpUrl}`,
    `2. Start the sign-in for the server you added in step 1, by the name you gave it (in Claude Code: claude mcp login ${name}). It opens my browser, where I sign in with my Slash Universe account. Wait until I say I'm done.`,
    "3. Check that it works by listing the canvases with its tools. If you can't see the tools yet, tell me to start a new session.",
    "",
    "If you can't add servers yourself, like in a chat app, tell me where to add a custom connector in your app's settings, with the name and URL above.",
  ].join("\n");
}

/** Copy to the clipboard, with the older way when the Clipboard API is refused. True when it worked. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }
}

function ConnectMcpPopup({ mcpUrl, canCreate }: ConnectMcpProps) {
  const name = serverName(mcpUrl);
  const prompt = setupPrompt(mcpUrl, name);
  // A failed copy shows the prompt in the dialog instead, to copy by hand.
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (copy !== "copied") return;
    const timer = setTimeout(() => setCopy("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  return (
    <DialogPopup
      title="Connect MCP"
      description={`Your AI client signs in as you. ${canCreate ? "It can list, read, create and archive canvases, build their drafts and publish them as versions for review." : "As a Reviewer, it can list and read canvases."}`}
    >
      <DialogBody className="flex flex-col gap-3">
        <Step n={1}>
          In your AI client, add a remote MCP server named {name} with this URL.
          <CodeBlock code={mcpUrl} language="text" className="mt-2" />
        </Step>
        <Step n={2}>When it asks, sign in with your Slash Universe account.</Step>
        <Step n={3}>Start a new session. Its Slash Universe tools are there.</Step>
        <p className="text-body-13 text-secondary">
          Any client that takes a remote server with OAuth sign-in works, like Claude, Claude Code, Codex, Cursor or Gemini CLI. In Claude, it&apos;s Customize › Connectors ›
          Add custom connector. Or copy the setup prompt into an agent, and it connects itself.
        </p>
        {copy === "failed" ? <CodeBlock code={prompt} language="text" title="Couldn't copy it. Select the setup prompt here instead." /> : null}
      </DialogBody>
      <DialogActions>
        <DialogClose render={<Button>Done</Button>} />
        <Button variant="cta" icon={copy === "copied" ? <Check /> : <Copy />} onClick={() => copyText(prompt).then((ok) => setCopy(ok ? "copied" : "failed"))}>
          {copy === "copied" ? "Copied" : "Copy setup prompt"}
        </Button>
      </DialogActions>
    </DialogPopup>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-icon-md shrink-0 items-center justify-center text-label-13-medium text-tertiary tabular-nums">{n}</span>
      <div className="flex min-w-0 flex-1 flex-col text-body-14">{children}</div>
    </div>
  );
}
