import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export class MCPManager {
  private static clients: Map<string, Client> = new Map();

  static async getClient(serverName: string, command: string, args: string[]): Promise<Client> {
    if (this.clients.has(serverName)) {
      return this.clients.get(serverName)!;
    }

    console.log(`[MCPManager] Starting long-lived MCP server: ${serverName}`);
    
    const transport = new StdioClientTransport({
      command,
      args,
      env: process.env
    });

    const client = new Client({
      name: "aegisops-harness",
      version: "1.0.0"
    }, {
      capabilities: {}
    });

    await client.connect(transport);
    this.clients.set(serverName, client);
    
    return client;
  }
}
