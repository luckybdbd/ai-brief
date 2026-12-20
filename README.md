# AI 资讯研读

中文 AI 资讯页，关注 PCB、CPO、半导体、芯片、机器人等主题，并预留 Serenity、Elon Musk 等 X 账号的官方 API 读取路径。

## 当前状态

- 还没有 X API 密钥时，页面展示**明确标记的示例数据**，以及可公开核对的文章。
- 本站不抓取 X，不使用非官方推文镜像，也不编造帖文或引语。
- 配置环境变量 `X_BEARER_TOKEN` 后，刷新任务会改为调用 `https://api.x.com/2`。

## 本地运行

```bash
npm install
npm run refresh
npm run dev
```

打开 http://127.0.0.1:3000

## 15 分钟刷新

- GitHub Actions 工作流 `.github/workflows/refresh.yml` 每 15 分钟运行 `scripts/refresh.mjs`，把最新摘要写入 `data/feed.json`。
- 已发布站点把最新摘要写入自己的 Postgres，并按 15 分钟周期刷新。
- 没有 `X_BEARER_TOKEN` 时，刷新只会更新“最近更新”时间，并继续保留示例集。页面会写明实时抓取正在等待密钥。

计划任务要在默认分支上才会按 cron 自动运行。请在仓库 Settings → Secrets 中添加 `X_BEARER_TOKEN`，不要把密钥写进代码。

## 关注账号

- Serenity：按公开显示名配置为 `@aleabitoreddit`
- Elon Musk：`@elonmusk`
