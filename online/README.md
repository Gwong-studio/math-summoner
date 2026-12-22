# 在线版维护

在线版和下载版共用 `web/`。在 HTTPS 站点上，主屏通过 `/socket` 建立临时房间，手柄链接把席位密钥放在 URL 片段里。主屏负责出题、判定和本地存档。房间只通过活动连接转发消息，不写入业务数据库。请勿保存或分享含有效二维码的截图。

Windows 与电视的 HTTP 局域网服务仍使用原有的请求协议。直接打开 HTML 文件无法建立房间。

## 本地验证

在仓库根目录使用 Wrangler 4 启动服务。

```sh
npx wrangler dev --config online/wrangler.jsonc --local --ip 127.0.0.1 --port 8799
```

浏览器打开 `http://127.0.0.1:8799/?play`。这里的 `?play` 仅用于本地 HTTP 测试。正式站点直接打开首页。

开发测试需要 Playwright、jsqr 和 pngjs，可通过独立工具目录的 NODE_PATH 提供。浏览器可通过 MATH_BROWSER 指定。游戏本身无需安装这些工具。

```sh
node online/check.cjs
```

脚本在独立浏览器会话中解码两个二维码，检查双语手柄、答题、原题重连和键盘房间。可将部署后的完整 HTTPS 首页网址作为参数。测试不包含真实手机、摄像头或微信。

## 部署

核对 Cloudflare 账号与独立 Worker 名称后，从仓库根目录执行 `npx wrangler deploy --config online/wrangler.jsonc`。配置只发布 web 静态资源和 Room 服务，无需账号数据库。代码推送不会自动重新部署。若新建独立站点，请同步修改中英文 README 和项目主页链接。
