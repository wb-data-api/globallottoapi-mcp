# Global Lotto API — MCP Server

Official Model Context Protocol (MCP) server for **[Global Lotto API](https://globallottoapi.com/)**.

This server exposes structured MCP tools over `stdio` (backed by the Global Lotto REST API at `https://api.globallottoapi.com/v1`) so AI assistants like Claude Desktop, Cursor, Windsurf, and VS Code can query verified, cross-checked lottery draw results, historical archives, draw schedules, and ticket prize evaluations across **9 regions and 41 games**.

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

1. **`list_games`** — List all 9 regions and 41 games with draw schedules, timezones, and entitlement codes (`country` filter optional).
2. **`get_latest_result`** — Fetch the latest cross-checked draw result (`country`, `game`).
3. **`get_history`** — Query historical draws with optional `from_date`, `to_date`, and `limit` (1–365).
4. **`check_ticket`** — Evaluate tickets against draw results (preserves leading zeros for 4D like `"0042"`, supports TOTO System Entry 6–12 numbers, Big/Small, iBet, Bonus/Powerball/Lucky Stars).
5. **`get_schedule`** — Retrieve upcoming draw schedules and local/UTC draw times.

## Installation & Setup

1. Create a free API key at [globallottoapi.com/register](https://globallottoapi.com/register/).
2. Clone and install dependencies (Node.js 18+):

```bash
git clone https://github.com/wb-data-api/globallottoapi-mcp.git
cd globallottoapi-mcp
npm install
```

### Claude Desktop / Cursor / VS Code Configuration (`stdio`)

```json
{
  "mcpServers": {
    "global-lotto-api": {
      "command": "node",
      "args": ["/absolute/path/to/globallottoapi-mcp/index.js"],
      "env": {
        "GLOBAL_LOTTO_API_KEY": "YOUR_GLOBAL_LOTTO_API_KEY"
      }
    }
  }
}
```

### Docker

```bash
docker build -t globallottoapi-mcp .
docker run -i --rm -e GLOBAL_LOTTO_API_KEY=YOUR_GLOBAL_LOTTO_API_KEY globallottoapi-mcp
```

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `GLOBAL_LOTTO_API_KEY` | Yes (for tool calls) | — | API key from [globallottoapi.com](https://globallottoapi.com/register/) |
| `GLOBAL_LOTTO_API_URL` | No | `https://api.globallottoapi.com` | Override REST API base URL |

## Links & Compliance

- **Website:** https://globallottoapi.com/
- **OpenAPI 3.1 Docs:** https://api.globallottoapi.com/docs
- **Live Demo:** https://globallottoapi.com/demo/
- **Support:** contact@globallottoapi.com

> Global Lotto API is a B2B data API for informational and software-integration purposes only. It does not sell lottery tickets, accept wagers, facilitate betting, or provide number predictions.
