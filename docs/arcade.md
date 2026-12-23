# Connect Imagifly to Arcade

[English overview](../README.md) · [中文说明](../README.zh-CN.md) · [Arcade remote MCP documentation](https://docs.arcade.dev/en/operate/governance/remote-mcp-servers)

This guide connects the hosted Imagifly endpoint to your own Arcade project. Registering it does not publish a catalog listing.

## Add the remote server

1. For shared use, choose an Imagifly account reserved for the project. Create a dedicated key in the [Imagifly API console](https://imagifly.net/agent).
2. In Arcade, open **Servers → Add Server → Remote MCP**. Choose the project scope and restrict access to trusted users.
3. Enter the connection details below. Under **Advanced settings**, save the actual key as a header secret and use the literal placeholder in the custom header.
4. Save the server and refresh its tools.

| Setting | Value |
| --- | --- |
| ID | `imagifly` |
| URI | `https://imagifly.net/api/mcp` |
| Transport | Streamable HTTP |
| Header secret name | `IMAGIFLY_API_KEY` |
| Header name | `Authorization` |
| Header value | `Bearer ${secret:IMAGIFLY_API_KEY}` |

## Choose who can use the connection

The header secret identifies one Imagifly account. A second key on the same account shares its balance and private reference library. Anyone who can call `list_reference_images` through this connection can list that library. Anyone who can call `generate_image` or `generate_video` can spend the account's credits.

For a model comparison demo, select only `list_image_models` and `list_video_models` in the gateway. Also restrict access to the project itself. Gateway selections do not limit direct calls from the project's Playground or SDK.

## Verify in Playground

Look for the [seven Imagifly tools](../README.md#from-a-prompt-to-a-file) on the server. Run `list_image_models` or `list_video_models` with `{}`. The response should include model IDs and credit prices. This check costs no credits and does not open the reference library.

Only accepted generation jobs consume credits. Avoid automatic retries for submissions. Once you have a `generation.id`, use `get_image_generation` or `get_video_generation` to check progress for free.

If the server reports HTTP 401, verify that the secret contains only the key, the header value includes `Bearer` exactly once and the secret name matches the placeholder.

## 接入提示

在 Arcade 的 **Servers → Add Server → Remote MCP** 中选择项目范围，按上表填写。把真实密钥保存为 Header Secret，请求头的值原样填写 `Bearer ${secret:IMAGIFLY_API_KEY}`。保存后检查[七个工具](../README.zh-CN.md#从想法到成品)是否齐全。在 Playground 里用 `{}` 调用 `list_image_models` 或 `list_video_models`，看到模型和价格即可。此检查免费，也不会打开私有图库。

团队项目建议使用独立的 Imagifly 账号。相同账号的不同密钥共用积分和私有参考图库。有权调用 `list_reference_images` 的人可以列出该账号的私有参考图。仅需展示模型时，建议网关只开放两个模型查询工具，同时限制项目成员权限，避免成员通过 Playground 或 SDK 直接使用其他工具。

只有生成任务被受理时才会扣除积分。不要自动重试提交。拿到 `generation.id` 后，请用对应的进度查询工具免费轮询。
