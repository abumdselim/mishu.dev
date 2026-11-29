/* ==================================================================
   REGISTRY — the single source of truth for commands. The Telegram
   menu (setMyCommands) is generated from this list: English only,
   emoji-free.
   ================================================================== */

import type { CommandDef } from "./types";
import { cmdStart, cmdClaim, cmdId, cmdHelp, cmdStatus, cmdPing } from "./commands/core";
import { cmdDeploy, cmdBuilds, cmdMonitor, cmdSync } from "./commands/site";
import { cmdContent } from "./commands/content";
import { cmdPosts } from "./commands/posts";
import { cmdFiles, cmdBackup } from "./commands/media";
import { cmdNotes, cmdBookmarks, cmdRemind } from "./commands/personal";
import { cmdApp, cmdAi, cmdDashboard } from "./commands/app";

export const COMMANDS: CommandDef[] = [
  { name: "start", description: "Register ownership and get started", ownerOnly: false, handler: cmdStart },
  { name: "claim", description: "Claim ownership with the claim code", ownerOnly: false, hidden: true, handler: cmdClaim },
  { name: "help", description: "Full command reference", ownerOnly: false, handler: cmdHelp },
  { name: "id", description: "Show your Telegram identity", ownerOnly: false, handler: cmdId },
  { name: "status", description: "Live status of site, app and content", ownerOnly: true, handler: cmdStatus },
  { name: "deploy", description: "Trigger a production rebuild of the site", ownerOnly: true, handler: cmdDeploy },
  { name: "builds", description: "Recent commits and build activity", ownerOnly: true, handler: cmdBuilds },
  { name: "content", description: "View and edit live portfolio content", ownerOnly: true, handler: cmdContent },
  { name: "posts", description: "Manage blog posts (publish, edit, delete)", ownerOnly: true, handler: cmdPosts },
  { name: "files", description: "Manage media stored in R2", ownerOnly: true, handler: cmdFiles },
  { name: "backup", description: "Create and restore content backups", ownerOnly: true, handler: cmdBackup },
  { name: "notes", description: "Save and search personal notes", ownerOnly: true, handler: cmdNotes },
  { name: "bookmarks", description: "Save and list useful links", ownerOnly: true, handler: cmdBookmarks },
  { name: "remind", description: "Set and manage reminders", ownerOnly: true, handler: cmdRemind },
  { name: "monitor", description: "Uptime monitoring controls", ownerOnly: true, handler: cmdMonitor },
  { name: "sync", description: "Retry pending GitHub sync operations", ownerOnly: true, hidden: true, handler: cmdSync },
  { name: "app", description: "Personal app status and database stats", ownerOnly: true, handler: cmdApp },
  { name: "ai", description: "Private AI assistant", ownerOnly: true, handler: cmdAi },
  { name: "dashboard", description: "Open the web control panel", ownerOnly: true, handler: cmdDashboard },
  { name: "ping", description: "Check bot latency and auth", ownerOnly: true, hidden: true, handler: cmdPing },
];

const REGISTRY = new Map(COMMANDS.map((c) => [c.name, c]));

export function findCommand(raw: string): CommandDef | undefined {
  // Accept "/cmd", "/cmd@BotName" and "/cmd <args>" — only the first
  // token identifies the command.
  const token = raw.replace(/^\//, "").trim().split(/[\s@]+/, 1)[0].toLowerCase();
  return REGISTRY.get(token);
}

export function commandList(): CommandDef[] {
  return COMMANDS;
}

export function menuCommands(): { command: string; description: string }[] {
  return COMMANDS.filter((c) => !c.hidden).map((c) => ({ command: c.name, description: c.description }));
}
