#!/usr/bin/env node
/**
 * Global Lotto API — Official MCP Server
 *
 * Implements the Model Context Protocol (stdio transport) backed by the
 * Global Lotto REST API (https://api.globallottoapi.com/v1).
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const API_BASE = (process.env.GLOBAL_LOTTO_API_URL || "https://api.globallottoapi.com").replace(/\/+$/, "");

function getApiKey() {
  return (process.env.GLOBAL_LOTTO_API_KEY || "").trim();
}

async function callApi(path, { method = "GET", query, body } = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 401,
      error: {
        error: "missing_api_key",
        message:
          "GLOBAL_LOTTO_API_KEY is not set. Create a free API key at https://globallottoapi.com/register/ and pass it via environment variables.",
      },
    };
  }

  const url = new URL(`${API_BASE}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        url.searchParams.set(k, String(v).trim());
      }
    }
  }

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${apiKey}`,
    "User-Agent": "globallottoapi-mcp/1.1.0",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    return { ok: false, status: res.status, error: data };
  }
  return { ok: true, status: res.status, data };
}

function toToolResult(result) {
  if (!result.ok) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              status: result.status,
              ...result.error,
            },
            null,
            2
          ),
        },
      ],
    };
  }
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(result.data, null, 2),
      },
    ],
  };
}

const server = new McpServer({
  name: "globallottoapi-mcp",
  version: "1.1.0",
});

server.tool(
  "list_games",
  "List all 9 supported regions and 41 lottery games with draw schedules, timezones, and entitlement codes.",
  {
    country: z
      .string()
      .optional()
      .describe("Optional country/region code filter: sg, my, au, uk, eu, th, ph, br, ca."),
  },
  async ({ country }) => {
    const result = await callApi("/v1/countries");
    if (!result.ok) return toToolResult(result);

    const filter = (country || "").trim().toLowerCase();
    if (filter && Array.isArray(result.data?.countries)) {
      const filtered = result.data.countries.filter(
        (c) =>
          String(c.entitlement_code || "").toLowerCase() === filter ||
          String(c.country || "").toLowerCase() === filter
      );
      return toToolResult({ ok: true, status: result.status, data: { countries: filtered } });
    }
    return toToolResult(result);
  }
);

server.tool(
  "get_latest_result",
  "Get the latest cross-checked draw result for any supported region and game (e.g. sg/4d, my/magnum-4d, au/powerball, uk/lotto, eu/euromillions, th/thai-lottery, ph/ultra-lotto-6-58, br/mega-sena, ca/lotto-649).",
  {
    country: z.string().describe("Region/country code: sg, my, au, uk, eu, th, ph, br, ca."),
    game: z.string().describe("Game slug (e.g. 4d, toto, magnum-4d, powerball, euromillions, thai-lottery)."),
  },
  async ({ country, game }) => {
    const c = encodeURIComponent(country.trim().toLowerCase());
    const g = encodeURIComponent(game.trim().toLowerCase());
    const result = await callApi(`/v1/${c}/${g}/latest`);
    return toToolResult(result);
  }
);

server.tool(
  "get_history",
  "Query historical draw results for a region and game within an optional date range.",
  {
    country: z.string().describe("Region/country code: sg, my, au, uk, eu, th, ph, br, ca."),
    game: z.string().describe("Game slug."),
    from_date: z.string().optional().describe("Start date in YYYY-MM-DD format."),
    to_date: z.string().optional().describe("End date in YYYY-MM-DD format."),
    limit: z.number().int().min(1).max(365).default(10).describe("Maximum number of draws to return (1-365)."),
  },
  async ({ country, game, from_date, to_date, limit }) => {
    const c = encodeURIComponent(country.trim().toLowerCase());
    const g = encodeURIComponent(game.trim().toLowerCase());
    const result = await callApi(`/v1/${c}/${g}/history`, {
      query: {
        from: from_date,
        to: to_date,
        limit,
      },
    });
    return toToolResult(result);
  }
);

server.tool(
  "check_ticket",
  "Verify a lottery ticket against official draw results (4D preserves leading zeros e.g. '0042'; TOTO supports 6-12 numbers System Entry).",
  {
    country: z.string().describe("Region/country code: sg, my, au, uk, eu, th, ph, br, ca."),
    game: z.string().describe("Game slug."),
    number: z.string().optional().describe("4-digit string for 4D (e.g. '0042') or 7-digit string for Sweep."),
    numbers: z
      .array(z.union([z.string(), z.number()]))
      .optional()
      .describe("List of numbers for TOTO/Lotto games or multiple 4D strings."),
    bonus: z
      .array(z.union([z.string(), z.number()]))
      .optional()
      .describe("Optional bonus numbers (Lucky Stars, Powerball, Thunderball, Life Ball)."),
    bet_type: z
      .enum(["ordinary", "system", "permutation", "ibet"])
      .default("ordinary")
      .describe("Ticket entry type."),
    play_mode: z.enum(["big", "small"]).default("big").describe("4D play mode."),
    draw_id: z.string().optional().describe("Optional specific draw_id to check against."),
    draw_date: z.string().optional().describe("Optional draw date (YYYY-MM-DD) to check against."),
  },
  async ({ country, game, number, numbers, bonus, bet_type, play_mode, draw_id, draw_date }) => {
    const c = encodeURIComponent(country.trim().toLowerCase());
    const g = encodeURIComponent(game.trim().toLowerCase());
    const payload = {
      bet_type,
      play_mode,
    };
    if (number !== undefined) payload.number = number;
    if (numbers !== undefined) payload.numbers = numbers;
    if (bonus !== undefined) payload.bonus = bonus;
    if (draw_id !== undefined) payload.draw_id = draw_id;
    if (draw_date !== undefined) payload.draw_date = draw_date;

    const result = await callApi(`/v1/${c}/${g}/check-ticket`, {
      method: "POST",
      body: payload,
    });
    return toToolResult(result);
  }
);

server.tool(
  "get_schedule",
  "Get upcoming draw schedules and local/UTC draw times across supported regions.",
  {},
  async () => {
    const result = await callApi("/v1/schedule");
    return toToolResult(result);
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});
