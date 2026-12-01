# -*- coding: utf-8 -*-
"""Convert a Subconverter/ACL4SSR .ini config into a Mihomo (Clash.Meta) override YAML.

Uses Python's standard library only (no PyYAML required).
"""

from __future__ import annotations

import argparse
import json
import re
import urllib.request
from pathlib import Path
from typing import Any

DEFAULT_INI_URL = (
    "https://raw.githubusercontent.com/patialo/ACL4SSR-fork/"
    "master/Clash/config/ACL4SSR_Online_Full.ini"
)

# Matches Subconverter negative-lookahead exclusion pattern: (^(?!.*(<inner>)).*)
NEGATIVE_LOOKAHEAD_RE = re.compile(r"^\(\^\(\?!\.\*\((.+)\)\)\.\*\)$")


def yaml_str(value: str) -> str:
    """Quote a string safely as a YAML double-quoted scalar."""
    return json.dumps(value, ensure_ascii=False)


def normalize_github_url(url: str) -> str:
    """Convert GitHub blob URLs to raw.githubusercontent.com URLs."""
    blob_prefix = "https://github.com/"
    if url.startswith(blob_prefix) and "/blob/" in url:
        rest = url[len(blob_prefix) :]
        user_repo, branch_and_path = rest.split("/blob/", 1)
        return f"https://raw.githubusercontent.com/{user_repo}/{branch_and_path}"
    return url


def fetch_or_read_ini(source: str) -> str:
    """Read INI text from a local file path or HTTP(S) URL."""
    if source.startswith(("http://", "https://")):
        url = normalize_github_url(source)
        req = urllib.request.Request(url, headers={"User-Agent": "ini-to-mihomo/1.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.read().decode("utf-8-sig")
    return Path(source).read_text(encoding="utf-8-sig")


def make_provider_name(url: str, used_names: set[str]) -> str:
    """Derive a unique rule-provider name from a ruleset URL."""
    filename = url.rstrip("/").split("/")[-1]
    base = filename.rsplit(".", 1)[0] if "." in filename else filename
    base = re.sub(r"[^A-Za-z0-9._-]+", "-", base).strip("-") or "ruleset"
    name = base
    idx = 2
    while name in used_names:
        name = f"{base}-{idx}"
        idx += 1
    used_names.add(name)
    return name


def parse_ruleset_line(
    value: str,
    rule_providers: dict[str, dict[str, Any]],
    rules: list[str],
    used_names: set[str],
    interval: int,
) -> None:
    """Parse one `ruleset=Group,RuleOrURL` entry into rule-providers / rules."""
    if "," not in value:
        return
    group, target = value.split(",", 1)
    group = group.strip()
    target = target.strip()

    if target.startswith("[]"):
        inline = target[2:].strip()
        if inline == "FINAL":
            rules.append(f"MATCH,{group}")
            return

        # Format: []RULE_TYPE,ARG[,no-resolve] -> RULE_TYPE,ARG,GROUP[,no-resolve]
        parts = [p.strip() for p in inline.split(",")]
        if len(parts) >= 2 and parts[-1] == "no-resolve":
            body = ",".join(parts[:-1])
            rules.append(f"{body},{group},no-resolve")
        else:
            rules.append(f"{inline},{group}")
        return

    provider_name = make_provider_name(target, used_names)
    rule_providers[provider_name] = {
        "type": "http",
        "behavior": "classical",
        "format": "text",
        "url": target,
        "interval": interval,
    }
    rules.append(f"RULE-SET,{provider_name},{group}")


def parse_proxy_group_line(value: str) -> dict[str, Any]:
    """Parse one `custom_proxy_group=...` entry into a Mihomo proxy-group dict."""
    parts = value.split("`")
    if len(parts) < 3:
        raise ValueError(f"Invalid custom_proxy_group line: {value}")

    name = parts[0].strip()
    group_type = parts[1].strip()
    items = parts[2:]

    test_url = None
    interval = None
    timeout_ms = None
    tolerance = None

    if group_type in {"url-test", "fallback", "load-balance"}:
        if len(items) < 2:
            raise ValueError(f"Missing test_url/timing in {group_type} group: {value}")
        timing = items[-1].strip()
        test_url = items[-2].strip()
        items = items[:-2]

        timing_parts = timing.split(",")
        if len(timing_parts) >= 1 and timing_parts[0].strip():
            interval = int(timing_parts[0].strip())
        # Subconverter timeout is in seconds; Mihomo proxy-group timeout is in ms.
        if len(timing_parts) >= 2 and timing_parts[1].strip():
            timeout_ms = int(float(timing_parts[1].strip()) * 1000)
        if len(timing_parts) >= 3 and timing_parts[2].strip():
            tolerance = int(timing_parts[2].strip())

    raw_items = [raw_item.strip() for raw_item in items if raw_item.strip()]
    proxies: list[str] = []
    include_regexes: list[str] = []
    exclude_regexes: list[str] = []

    for item in raw_items:
        if item.startswith("[]"):
            proxies.append(item[2:])
            continue

        neg_match = NEGATIVE_LOOKAHEAD_RE.match(item)
        if neg_match:
            exclude_regexes.append(f"({neg_match.group(1)})")
        else:
            include_regexes.append(item)

    group: dict[str, Any] = {
        "name": name,
        "type": group_type,
        "_raw_items": raw_items,
    }
    if test_url:
        group["url"] = test_url
    if interval is not None:
        group["interval"] = interval
    if timeout_ms is not None:
        group["timeout"] = timeout_ms
    if tolerance is not None:
        group["tolerance"] = tolerance
    if proxies:
        group["proxies"] = proxies

    if include_regexes or exclude_regexes:
        group["include-all"] = True
        if include_regexes:
            group["filter"] = "|".join(include_regexes)
        if exclude_regexes:
            group["exclude-filter"] = "|".join(exclude_regexes)

    return group


def parse_ini(
    ini_text: str, ruleset_interval: int = 86400
) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]], list[str]]:
    """Parse INI content into proxy_groups, rule_providers, and rules."""
    rule_providers: dict[str, dict[str, Any]] = {}
    rules: list[str] = []
    proxy_groups: list[dict[str, Any]] = []
    used_provider_names: set[str] = set()

    for raw_line in ini_text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith((";", "#", "[")):
            continue

        if line.startswith("ruleset="):
            parse_ruleset_line(
                line[len("ruleset=") :],
                rule_providers,
                rules,
                used_provider_names,
                ruleset_interval,
            )
        elif line.startswith("custom_proxy_group="):
            proxy_groups.append(
                parse_proxy_group_line(line[len("custom_proxy_group=") :])
            )

    return proxy_groups, rule_providers, rules


def convert_ini_to_mihomo_yaml(ini_text: str, ruleset_interval: int = 86400) -> str:
    """Convert Subconverter INI content to a Mihomo override YAML string."""
    proxy_groups, rule_providers, rules = parse_ini(ini_text, ruleset_interval)

    lines: list[str] = [
        "# Mihomo (Clash.Meta) 覆写配置文件",
        "# 由 Subconverter INI 自动转换生成（适用于 Clash Verge Rev / Mihomo Party / FlClash 等）",
        "",
        "proxy-groups:",
    ]

    for group in proxy_groups:
        lines.append(f"  - name: {yaml_str(group['name'])}")
        lines.append(f"    type: {group['type']}")
        for key in ("url", "interval", "timeout", "tolerance"):
            if key in group:
                val = yaml_str(group[key]) if isinstance(group[key], str) else str(group[key])
                lines.append(f"    {key}: {val}")
        if "proxies" in group:
            lines.append("    proxies:")
            for proxy_name in group["proxies"]:
                lines.append(f"      - {yaml_str(proxy_name)}")
        if group.get("include-all"):
            lines.append("    include-all: true")
        if "filter" in group:
            lines.append(f"    filter: {yaml_str(group['filter'])}")
        if "exclude-filter" in group:
            lines.append(f"    exclude-filter: {yaml_str(group['exclude-filter'])}")

    lines.append("")
    lines.append("rule-providers:")
    for name, cfg in rule_providers.items():
        lines.append(f"  {name}:")
        lines.append(f"    type: {cfg['type']}")
        lines.append(f"    behavior: {cfg['behavior']}")
        lines.append(f"    format: {cfg['format']}")
        lines.append(f"    url: {yaml_str(cfg['url'])}")
        lines.append(f"    interval: {cfg['interval']}")

    lines.append("")
    lines.append("rules:")
    for rule in rules:
        lines.append(f"  - {yaml_str(rule)}")

    lines.append("")
    return "\n".join(lines)


def convert_ini_to_override_js(ini_text: str, ruleset_interval: int = 86400) -> str:
    """Convert Subconverter INI into a universal Clash Verge & Sub-Store JS script."""
    proxy_groups, rule_providers, rules = parse_ini(ini_text, ruleset_interval)

    group_specs: list[dict[str, Any]] = []
    for group in proxy_groups:
        spec: dict[str, Any] = {
            "name": group["name"],
            "type": group["type"],
            "items": group["_raw_items"],
        }
        for key in ("url", "interval", "timeout", "tolerance"):
            if key in group:
                spec[key] = group[key]
        group_specs.append(spec)

    provider_urls = {name: cfg["url"] for name, cfg in rule_providers.items()}

    return f"""// Clash Verge Rev & Sub-Store 通用扩展脚本（由 GitHub Actions / Python 自动生成）
// 100% 保留原始节点顺序、组内混排顺序及负向正则
// 1. Clash Verge Rev：粘贴到「全局扩展脚本」或单个订阅的「扩展配置 -> 脚本」
// 2. Sub-Store：在「文件 -> Mihomo 配置文件 -> 脚本操作」中填入此文件的 GitHub Raw 链接

function expandGroupItems(items, proxyNames) {{
  const result = [];
  const seen = new Set();

  const pushUnique = (name) => {{
    if (!seen.has(name)) {{
      seen.add(name);
      result.push(name);
    }}
  }};

  for (const item of items) {{
    if (item.startsWith("[]")) {{
      pushUnique(item.slice(2));
    }} else {{
      const re = new RegExp(item);
      for (const name of proxyNames) {{
        if (re.test(name)) {{
          pushUnique(name);
        }}
      }}
    }}
  }}

  if (result.length === 0) {{
    result.push("DIRECT");
  }}
  return result;
}}

function main(config) {{
  const proxyNames = Array.isArray(config.proxies)
    ? config.proxies.map((p) => p.name)
    : [];

  const groupSpecs = {json.dumps(group_specs, ensure_ascii=False, indent=2)};

  config["proxy-groups"] = groupSpecs.map((spec) => {{
    const group = {{
      name: spec.name,
      type: spec.type,
      proxies: expandGroupItems(spec.items, proxyNames),
    }};
    if (spec.url) group.url = spec.url;
    if (spec.interval !== undefined) group.interval = spec.interval;
    if (spec.timeout !== undefined) group.timeout = spec.timeout;
    if (spec.tolerance !== undefined) group.tolerance = spec.tolerance;
    return group;
  }});

  const providerUrls = {json.dumps(provider_urls, ensure_ascii=False, indent=2)};

  const ruleProviders = {{}};
  for (const [name, url] of Object.entries(providerUrls)) {{
    ruleProviders[name] = {{
      type: "http",
      behavior: "classical",
      format: "text",
      url,
      interval: {ruleset_interval},
    }};
  }}
  config["rule-providers"] = ruleProviders;

  config.rules = {json.dumps(rules, ensure_ascii=False, indent=2)};

  return config;
}}

// Sub-Store「文件 -> Mihomo 配置文件 -> 脚本操作」兼容入口
if (
  typeof ProxyUtils !== "undefined" &&
  (typeof $content !== "undefined" || typeof $files !== "undefined")
) {{
  const rawYaml = typeof $content !== "undefined" ? $content : $files[0];
  let cfg = ProxyUtils.yaml.safeLoad(rawYaml) || {{}};
  if (cfg["mixed-port"] === undefined && cfg.port === undefined) {{
    cfg["mixed-port"] = 7890;
  }}
  if (cfg["allow-lan"] === undefined) cfg["allow-lan"] = true;
  if (!cfg.mode) cfg.mode = "rule";
  if (!cfg["log-level"]) cfg["log-level"] = "info";
  if (!cfg.dns) {{
    cfg.dns = {{
      enable: true,
      "enhanced-mode": "fake-ip",
      "fake-ip-range": "198.18.0.1/16",
      nameserver: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
      fallback: ["https://1.1.1.1/dns-query", "https://dns.google/dns-query"],
    }};
  }}
  cfg = main(cfg);
  const dumpYaml = ProxyUtils.yaml.dump || ProxyUtils.yaml.safeDump;
  $content = dumpYaml(cfg);
}}
"""


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert ACL4SSR/Subconverter .ini to Mihomo override .yaml and/or .js"
    )
    parser.add_argument(
        "-i",
        "--input",
        default=DEFAULT_INI_URL,
        help="Local path or URL to the Subconverter .ini file",
    )
    parser.add_argument(
        "-o",
        "--output",
        default="ACL4SSR_Online_Full_override.yaml",
        help="Output YAML file path (set empty string to skip)",
    )
    parser.add_argument(
        "--js-output",
        default="",
        help="Optional output JS file path for Clash Verge & Sub-Store",
    )
    parser.add_argument(
        "--interval",
        type=int,
        default=86400,
        help="Update interval (seconds) for rule-providers (default: 86400)",
    )
    args = parser.parse_args()

    ini_text = fetch_or_read_ini(args.input)

    if args.output:
        yaml_text = convert_ini_to_mihomo_yaml(ini_text, ruleset_interval=args.interval)
        Path(args.output).parent.mkdir(parents=True, exist_ok=True)
        Path(args.output).write_text(yaml_text, encoding="utf-8")
        print(f"Converted YAML -> {args.output}")

    if args.js_output:
        js_text = convert_ini_to_override_js(ini_text, ruleset_interval=args.interval)
        Path(args.js_output).parent.mkdir(parents=True, exist_ok=True)
        Path(args.js_output).write_text(js_text, encoding="utf-8")
        print(f"Converted JS -> {args.js_output}")


if __name__ == "__main__":
    main()