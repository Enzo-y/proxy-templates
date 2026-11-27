# Proxy Templates & Sub-Store Scripts

包含多客户端通用配置模板与 Sub-Store 脚本（不含任何节点密码、UUID 或服务器 IP）：

| 客户端 | 模板文件 | 通用节点注入脚本 |
| :--- | :--- | :--- |
| **Clash Verge / FlClash / Mihomo** | `mihomo-universal.yaml` | `substore-inject-proxies.js` |
| **Sing-box (SFI / SFA / NekoBox)** | `singbox-universal.json` | `substore-inject-singbox.js` |
| **Surge (iOS / macOS)** | `surge-universal.conf` | `substore-inject-surge.js` |
| **通用前置代理（链式代理）** | — | `substore-dialer-proxy.js` |

## Sub-Store 远程链接用法

注入脚本均支持在链接末尾加参数 `#type=collection&name=自用` 或 `#type=sub&name=订阅名` 动态切换订阅源：

- **前置代理脚本**：`https://raw.githubusercontent.com/Enzo-y/proxy-templates/main/substore-dialer-proxy.js`
- **Mihomo 模板**：`https://raw.githubusercontent.com/Enzo-y/proxy-templates/main/mihomo-universal.yaml`
- **Sing-box 模板**：`https://raw.githubusercontent.com/Enzo-y/proxy-templates/main/singbox-universal.json`
- **Surge 模板**：`https://raw.githubusercontent.com/Enzo-y/proxy-templates/main/surge-universal.conf`
