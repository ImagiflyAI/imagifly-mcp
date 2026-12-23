import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { discover } from "../examples/check.mjs";

const tools = [
  "list_image_models", "list_video_models", "generate_image", "generate_video",
  "get_image_generation", "get_video_generation", "list_reference_images",
];

function mock(calls, available = tools) {
  return async (url, options) => {
    assert.equal(url, "https://imagifly.net/api/mcp");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    const { method, id } = JSON.parse(options.body);
    calls.push(method);
    if (method === "notifications/initialized") {
      assert.equal(id, undefined);
      return new Response(null, { status: 202 });
    }
    const result = method === "initialize"
      ? { protocolVersion: "2025-06-18", capabilities: { tools: {} } }
      : { tools: available.map(name => ({ name })) };
    return Response.json({ jsonrpc: "2.0", id, result });
  };
}

test("discovers all seven tools without reading private images or generating anything", async () => {
  const calls = [];
  assert.deepEqual((await discover("test-only", mock(calls))).sort(), [...tools].sort());
  assert.deepEqual(calls, ["initialize", "notifications/initialized", "tools/list"]);
});

test("reports missing tools and rejects absent or invalid credentials", async () => {
  await assert.rejects(discover("test-only", mock([], tools.filter(name => name !== "list_reference_images"))),
    /Missing tools: list_reference_images/);
  await assert.rejects(discover("test-only", mock([], tools.slice(1))), /Missing tools: list_image_models/);
  await assert.rejects(discover("", mock([])), /IMAGIFLY_API_KEY/);
  await assert.rejects(discover("test-only", async () => new Response(null, { status: 401 })), /HTTP 401/);
});

test("client examples use the declared endpoint and environment references", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const [remote] = JSON.parse(read("server.json")).remotes;
  assert.equal(remote.type, "streamable-http");
  assert.equal(remote.url, "https://imagifly.net/api/mcp");
  assert.equal(remote.headers[0].isSecret, true);
  for (const [client, value] of [["cursor", "Bearer ${env:IMAGIFLY_API_KEY}"], ["claude-code", "Bearer ${IMAGIFLY_API_KEY}"]]) {
    const config = JSON.parse(read("examples/" + client + ".json")).mcpServers.imagifly;
    assert.equal(config.url, remote.url);
    assert.equal(config.headers.Authorization, value);
  }
  const codex = read("examples/codex.toml");
  assert.ok(codex.includes(remote.url));
  assert.match(codex, /bearer_token_env_var = "IMAGIFLY_API_KEY"/);
});
