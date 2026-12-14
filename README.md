# NetworkPanel-Lite

基于 [NetworkPanel](https://github.com/ljxi/NetworkPanel) 的轻量前端版本，仅保留网络测速和 IP 查询功能。

修复了自定义地址失败问题，美化前端页面，CDNJS镜像更换为自建。

## 技术栈

- Vue 3 + TypeScript
- Element Plus
- ECharts（速度图表）
- Vite（构建工具）

## 开发命令

- `npm ci` 安装锁定版本的依赖。
- `npm run dev` 启动端口为 3005 的开发服务器。
- `npm run build` 执行类型检查和生产构建。
- `npm run build-only` 仅执行生产构建。
- `npm run preview` 预览构建产物。

构建产物输出到 `dist/` 目录。

## 功能说明

### 网络测速
- 支持多线程并发下载测速（1-64 线程）
- 内置中国大陆和海外的 HTTPS 测速节点
- 支持自定义测速地址（HTTP/HTTPS）
- 实时速度图表
- 全屏屏保模式
- 定量停止、带宽限速
- 自动运行、后台运行（移动端）
- 页面恢复时重新采样，等采满约一秒后再显示速度。关闭后台运行时，切到后台会停止测速。

### IP 地址查询
- 本地 IP 信息（通过 `myip.ipip.net` 获取）
- 全球 IP 信息（通过 `ip.sb` 获取）
- 网络延迟实时检测（华为/Cloudflare）

## 项目结构

```
src/
├── App.vue
├── main.ts
├── assets/
│   ├── CountryCode.json
│   ├── DingTalk-simple.ttf
│   ├── android.mp3
│   ├── elm-theme.css
│   ├── ios.mp3
│   └── nodes.json
└── components/
    ├── FullScreen.vue
    ├── Main.vue
    └── IPinfo.vue
```

## 功能添加/移除

### 移除 IP 查询功能
1. 删除 `src/components/IPinfo.vue` 和 `src/assets/CountryCode.json`
2. 在 `App.vue` 中移除 `IPinfoUI` 的 import 和模板引用
3. 重新运行 `npm run build-only`

### 添加新的测速节点
编辑 `src/assets/nodes.json`，在 `groups` 下添加分组和节点 URL。

内置节点通过浏览器直接下载。测得的带宽取决于本机网络、到该节点的路由和并发数，同一节点从不同地区访问时可能有明显差异。带宽读数和限速设置采用十进制 Mbps、Gbps。

新增节点来源包括 [Electron 中国 CDN 镜像](https://www.electronjs.org/docs/latest/tutorial/installation#mirror)、[DataPacket 东京测速文件](https://www.datapacket.com/datacenters/tokyo#connectivity-in-tokyo)和 [LibreSpeed 公共节点列表](https://github.com/librespeed/speedtest/blob/master/server-list.json)。

2026-12-14 在桌面 Chrome 复测，预热 2 秒后统计 4 秒平均下载带宽。

| 节点 | 并发数 | 实测 Mbps |
| --- | ---: | ---: |
| Apple 中国 | 32 | 288 |
| npmmirror 中国镜像 | 32 | 197 |
| UC 浏览器 | 32 | 202 |
| DataPacket 东京 | 8 | 2 |
| LibreSpeed 洛杉矶 | 8 | 22 |

### 自定义地址说明
用户可在界面中添加自定义 HTTP/HTTPS 链接作为测速目标。浏览器安全策略限制：
- HTTPS 页面无法访问 HTTP 链接（混合内容）
- 目标服务器需返回正确的 `Access-Control-Allow-Origin` 响应头

## 与原版的差异

移除了依赖于后端的功能：
- QQ 登录与排行榜
- 用户管理、测速日志上传
- 百度统计、51la 统计

CDN 静态资源端点替换为 `cdnjs.xingchencloud.top`。
