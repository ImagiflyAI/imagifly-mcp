// Node.js 20+. Only initialization and tool discovery, never tools/call.
import { pathToFileURL } from "node:url";

const url = "https://imagifly.net/api/mcp";
const protocolVersion = "2025-06-18";
const required = [
  "list_reference_images",
  "list_image_models", "generate_image", "get_image_generation",
  "list_video_models", "generate_video", "get_video_generation",
];

export async function discover(key, request = fetch) {
  if (!key?.trim()) throw new Error("Set IMAGIFLY_API_KEY before running the check.");

  async function send(method, params, id) {
    const headers = {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      Authorization: "Bearer " + key.trim(),
    };
    if (method !== "initialize") headers["MCP-Protocol-Version"] = protocolVersion;
    const response = await request(url, {
      method: "POST", headers, redirect: "error",
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ jsonrpc: "2.0", method, params, id }),
    });
    if (!response.ok) throw new Error(method + " returned HTTP " + response.status);
    if (id === undefined) return;
    const reply = await response.json().catch(() => null);
    if (reply?.jsonrpc !== "2.0" || reply.id !== id || reply.error || !reply.result) {
      throw new Error("Invalid or unsuccessful JSON-RPC response for " + method);
    }
    return reply.result;
  }

  const server = await send("initialize", {
    protocolVersion, capabilities: {},
    clientInfo: { name: "imagifly-connection-check", version: "1.0.0" },
  }, 1);
  if (server.protocolVersion !== protocolVersion || !server.capabilities?.tools) {
    throw new Error("Unexpected MCP version or missing tools capability.");
  }
  await send("notifications/initialized", {});
  const { tools } = await send("tools/list", {}, 2);
  const names = new Set(Array.isArray(tools) ? tools.map((t) => t?.name) : []);
  const missing = required.filter((name) => !names.has(name));
  if (missing.length) throw new Error("Missing tools: " + missing.join(", "));
  return required;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log("Found Imagifly tools:", (await discover(process.env.IMAGIFLY_API_KEY)).join(", "));
  } catch (error) {
    console.error(error instanceof TypeError ? "Connection failed. Check your network and endpoint." : error.message);
    process.exitCode = 1;
  }
}
