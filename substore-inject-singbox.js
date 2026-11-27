/**
 * Sub-Store「文件」通用 Sing-box 节点注入脚本
 * 自动拉取指定订阅/组合订阅的节点（含 detour 前置代理），按地区/家宽/AI 动态生成策略组并自动剔除空组。
 * 支持参数：#type=collection&name=自用 或 #type=sub&name=订阅名
 */
const args = typeof $arguments !== 'undefined' ? $arguments : {};
const type = args.type || 'collection';
const name = args.name || '自用';

const raw = await produceArtifact({
  type,
  name,
  platform: 'sing-box',
});
const parsed = JSON.parse(raw);
const proxies = (Array.isArray(parsed) ? parsed : (parsed.outbounds || [])).filter(
  (p) => p && p.tag && !['direct', 'block', 'dns', 'selector', 'urltest'].includes(p.type)
);
const config = JSON.parse($content);

const RESIDENTIAL_RE = /(家宽|ATT|住宅|ISP|Residential)/i;
const REGION_DEFS = [
  { tag: '🇭🇰 香港节点', re: /(🇭🇰|港|HK|Hong Kong|HKG)/i, isHK: true },
  { tag: '🇹🇼 台湾节点', re: /(🇹🇼|台|TW|Taiwan|TPE|Taipei|彰化|新北)/i },
  { tag: '🇯🇵 日本节点', re: /(🇯🇵|日本|JP|Japan|Tokyo|Osaka|NRT|KIX|TYO|东京|大阪)/i },
  { tag: '🇸🇬 新加坡节点', re: /(🇸🇬|新加坡|狮城|SG|Singapore|SIN)/i },
  { tag: '🇺🇸 美国节点', re: /(🇺🇸|美|US|USA|United States|LAX|SJC|SEA|NYC|SFO|ORD|DFW|洛杉矶|圣何塞|西雅图|纽约|芝加哥|硅谷|达拉斯)/i, excludeResidential: true },
  { tag: '🇰🇷 韩国节点', re: /(🇰🇷|韩|KR|Korea|Seoul|ICN|首尔)/i },
  { tag: '🇪🇺 欧洲节点', re: /(🇬🇧|🇩🇪|🇫🇷|🇳🇱|🇨🇭|🇮🇹|🇪🇸|🇸🇪|🇫🇮|🇵🇱|🇮🇪|英国|德国|法国|荷兰|瑞士|意大利|西班牙|瑞典|芬兰|波兰|爱尔兰|欧洲|\b(UK|DE|FR|NL|CH|IT|ES|SE|FI|PL|IE|EU|London|Frankfurt|Amsterdam|Paris|Zurich)\b|伦敦|法兰克福|阿姆斯特丹|巴黎)/i },
];

const allTags = proxies.map((p) => p.tag);
const regionGroups = [];
const matchedSet = new Set();

for (const def of REGION_DEFS) {
  const tags = proxies
    .filter((p) => def.re.test(p.tag) && (!def.excludeResidential || !RESIDENTIAL_RE.test(p.tag)))
    .map((p) => p.tag);
  if (tags.length > 0) {
    tags.forEach((t) => matchedSet.add(t));
    regionGroups.push({
      type: 'urltest',
      tag: def.tag,
      outbounds: tags,
      url: 'http://www.gstatic.com/generate_204',
      interval: '5m',
      tolerance: 50,
    });
  }
}

const residentialTags = proxies.filter((p) => RESIDENTIAL_RE.test(p.tag)).map((p) => p.tag);
if (residentialTags.length > 0) {
  residentialTags.forEach((t) => matchedSet.add(t));
  regionGroups.push({
    type: 'selector',
    tag: '🏡 家宽节点',
    outbounds: residentialTags,
  });
}

const otherTags = allTags.filter((t) => !matchedSet.has(t));
if (otherTags.length > 0) {
  regionGroups.push({
    type: 'urltest',
    tag: '🌍 其他节点',
    outbounds: otherTags,
    url: 'http://www.gstatic.com/generate_204',
    interval: '5m',
    tolerance: 50,
  });
}

const regionTags = regionGroups.map((g) => g.tag);
const autoRegionTags = regionGroups.filter((g) => g.tag !== '🏡 家宽节点').map((g) => g.tag);
const aiRegionTags = regionGroups
  .filter((g) => g.tag !== '🇭🇰 香港节点' && g.tag !== '🏡 家宽节点' && g.tag !== '🌍 其他节点')
  .map((g) => g.tag);

const nonHkTags = proxies
  .filter((p) => !/(🇭🇰|港|HK|Hong Kong|HKG)/i.test(p.tag))
  .map((p) => p.tag);

const groups = [];
groups.push({
  type: 'selector',
  tag: '🚀 节点选择',
  outbounds: [
    ...(autoRegionTags.length > 0 ? ['♻️ 自动选择'] : []),
    ...regionTags,
    '🎯 全球直连',
    ...allTags,
  ],
});
if (autoRegionTags.length > 0) {
  groups.push({
    type: 'urltest',
    tag: '♻️ 自动选择',
    outbounds: autoRegionTags,
    url: 'http://www.gstatic.com/generate_204',
    interval: '5m',
    tolerance: 50,
  });
}

const aiAutoOutbounds = aiRegionTags.length > 0 ? aiRegionTags : nonHkTags;
groups.push({
  type: 'urltest',
  tag: '🤖 AI 自动',
  outbounds: aiAutoOutbounds.length > 0 ? aiAutoOutbounds : ['🎯 全球直连'],
  url: 'http://www.gstatic.com/generate_204',
  interval: '5m',
  tolerance: 50,
});
const aiSelectBase = [
  '🤖 AI 自动',
  ...aiRegionTags,
  ...(residentialTags.length > 0 ? ['🏡 家宽节点'] : []),
];
groups.push({
  type: 'selector',
  tag: '🤖 智能 AI',
  outbounds: [...aiSelectBase, ...nonHkTags],
});
for (const aiTag of ['🤖 OpenAI', '🤖 Claude', '🤖 Gemini', '🤖 Copilot', '🤖 Grok', '🤖 Perplexity', '🤖 Mistral', '🤖 AI 平台']) {
  groups.push({ type: 'selector', tag: aiTag, outbounds: ['🤖 智能 AI', ...aiSelectBase.slice(1)] });
}
groups.push({ type: 'selector', tag: '🤖 DeepSeek', outbounds: ['🎯 全球直连', '🤖 智能 AI', '🚀 节点选择'] });

const mediaBase = ['🚀 节点选择', ...(autoRegionTags.length > 0 ? ['♻️ 自动选择'] : []), ...regionTags, '🎯 全球直连'];
for (const mTag of ['📲 电报消息', '📹 油管视频', '🎥 奈飞视频']) {
  groups.push({ type: 'selector', tag: mTag, outbounds: mediaBase });
}
groups.push({
  type: 'selector',
  tag: '🐟 漏网之鱼',
  outbounds: ['🚀 节点选择', ...(autoRegionTags.length > 0 ? ['♻️ 自动选择'] : []), '🎯 全球直连'],
});

config.outbounds = [...groups, ...regionGroups, ...config.outbounds, ...proxies];
$content = JSON.stringify(config, null, 2);
