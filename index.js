#!/usr/bin/env node
/**
 * Zero-dependency stdio-to-HTTP MCP bridge for Global Lotto API.
 * Forwards JSON-RPC 2.0 lines from stdin to https://mcp.globallottoapi.com/mcp
 * using GLOBAL_LOTTO_API_KEY (or --api-key).
 */
import readline from "node:readline";

const ENDPOINT = process.env.GLOBAL_LOTTO_MCP_URL || "https://mcp.globallottoapi.com/mcp";
const API_KEY = process.env.GLOBAL_LOTTO_API_KEY || "";

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let reqId = null;
  try {
    const parsed = JSON.parse(trimmed);
    reqId = parsed.id ?? null;

    const headers = { "Content-Type": "application/json", Accept: "application/json" };
    if (API_KEY) {
      headers["Authorization"] = `Bearer ${API_KEY}`;
    }

    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed),
    });

    if (parsed.id === undefined || parsed.id === null) {
      return; // JSON-RPC notification
    }

    const text = await res.text();
    process.stdout.write(text.trim() + "\n");
  } catch (err) {
    if (reqId !== null) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: reqId,
          error: { code: -32603, message: String(err?.message || err) },
        }) + "\n"
      );
    }
  }
});
