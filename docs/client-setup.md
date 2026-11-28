# MCP Client Setup Guide

You can connect to TwitterAPI.io MCP in two ways:

1. **Hosted Remote MCP (Streamable HTTP, zero install)**: `https://mcp.twitterapi.io/mcp` (pass your API key as a `Bearer` token).
2. **Local stdio MCP (`npx`)**: `npx -y @twitterapi_io/mcp-server` (pass `TWITTERAPI_IO_API_KEY` via environment variable).

Get an API key at [twitterapi.io](https://twitterapi.io/?utm_source=github_mcp).

---

## 1. Claude Code (CLI)

**Remote Streamable HTTP (recommended):**
```bash
claude mcp add --transport http twitterapi-io https://mcp.twitterapi.io/mcp \
  --header "Authorization: Bearer YOUR_TWITTERAPI_IO_API_KEY"
```

**Local stdio via `npx`:**
```bash
claude mcp add -e TWITTERAPI_IO_API_KEY=YOUR_TWITTERAPI_IO_API_KEY \
  twitterapi-io -- npx -y @twitterapi_io/mcp-server
```

---

## 2. Cursor

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

**Remote Streamable HTTP:**
```json
{
  "mcpServers": {
    "twitterapi-io": {
      "url": "https://mcp.twitterapi.io/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_TWITTERAPI_IO_API_KEY"
      }
    }
  }
}
```

**Local stdio via `npx`:**
```json
{
  "mcpServers": {
    "twitterapi-io": {
      "command": "npx",
      "args": ["-y", "@twitterapi_io/mcp-server"],
      "env": {
        "TWITTERAPI_IO_API_KEY": "YOUR_TWITTERAPI_IO_API_KEY"
      }
    }
  }
}
```

---

## 3. Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "twitterapi-io": {
      "command": "npx",
      "args": ["-y", "@twitterapi_io/mcp-server"],
      "env": {
        "TWITTERAPI_IO_API_KEY": "YOUR_TWITTERAPI_IO_API_KEY"
      }
    }
  }
}
```

Restart Claude Desktop after saving.

---

## 4. Windsurf & VS Code Copilot

Add the same `mcpServers` block above to `~/.codeium/windsurf/mcp_config.json` (Windsurf) or `.vscode/mcp.json` (VS Code):

```json
{
  "servers": {
    "twitterapi-io": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@twitterapi_io/mcp-server"],
      "env": {
        "TWITTERAPI_IO_API_KEY": "${input:twitterapi_key}"
      }
    }
  }
}
```

---

## 5. Interactive Debugging with MCP Inspector

```bash
TWITTERAPI_IO_API_KEY=your_key_here npx @modelcontextprotocol/inspector npx -y @twitterapi_io/mcp-server
```
