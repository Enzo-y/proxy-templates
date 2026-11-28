/**
 * Sub-Store 前置代理（链式代理 / dialer-proxy）通用脚本
 * 托管到 GitHub 后，在 Sub-Store「脚本操作 -> 远程链接」中填写 Raw URL 即可。
 */
function operator(proxies) {
  const RULES = {
    '🇺🇸 ATT家宽1': '🇺🇸 DM-US',
    '🇺🇸 ATT家宽2': '🇺🇸 PPFlight-US',
    '🇺🇸 ATT家宽-自建': '🇺🇸 DM-US',
    // '🇺🇸 ATT家宽3': '🇺🇸DM.Echo',
  };

  // false = 精确匹配节点全名；true = 关键字包含匹配
  const FUZZY_MATCH = false;

  return proxies.map((p) => {
    for (const [target, relay] of Object.entries(RULES)) {
      if (!relay) continue;
      const matched = FUZZY_MATCH
        ? Boolean(p.name && p.name.includes(target))
        : p.name === target;
      if (matched) {
        p['underlying-proxy'] = relay;
        p['dialer-proxy'] = relay;
        break;
      }
    }
    return p;
  });
}
