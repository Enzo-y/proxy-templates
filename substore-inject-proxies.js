/**
 * Sub-Store「文件」通用节点注入脚本
 * 支持通过链接参数动态指定订阅名，一套模板通吃所有订阅：
 *   默认拉取组合订阅「自用」；
 *   也可在脚本链接末尾加 #type=sub&name=11.26-12.27_liuxx 或在「参数」中传 type / name。
 */
const args = typeof $arguments !== 'undefined' ? $arguments : {};
const type = args.type || 'collection'; // 'collection'（组合订阅）或 'sub'（单条订阅）
const name = args.name || '自用';

const proxiesYaml = await produceArtifact({
  type,
  name,
  platform: 'ClashMeta',
});
const parsedProxies = ProxyUtils.yaml.safeLoad(proxiesYaml);
const config = ProxyUtils.yaml.safeLoad($content);
config.proxies = parsedProxies.proxies || [];
$content = ProxyUtils.yaml.dump(config);
