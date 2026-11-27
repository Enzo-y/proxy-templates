/**
 * Sub-Store「文件」通用 Surge 节点注入脚本
 * 自动拉取指定订阅/组合订阅的节点（含 underlying-proxy 前置代理）并注入 surge-universal.conf 的 [Proxy] 区域。
 * 支持参数：#type=collection&name=自用 或 #type=sub&name=订阅名
 */
const args = typeof $arguments !== 'undefined' ? $arguments : {};
const type = args.type || 'collection';
const name = args.name || '自用';

const proxiesText = await produceArtifact({
  type,
  name,
  platform: 'Surge',
});

$content = $content.replace('# __PROXIES__', proxiesText.trim());
