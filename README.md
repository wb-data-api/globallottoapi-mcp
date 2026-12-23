# Global Lotto API — MCP Server

Official Model Context Protocol (MCP) server for **[Global Lotto API](https://globallottoapi.com/)** (`https://mcp.globallottoapi.com/mcp`).

Query verified, multi-source cross-checked lottery draw results, historical archives, and ticket prize evaluations across **9 regions and 41 games** directly inside Claude Desktop, Cursor, Windsurf, VS Code, or any MCP-compatible AI agent.

## Supported Regions & Games (41 Games)

| Region | Code | Sample Games |
| :--- | :--- | :--- |
| Singapore | `sg` | `4d`, `toto`, `singapore-sweep` |
| Malaysia | `my` | `magnum-4d`, `damacai-1p3d`, `sportstoto-4d`, `sabah-88`, `stc-4d`, `sarawak-cashsweep` |
| Australia | `au` | `powerball`, `oz-lotto`, `saturday-lotto`, `weekday-windfall`, `set-for-life` |
| United Kingdom | `uk` | `lotto`, `thunderball`, `set-for-life` |
| Europe | `eu` | `euromillions` |
| Thailand | `th` | `thai-lottery` |
| Philippines | `ph` | `ultra-lotto-6-58`, `grand-lotto-6-55`, `super-lotto-6-49`, `mega-lotto-6-45`, `lotto-6-42`, `6d-lotto`, `4d-lotto`, `3d-lotto-*`, `2d-lotto-*` |
| Brazil | `br` | `mega-sena`, `lotofacil`, `quina`, `lotomania`, `timemania`, `dupla-sena`, `dia-de-sorte` |
| Canada | `ca` | `lotto-649`, `lotto-max` |

## Available MCP Tools

1. **`list_games`** — List all 9 regions and 41 games with draw schedules, timezones, and entitlement codes.
2. **`get_latest_result`** — Fetch the latest cross-checked draw result (`country`, `game`).
3. **`get_history`** — Query historical draws with optional `from_date`, `to_date`, and `limit`.
4. **`check_ticket`** — Evaluate tickets (preserves leading zeros for 4D like `"0042"`, supports TOTO System Entry 6–12 numbers, Big/Small, iBet, Bonus/Powerball/Lucky Stars).

## Quick Setup

1. Get a free API key at [globallottoapi.com/register](https://globallottoapi.com/register/).

### Option 1: Remote Streamable HTTP (Recommended)

For clients supporting Remote MCP (`Claude`, `Cursor`, `Windsurf`):

```json
{
  "mcpServers": {
    "global-lotto-api": {
      "url": "https://mcp.globallottoapi.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_GLOBAL_LOTTO_API_KEY"
      }
    }
  }
}
```

### Option 2: `mcp-remote` Bridge (Claude Desktop)

```json
{
  "mcpServers": {
    "global-lotto-api": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://mcp.globallottoapi.com/mcp",
        "--header",
        "Authorization: Bearer YOUR_GLOBAL_LOTTO_API_KEY"
      ]
    }
  }
}
```

### Option 3: Local Stdio Bridge (`node index.js`)

Zero dependencies (Node.js 18+):

```bash
git clone https://github.com/Webest-Group/globallotto-mcp-server.git
cd globallotto-mcp-server
GLOBAL_LOTTO_API_KEY=your_key_here node index.js
```

## Links & Compliance

- **Website:** https://globallottoapi.com/
- **OpenAPI 3.1 Docs:** https://api.globallottoapi.com/docs
- **Live Demo:** https://globallottoapi.com/demo/
- **Support:** contact@globallottoapi.com

> Global Lotto API is a B2B data API for informational and software-integration purposes only. It does not sell lottery tickets, accept wagers, facilitate betting, or provide number predictions.
