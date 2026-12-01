// Clash Verge Rev & Sub-Store 通用扩展脚本（由 GitHub Actions / Python 自动生成）
// 100% 保留原始节点顺序、组内混排顺序及负向正则
// 1. Clash Verge Rev：粘贴到「全局扩展脚本」或单个订阅的「扩展配置 -> 脚本」
// 2. Sub-Store：在「文件 -> Mihomo 配置文件 -> 脚本操作」中填入此文件的 GitHub Raw 链接

function expandGroupItems(items, proxyNames) {
  const result = [];
  const seen = new Set();

  const pushUnique = (name) => {
    if (!seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  };

  for (const item of items) {
    if (item.startsWith("[]")) {
      pushUnique(item.slice(2));
    } else {
      const re = new RegExp(item);
      for (const name of proxyNames) {
        if (re.test(name)) {
          pushUnique(name);
        }
      }
    }
  }

  if (result.length === 0) {
    result.push("DIRECT");
  }
  return result;
}

function main(config) {
  const proxyNames = Array.isArray(config.proxies)
    ? config.proxies.map((p) => p.name)
    : [];

  const groupSpecs = [
  {
    "name": "🚀 节点选择",
    "type": "select",
    "items": [
      "[]🥰 allin",
      "[]⭐ SelfHosted",
      "[]🕊️ feiniao",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🏳️‍🌈 其他国家",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "🚀 手动切换",
    "type": "select",
    "items": [
      ".*"
    ]
  },
  {
    "name": "🥰 allin",
    "type": "select",
    "items": [
      "[]⭐ SelfHosted",
      "[]🕊️ feiniao"
    ]
  },
  {
    "name": "⭐ SelfHosted",
    "type": "select",
    "items": [
      "SLFH-.*"
    ]
  },
  {
    "name": "🥑 feiniao-select",
    "type": "select",
    "items": [
      ".*feiniao.*",
      "[]REJECT"
    ]
  },
  {
    "name": "👿 special-sites",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点"
    ]
  },
  {
    "name": "🏳️‍🌈 其他国家",
    "type": "select",
    "items": [
      "(^(?!.*(dmit|bwg|港|HK|hk|Hong Kong|HongKong|hongkong|日本|川日|东京|大阪|泉日|埼玉|沪日|深日|JP|Japan|美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|US|United States|台|新北|彰化|TW|Taiwan|新加坡|狮城|SG|Singapore|KR|Korea|KOR|首尔|韩|韓)).*)"
    ]
  },
  {
    "name": "💬 Ai平台",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "🎮 游戏平台",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "[]DIRECT",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "🐳 Docker",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🚀 手动切换",
      "[]🕊️ feiniao",
      "[]DIRECT"
    ]
  },
  {
    "name": "☣️ ipv6",
    "type": "url-test",
    "items": [
      "SLFH-.*",
      ".*feiniao - 日本.*"
    ],
    "url": "https://byr.pt/",
    "interval": 300,
    "timeout": 1000
  },
  {
    "name": "📺 emby",
    "type": "select",
    "items": [
      "SLFH.*RFC.*",
      "SLFH-.*",
      "[]🚀 节点选择",
      "[]DIRECT"
    ]
  },
  {
    "name": "📲 电报消息",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "📹 油管视频",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "🎥 奈飞视频",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "📺 巴哈姆特",
    "type": "select",
    "items": [
      "SLFH-.*TW.*",
      "[]🇨🇳 台湾节点",
      "[]🚀 节点选择",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "📺 哔哩哔哩",
    "type": "select",
    "items": [
      "[]🎯 全球直连",
      "SLFH-.*TW.*",
      "SLFH-.*HK.*",
      "[]🇨🇳 台湾节点",
      "[]🇭🇰 香港节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "🌍 国外媒体",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "SLFH-.*",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "🌏 国内媒体",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🇨🇳 台湾节点",
      "[]🇭🇰 香港节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "📢 谷歌FCM",
    "type": "select",
    "items": [
      "[]DIRECT",
      "SLFH-.*",
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "Ⓜ️ 微软Bing",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "Ⓜ️ 微软云盘",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "Ⓜ️ 微软服务",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "🍎 苹果服务",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "🎶 网易音乐",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择",
      "(网易|音乐|解锁|Music|NetEase)"
    ]
  },
  {
    "name": "🌳 Domestic",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择"
    ]
  },
  {
    "name": "⚡️ Foreign",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "[]🚀 手动切换",
      "[]DIRECT"
    ]
  },
  {
    "name": "🪐 special-to-home",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择"
    ]
  },
  {
    "name": "🎯 全球直连",
    "type": "select",
    "items": [
      "[]DIRECT",
      "[]🚀 节点选择"
    ]
  },
  {
    "name": "🛑 广告拦截",
    "type": "select",
    "items": [
      "[]REJECT",
      "[]DIRECT"
    ]
  },
  {
    "name": "🍃 应用净化",
    "type": "select",
    "items": [
      "[]REJECT",
      "[]DIRECT"
    ]
  },
  {
    "name": "🐟 漏网之鱼",
    "type": "select",
    "items": [
      "[]🚀 节点选择",
      "[]DIRECT",
      "[]🇨🇳 台湾节点",
      "[]🇯🇵 日本节点",
      "[]🇸🇬 狮城节点",
      "[]🇺🇲 美国节点",
      "[]🇭🇰 香港节点",
      "[]🇰🇷 韩国节点",
      "[]🚀 手动切换"
    ]
  },
  {
    "name": "🇨🇳 台湾节点",
    "type": "url-test",
    "items": [
      "(台|新北|彰化|TW|Taiwan)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇯🇵 日本节点",
    "type": "url-test",
    "items": [
      "(日本|川日|东京|大阪|泉日|埼玉|沪日|深日|JP|Japan)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇸🇬 狮城节点",
    "type": "url-test",
    "items": [
      "(新加坡|狮城|SG|Singapore)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇺🇲 美国节点",
    "type": "url-test",
    "items": [
      "(美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|US|United States)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇭🇰 香港节点",
    "type": "url-test",
    "items": [
      "(港|HK|hk|Hong Kong|HongKong|hongkong)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇰🇷 韩国节点",
    "type": "url-test",
    "items": [
      "(KR|Korea|KOR|首尔|韩|韓)"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🕊️ feiniao-url-test",
    "type": "url-test",
    "items": [
      ".*feiniao.*",
      "[]REJECT"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🕊️ feiniao",
    "type": "fallback",
    "items": [
      "[]🥑 feiniao-select",
      "[]🕊️ feiniao-url-test"
    ],
    "url": "http://www.gstatic.com/generate_204",
    "interval": 120,
    "timeout": 1000
  }
];

  config["proxy-groups"] = groupSpecs.map((spec) => {
    const group = {
      name: spec.name,
      type: spec.type,
      proxies: expandGroupItems(spec.items, proxyNames),
    };
    if (spec.url) group.url = spec.url;
    if (spec.interval !== undefined) group.interval = spec.interval;
    if (spec.timeout !== undefined) group.timeout = spec.timeout;
    if (spec.tolerance !== undefined) group.tolerance = spec.tolerance;
    return group;
  });

  const providerUrls = {
  "A-customize-domestic": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-customize-domestic.list",
  "A-customize-foreign": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-customize-foreign.list",
  "A-customize-ipv6": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-customize-ipv6.list",
  "A-emby": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-emby.list",
  "A-customize-special-site": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-customize-special-site.list",
  "A-customize-special-home": "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/master/Clash/A-customize-special-home.list",
  "LocalAreaNetwork": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list",
  "UnBan": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/UnBan.list",
  "BanAD": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanAD.list",
  "BanProgramAD": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanProgramAD.list",
  "GoogleFCM": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/GoogleFCM.list",
  "GoogleCN": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/GoogleCN.list",
  "SteamCN": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/SteamCN.list",
  "Bing": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Bing.list",
  "OneDrive": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/OneDrive.list",
  "Microsoft": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Microsoft.list",
  "Apple": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Apple.list",
  "Telegram": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list",
  "AI": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/AI.list",
  "OpenAi": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list",
  "NetEaseMusic": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/NetEaseMusic.list",
  "Epic": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Epic.list",
  "Origin": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Origin.list",
  "Sony": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Sony.list",
  "Steam": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Steam.list",
  "Nintendo": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Nintendo.list",
  "YouTube": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/YouTube.list",
  "Netflix": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Netflix.list",
  "Bahamut": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Bahamut.list",
  "BilibiliHMT": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/BilibiliHMT.list",
  "Bilibili": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Bilibili.list",
  "ChinaMedia": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaMedia.list",
  "ProxyMedia": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list",
  "Docker": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/Docker.list",
  "ProxyGFWlist": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyGFWlist.list",
  "ChinaDomain": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list",
  "ChinaCompanyIp": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaCompanyIp.list",
  "Download": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Download.list"
};

  const ruleProviders = {};
  for (const [name, url] of Object.entries(providerUrls)) {
    ruleProviders[name] = {
      type: "http",
      behavior: "classical",
      format: "text",
      url,
      interval: 86400,
    };
  }
  config["rule-providers"] = ruleProviders;

  config.rules = [
  "RULE-SET,A-customize-domestic,🌳 Domestic",
  "RULE-SET,A-customize-foreign,⚡️ Foreign",
  "RULE-SET,A-customize-ipv6,☣️ ipv6",
  "RULE-SET,A-emby,📺 emby",
  "RULE-SET,A-customize-special-site,👿 special-sites",
  "RULE-SET,A-customize-special-home,🪐 special-to-home",
  "RULE-SET,LocalAreaNetwork,🎯 全球直连",
  "RULE-SET,UnBan,🎯 全球直连",
  "RULE-SET,BanAD,🛑 广告拦截",
  "RULE-SET,BanProgramAD,🍃 应用净化",
  "RULE-SET,GoogleFCM,📢 谷歌FCM",
  "RULE-SET,GoogleCN,🎯 全球直连",
  "RULE-SET,SteamCN,🎯 全球直连",
  "RULE-SET,Bing,Ⓜ️ 微软Bing",
  "RULE-SET,OneDrive,Ⓜ️ 微软云盘",
  "RULE-SET,Microsoft,Ⓜ️ 微软服务",
  "RULE-SET,Apple,🍎 苹果服务",
  "RULE-SET,Telegram,📲 电报消息",
  "RULE-SET,AI,💬 Ai平台",
  "RULE-SET,OpenAi,💬 Ai平台",
  "RULE-SET,NetEaseMusic,🎶 网易音乐",
  "RULE-SET,Epic,🎮 游戏平台",
  "RULE-SET,Origin,🎮 游戏平台",
  "RULE-SET,Sony,🎮 游戏平台",
  "RULE-SET,Steam,🎮 游戏平台",
  "RULE-SET,Nintendo,🎮 游戏平台",
  "RULE-SET,YouTube,📹 油管视频",
  "RULE-SET,Netflix,🎥 奈飞视频",
  "RULE-SET,Bahamut,📺 巴哈姆特",
  "RULE-SET,BilibiliHMT,📺 哔哩哔哩",
  "RULE-SET,Bilibili,📺 哔哩哔哩",
  "RULE-SET,ChinaMedia,🌏 国内媒体",
  "RULE-SET,ProxyMedia,🌍 国外媒体",
  "RULE-SET,Docker,🐳 Docker",
  "RULE-SET,ProxyGFWlist,🚀 节点选择",
  "RULE-SET,ChinaDomain,🎯 全球直连",
  "RULE-SET,ChinaCompanyIp,🎯 全球直连",
  "RULE-SET,Download,🎯 全球直连",
  "GEOIP,CN,🎯 全球直连",
  "MATCH,🐟 漏网之鱼"
];

  return config;
}

// Sub-Store「文件 -> Mihomo 配置文件 -> 脚本操作」兼容入口
if (
  typeof ProxyUtils !== "undefined" &&
  (typeof $content !== "undefined" || typeof $files !== "undefined")
) {
  const rawYaml = typeof $content !== "undefined" ? $content : $files[0];
  let cfg = ProxyUtils.yaml.safeLoad(rawYaml) || {};
  if (cfg["mixed-port"] === undefined && cfg.port === undefined) {
    cfg["mixed-port"] = 7890;
  }
  if (cfg["allow-lan"] === undefined) cfg["allow-lan"] = true;
  if (!cfg.mode) cfg.mode = "rule";
  if (!cfg["log-level"]) cfg["log-level"] = "info";
  if (!cfg.dns) {
    cfg.dns = {
      enable: true,
      "enhanced-mode": "fake-ip",
      "fake-ip-range": "198.18.0.1/16",
      nameserver: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
      fallback: ["https://1.1.1.1/dns-query", "https://dns.google/dns-query"],
    };
  }
  cfg = main(cfg);
  const dumpYaml = ProxyUtils.yaml.dump || ProxyUtils.yaml.safeDump;
  $content = dumpYaml(cfg);
}
