#!/usr/bin/env node
/**
 * Official TwitterAPI.io MCP Server — stdio transport entrypoint.
 * Independent real-time X data API by twitterapi.io.
 *
 * Reads TWITTERAPI_IO_API_KEY from the environment and exposes 12 read-only tools.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { TOOLS } from "./tools.js";
import { TwitterApiError } from "./client.js";

export function zodToJsonSchema(schema: z.ZodObject<any>): Record<string, unknown> {
  const shape = schema.shape;
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const [key, value] of Object.entries(shape)) {
    const v = value as z.ZodTypeAny;
    properties[key] = zodFieldToJsonSchema(v);
    if (!v.isOptional()) required.push(key);
  }

  const out: Record<string, unknown> = {
    type: "object",
    properties,
  };
  if (required.length > 0) out.required = required;
  return out;
}

function zodFieldToJsonSchema(field: z.ZodTypeAny): Record<string, unknown> {
  let inner = field;
  if (inner instanceof z.ZodOptional) {
    inner = inner._def.innerType;
  }
  if (inner instanceof z.ZodDefault) {
    inner = inner._def.innerType;
  }

  const description = field.description;

  if (inner instanceof z.ZodEnum) {
    return {
      type: "string",
      enum: inner._def.values,
      ...(description ? { description } : {}),
    };
  }
  if (inner instanceof z.ZodString) {
    return { type: "string", ...(description ? { description } : {}) };
  }
  if (inner instanceof z.ZodNumber) {
    const def: Record<string, unknown> = { type: "number" };
    const checks = (inner._def as { checks?: Array<{ kind: string; value?: number }> }).checks || [];
    for (const c of checks) {
      if (c.kind === "int") def.type = "integer";
      if (c.kind === "min" && c.value !== undefined) def.minimum = c.value;
      if (c.kind === "max" && c.value !== undefined) def.maximum = c.value;
    }
    if (description) def.description = description;
    return def;
  }
  if (inner instanceof z.ZodBoolean) {
    return { type: "boolean", ...(description ? { description } : {}) };
  }
  return { type: "string", ...(description ? { description } : {}) };
}

async function main(): Promise<void> {
  if (!process.env.TWITTERAPI_IO_API_KEY) {
    console.error(
      "ERROR: TWITTERAPI_IO_API_KEY env var is required.\n" +
        "Get an API key at https://twitterapi.io/?utm_source=github_mcp and add it to your MCP client config.\n" +
        "Example config:\n" +
        '{ "mcpServers": { "twitterapi-io": { "command": "npx", "args": ["-y", "@twitterapi_io/mcp-server"], "env": { "TWITTERAPI_IO_API_KEY": "your_key_here" } } } }',
    );
    process.exit(1);
  }

  const server = new Server(
    {
      name: "twitterapi-io",
      version: "0.2.1",
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: zodToJsonSchema(t.inputSchema),
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const toolName = req.params.name;
    const tool = TOOLS.find((t) => t.name === toolName);
    if (!tool) {
      return {
        isError: true,
        content: [{ type: "text", text: `Unknown tool: ${toolName}` }],
      };
    }

    const rawArgs = req.params.arguments ?? {};
    let validated: Record<string, unknown>;
    try {
      validated = tool.inputSchema.parse(rawArgs);
    } catch (e) {
      const msg = e instanceof z.ZodError ? JSON.stringify(e.errors) : String(e);
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Invalid arguments for ${toolName}: ${msg}`,
          },
        ],
      };
    }

    try {
      const result = await tool.call(validated);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (e) {
      const msg =
        e instanceof TwitterApiError
          ? `${e.message} (path=${e.path})`
          : (e as Error).message;
      console.error(`[twitterapi-mcp] tool ${toolName} failed:`, msg);
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `twitterapi.io call failed: ${msg}`,
          },
        ],
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[twitterapi-mcp] server started — ${TOOLS.length} tools registered, stdio transport ready`,
  );
}

main().catch((e) => {
  console.error("[twitterapi-mcp] fatal:", e);
  process.exit(1);
});
