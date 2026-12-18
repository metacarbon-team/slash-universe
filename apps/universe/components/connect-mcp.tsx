"use client";

// Connect MCP: ways to reach the MCP endpoint. For Claude, as a connector in
// the Claude app, which then follows you to claude.ai, the desktop app and
// Claude Code sessions on your Claude plan; as a prompt Claude Code runs for
// you; or as the two commands, by hand. Any other client that takes a remote
// server with OAuth sign-in (Codex, Cursor, Gemini CLI, …) gets the URL. No
// client has a link a web page can use to add a server in one click, so each
// way ends with signing in to Clerk.
//
// It opens from the account menu in every space's sidebar (ConnectMcpDialog,
// opened by the menu item) and from the empty canvases list (ConnectMcp, with
// its own button).

import { ArrowSquareOut, Sparkle } from "@phosphor-icons/react";
import {
  Button,
  buttonStyles,
  CodeBlock,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogPopup,
  DialogTrigger,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "@slash-universe/internal-app";
import type { ReactNode } from "react";

const CONNECTORS_URL = "https://claude.ai/customize/connectors";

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

function ConnectMcpPopup({ mcpUrl, canCreate }: ConnectMcpProps) {
  const add = `claude mcp add --transport http --scope user slash-universe ${mcpUrl}`;
  const login = "claude mcp login slash-universe";
  const prompt = [
    "Connect me to Slash Universe, our team's review app, over MCP.",
    "",
    `1. Run: ${add}`,
    `2. Run: ${login}`,
    "   It opens my browser so I can sign in with my Slash Universe account. Wait until I say I'm done.",
    "3. Check you can see the slash-universe tools by listing the canvases. If you can't see them yet, tell me to start a new Claude Code session.",
  ].join("\n");

  return (
    <DialogPopup
        title="Connect MCP"
        description={`Your AI client signs in as you. ${canCreate ? "It can list, read, create and archive canvases, build their drafts and publish them as versions for review." : "As a Reviewer, it can list and read canvases."}`}
      >
        <DialogBody>
          <Tabs defaultValue="app">
            <TabList>
              <Tab value="app">Claude app</Tab>
              <Tab value="prompt">Ask Claude</Tab>
              <Tab value="code">Claude Code</Tab>
              <Tab value="other">Other clients</Tab>
            </TabList>

            <TabPanel value="app" className="flex flex-col gap-3 pt-4">
              <Step n={1}>
                In Claude, open Customize › Connectors and choose Add custom connector.
                <a href={CONNECTORS_URL} target="_blank" rel="noreferrer" className={buttonStyles({ variant: "default", size: "sm", className: "mt-2 self-start" })}>
                  Open connectors
                  <ArrowSquareOut />
                </a>
              </Step>
              <Step n={2}>
                Name it Slash Universe and paste this URL. Leave the advanced settings as they are.
                <CodeBlock code={mcpUrl} language="text" className="mt-2" />
              </Step>
              <Step n={3}>Select Add, then Connect, and sign in with your Slash Universe account.</Step>
              <p className="text-body-13 text-secondary">
                It works in claude.ai, the Claude desktop app, and Claude Code signed in with your Claude plan. On a Team or Enterprise plan, an Owner can add it once for
                everyone in Organization settings › Connectors.
              </p>
            </TabPanel>

            <TabPanel value="prompt" className="flex flex-col gap-3 pt-4">
              <p className="text-body-13 text-secondary">Paste this into Claude Code. It adds the server for you, then opens your browser to sign in.</p>
              <CodeBlock code={prompt} language="text" title="Prompt" />
            </TabPanel>

            <TabPanel value="code" className="flex flex-col gap-3 pt-4">
              <p className="text-body-13 text-secondary">Run these in a terminal. The second opens your browser to sign in.</p>
              <CodeBlock code={`${add}\n${login}`} language="shell" title="Terminal" />
              <p className="text-body-13 text-secondary">Then start Claude Code in any folder: slash-universe is there.</p>
            </TabPanel>

            <TabPanel value="other" className="flex flex-col gap-3 pt-4">
              <p className="text-body-13 text-secondary">
                Any client that takes a remote MCP server with OAuth sign-in works, like Codex, Cursor or Gemini CLI.
              </p>
              <Step n={1}>
                Add a remote server, over HTTP, named slash-universe, with this URL.
                <CodeBlock code={mcpUrl} language="text" className="mt-2" />
              </Step>
              <Step n={2}>When the client asks you to sign in, sign in with your Slash Universe account.</Step>
            </TabPanel>
          </Tabs>
        </DialogBody>
        <DialogActions>
          <DialogClose render={<Button>Done</Button>} />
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
