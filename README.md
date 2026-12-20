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

## 刷新已暂停

- 已发布站点不再按时间或按打开页面调用 X API，只读取上一次保存的内容。
- GitHub Actions 定时刷新已关闭，不会调用 X API。

计划任务要在默认分支上才会按 cron 自动运行。请在仓库 Settings → Secrets 中添加 `X_BEARER_TOKEN`，不要把密钥写进代码。

## 关注账号

- Serenity：按公开显示名配置为 `@aleabitoreddit`
- Elon Musk：`@elonmusk`
