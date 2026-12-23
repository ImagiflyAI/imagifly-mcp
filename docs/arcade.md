# Connect Imagifly to Arcade

[English overview](../README.md) · [中文说明](../README.zh-CN.md) · [Arcade remote MCP documentation](https://docs.arcade.dev/en/operate/governance/remote-mcp-servers)

This guide connects the hosted Imagifly endpoint to your own Arcade project. Registering it does not publish a catalog listing.

## Add the remote server

1. Create a dedicated key in the [Imagifly API console](https://imagifly.net/developer).
2. In Arcade, open **Servers → Add Server → Remote MCP**. Choose the project where you want to use Imagifly.
3. Enter the connection details below. Under **Advanced settings**, save the actual key as a header secret and use the literal placeholder in the custom header.
4. Save the server and refresh its tools.

| Setting | Value |
| --- | --- |
| Name | `imagifly` |
| URL | `https://imagifly.net/api/mcp` |
| Transport | Streamable HTTP |
| Header secret name | `IMAGIFLY_API_KEY` |
| Header name | `Authorization` |
| Header value | `Bearer ${secret:IMAGIFLY_API_KEY}` |

The header secret identifies one Imagifly account. Limit access to trusted users and check the scope before sharing the connection with your organization.

## Verify in Playground

Look for the [six Imagifly tools](../README.md#from-a-prompt-to-a-file). Select `list_image_models` and run it with `{}`. The response should show available models and prices. No image or video job is required for this check.

If the server reports HTTP 401, verify that the secret contains only the key, the header value includes `Bearer` exactly once and the secret name matches the placeholder.

## 接入提示

在 Arcade 的 **Servers → Add Server → Remote MCP** 中按上表填写。把真实密钥保存为 Header Secret，请求头的值原样填写 `Bearer ${secret:IMAGIFLY_API_KEY}`。保存后在 Playground 里用 `{}` 调用 `list_image_models`，看到模型和价格即可。共享此连接的生成任务会消耗同一个 Imagifly 账号的积分。
