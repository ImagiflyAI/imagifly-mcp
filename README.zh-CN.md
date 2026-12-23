<img src="assets/imagifly-mark.png" width="64" alt="Imagifly">

# Imagifly MCP

[English](README.md) · [创建 API Key](https://imagifly.net/developer) · [完整文档](https://imagifly.net/docs/agents) · [接入 Arcade](docs/arcade.md)

让 AI 助手帮你查模型和价格、生成图片或视频，再把成品链接发回来。服务由 [Imagifly](https://imagifly.net) 托管，本仓库提供配置示例、[服务清单](server.json)和连接检查脚本，无需在本机部署服务。

## 已收录的 MCP 目录

- [官方 MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.ImagiflyAI%2Fimagifly-mcp/versions/latest) — 查看最新注册版本和服务地址（JSON）。
- [Glama](https://glama.ai/mcp/connectors/io.github.ImagiflyAI/imagifly-mcp) — 查看连接器的健康状态和全部 7 个工具。

## 连接客户端

1. 在[开发者控制台](https://imagifly.net/developer)创建 API Key。把它放进启动客户端时可读取的环境变量 `IMAGIFLY_API_KEY`，或使用客户端自带的密钥管理功能。
2. 按下表选择客户端。如果已有其他 MCP 配置，只合并 Imagifly 这一项。
3. 重启客户端，试着问下面这句话。

> 哪些图片模型能用参考图？帮我比较一下积分价格，先别生成。

| 客户端 | 设置方法 |
| --- | --- |
| Arcade | [添加远程 MCP 并设置密钥](docs/arcade.md) |
| Codex | 把 [TOML 配置](examples/codex.toml)加入 `~/.codex/config.toml`，或运行下方命令 |
| Claude Code | 将 [JSON 示例](examples/claude-code.json)合并到项目的 `.mcp.json` |
| Cursor | 将 [JSON 示例](examples/cursor.json)合并到 `.cursor/mcp.json` |
| 其他客户端 | 选择 Streamable HTTP，地址填 `https://imagifly.net/api/mcp`，请求头用 `Authorization: Bearer <API_KEY>` 或 `X-API-Key: <API_KEY>` |

```sh
codex mcp add imagifly --url https://imagifly.net/api/mcp --bearer-token-env-var IMAGIFLY_API_KEY
```

请勿把密钥发到聊天、网址、公开配置或 Issue 中。能使用完整连接的人可以消耗账号积分，也能查看该账号的私有参考图库。团队项目建议使用独立账号。同一账号下新建的密钥仍然共用图库和积分。

## 从想法到成品

| 操作 | 图片 | 视频 |
| --- | --- | --- |
| 查询模型、尺寸和积分价格 | `list_image_models` | `list_video_models` |
| 查看账号的私有参考图库 | `list_reference_images` | `list_reference_images` |
| 提交生成任务 | `generate_image` | `generate_video` |
| 查看进度和成品链接 | `get_image_generation` | `get_video_generation` |

只有图片或视频生成任务被受理时才会扣除积分。查询模型、参考图库和任务进度均免费。保存返回的 `generation.id`，用它作为查询工具的 `id` 参数，直到状态变为 `success` 或 `failed`。重复提交可能产生额外费用。

获得用户授权后，可用 `{}` 调用 `list_reference_images`，从 `images[].referenceId` 中选取一张图片的 ID。确认所选模型支持参考图后，在生成请求中加入以下字段，并将占位符换成选中的 ID。

```json
{ "referenceImages": [{ "referenceId": "<saved-image-id>" }] }
```

**可以这样问**

> 我想做一条四秒的循环视频，画面是一艘纸船在雨后的水洼里打转。先查哪些模型支持这个时长，告诉我要多少积分。等我确认后再生成一次，做好了把视频链接发给我。

## 检查连接

本机有 Node.js 20 或更高版本，并已设置 `IMAGIFLY_API_KEY` 时，在仓库根目录运行以下命令。

```sh
node examples/check.mjs
```

脚本只初始化连接并核对七个工具名称，不会读取图库或提交生成任务。遇到 HTTP 401 时，请确认密钥有效，并从能读取环境变量的终端重新启动客户端。

运行 `node --test` 可以执行离线测试。测试使用模拟响应，无需密钥。
