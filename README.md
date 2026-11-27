# Proxy Templates & Sub-Store Scripts

包含 3 个可直接托管到 GitHub（不含任何节点密码、UUID 或服务器 IP）的配置文件：

- `mihomo-universal.yaml`：Mihomo 通用全能分流模板（DoH DNS + IPv6 + 全地区自动分组 + 排除香港的 AI 组 + 独立家宽组）
- `substore-dialer-proxy.js`：Sub-Store 前置代理（`dialer-proxy` / `underlying-proxy`）脚本
- `substore-inject-proxies.js`：Sub-Store「文件」通用节点注入脚本（支持参数 `#type=collection&name=自用` 或 `#type=sub&name=订阅名`）

## Sub-Store 远程链接用法

上传到你的 GitHub 仓库后，把 `<user>/<repo>` 换成你的实际用户名和仓库名：

1. **前置代理脚本（远程链接）**：
   `https://raw.githubusercontent.com/<user>/<repo>/main/substore-dialer-proxy.js`
2. **Mihomo 模板文件（文件来源选「远程」）**：
   `https://raw.githubusercontent.com/<user>/<repo>/main/mihomo-universal.yaml`
3. **节点注入脚本（文件的「脚本操作 -> 远程链接」）**：
   - 组合订阅 `自用`：`https://raw.githubusercontent.com/<user>/<repo>/main/substore-inject-proxies.js#type=collection&name=自用`
   - 单条订阅 `11.26-12.27_liuxx`：`https://raw.githubusercontent.com/<user>/<repo>/main/substore-inject-proxies.js#type=sub&name=11.26-12.27_liuxx`
