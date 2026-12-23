<img src="assets/imagifly-mark.png" width="64" alt="Imagifly">

# Imagifly MCP

[简体中文](README.zh-CN.md) · [API console](https://imagifly.net/developer) · [Full documentation](https://imagifly.net/docs/agents) · [Arcade setup](docs/arcade.md)

Connect your agent to [Imagifly](https://imagifly.net) to compare models, generate images and videos, and retrieve finished files. Imagifly hosts the server. This repository contains client configurations, a [remote server manifest](server.json) and a connection check. No local server is needed.

## Directory listings

- [Official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ImagiflyAI%2Fimagifly-mcp/versions/latest) — View the latest registered version and endpoint in JSON.
- [Glama](https://glama.ai/mcp/connectors/io.github.ImagiflyAI/imagifly-mcp) — Check the connector’s health and browse all seven tools.

## Connect

1. [Create an API key](https://imagifly.net/developer). Set `IMAGIFLY_API_KEY` in the environment that launches your client, or use the client's secret store.
2. Choose a setup below. Merge the Imagifly entry with any existing configuration.
3. Restart the client and try this read-only prompt.

> List the available image models that can use a reference photo. Compare their credit prices. Stop before generating anything.

| Client | Setup |
| --- | --- |
| Arcade | [Add a remote server with a header secret](docs/arcade.md) |
| Codex | Add [this TOML section](examples/codex.toml) to `~/.codex/config.toml` or use the CLI below |
| Claude Code | Merge [this example](examples/claude-code.json) into the project's `.mcp.json` |
| Cursor | Merge [this example](examples/cursor.json) into `.cursor/mcp.json` |
| Other clients | Streamable HTTP at `https://imagifly.net/api/mcp` with `Authorization: Bearer <API_KEY>` or `X-API-Key: <API_KEY>` |

```sh
codex mcp add imagifly --url https://imagifly.net/api/mcp --bearer-token-env-var IMAGIFLY_API_KEY
```

Keep keys out of prompts, URLs, commits and issue reports. Anyone using the full connection can spend the account's credits and list its private reference images. Use a separate account for a shared project. A second key on the same account does not isolate its library or balance.

## From a prompt to a file

| Task | Images | Videos |
| --- | --- | --- |
| Compare supported inputs, sizes and prices | `list_image_models` | `list_video_models` |
| Find saved images in the account's private library | `list_reference_images` | `list_reference_images` |
| Submit a job | `generate_image` | `generate_video` |
| Check progress and get result URLs | `get_image_generation` | `get_video_generation` |

Only accepted image and video jobs use credits. Listing models or references and checking status are free. Submit once, save `generation.id`, then pass it as `id` to the matching status tool until the job reaches `success` or `failed`. Repeating a generation request can create another charge.

To reuse a saved image with permission, call `list_reference_images` with `{}`. Choose an `images[].referenceId` and check that the selected model supports reference images. Include the following field in the generation request, replacing the placeholder with the chosen ID.

```json
{ "referenceImages": [{ "referenceId": "<saved-image-id>" }] }
```

**Example prompt**

> I need a four-second loop of a paper sailboat on a rain puddle. Check which video models support that duration and show me the cost first. Wait for my approval before submitting one job. Then check its progress and return the video URL.

## Verify the connection

With Node.js 20+ and `IMAGIFLY_API_KEY` set, run this from a checkout.

```sh
node examples/check.mjs
```

The script initializes an MCP session and verifies all seven tool names without calling any of them. If it returns HTTP 401, check the key and restart the client from the environment where you set it.

Run `node --test` for offline checks. These use mock responses and need no credentials.
