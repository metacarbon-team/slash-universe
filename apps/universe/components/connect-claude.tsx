"use client";

// Connect Claude: three ways to reach the MCP endpoint. As a connector in the
// Claude app, which then follows you to claude.ai, the desktop app and Claude
// Code sessions on your Claude plan; as a prompt Claude Code runs for you; or
// as the two commands, by hand. Claude has no link a web page can use to add a
// server in one click, so each one ends with signing in to Clerk.
//
// It opens from the account menu in every space's sidebar (ConnectClaudeDialog,
// opened by the menu item) and from the empty canvases list (ConnectClaude,
// with its own button).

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

type ConnectClaudeProps = {
  /** This deployment's MCP endpoint, as the person reached the page. */
  mcpUrl: string;
  /** Builders and up: Claude can create and change canvases, not only read them. */
  canCreate: boolean;
};

/** A button that opens the dialog, for the empty canvases list. */
export function ConnectClaude({ variant = "default", ...props }: ConnectClaudeProps & { variant?: "default" | "cta" }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant={variant} icon={<Sparkle />}>Connect Claude</Button>} />
      <ConnectClaudePopup {...props} />
    </Dialog>
  );
}

/** The dialog alone, opened from elsewhere, like the account menu. */
export function ConnectClaudeDialog({ open, onOpenChange, ...props }: ConnectClaudeProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ConnectClaudePopup {...props} />
    </Dialog>
  );
}

function ConnectClaudePopup({ mcpUrl, canCreate }: ConnectClaudeProps) {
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
        title="Connect Claude"
        description={`Your Claude signs in as you. ${canCreate ? "It can list, read, create and archive canvases, build their drafts and publish them as versions for review." : "As a Reviewer, it can list and read canvases."}`}
      >
        <DialogBody>
          <Tabs defaultValue="app">
            <TabList>
              <Tab value="app">Claude app</Tab>
              <Tab value="prompt">Ask Claude</Tab>
              <Tab value="code">Claude Code</Tab>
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
