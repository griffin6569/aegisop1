import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Octokit } from "@octokit/rest";

const server = new Server({
  name: "github-mcp-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {}
  }
});

// We need a GITHUB_TOKEN passed in via env
const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN
});

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_repository",
        description: "Get repository details",
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string" },
            repo: { type: "string" }
          },
          required: ["owner", "repo"]
        }
      },
      {
        name: "read_file",
        description: "Read a file from the repository",
        inputSchema: {
          type: "object",
          properties: {
            owner: { type: "string" },
            repo: { type: "string" },
            path: { type: "string" },
            ref: { type: "string" }
          },
          required: ["owner", "repo", "path"]
        }
      }
    ]
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "get_repository") {
    const { owner, repo } = request.params.arguments as any;
    try {
      const response = await octokit.repos.get({ owner, repo });
      return { content: [{ type: "text", text: JSON.stringify(response.data) }] };
    } catch (e: any) {
      return { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true };
    }
  }

  if (request.params.name === "read_file") {
    const { owner, repo, path, ref } = request.params.arguments as any;
    try {
      const response = await octokit.repos.getContent({ owner, repo, path, ref });
      
      // GitHub API returns content as base64 for files
      if (!Array.isArray(response.data) && response.data.type === 'file' && response.data.content) {
        const content = Buffer.from(response.data.content, 'base64').toString('utf8');
        return { content: [{ type: "text", text: content }] };
      }
      
      return { content: [{ type: "text", text: JSON.stringify(response.data) }] };
    } catch (e: any) {
      return { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true };
    }
  }

  throw new Error(`Unknown tool: ${request.params.name}`);
});

async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("GitHub MCP server running on stdio");
}

run().catch(console.error);
