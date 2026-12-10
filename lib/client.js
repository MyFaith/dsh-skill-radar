window.__ModuleLoader__.load({ id: "dsh-skill-radar", factory: (require) => {
var module = { exports: {} };
var exports = module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
//#endregion
let react = require("react");
react = __toESM(react, 1);
let react_jsx_runtime = require("react/jsx-runtime");
//#region src/protocol.ts
const ENTRY_ID = "skill-radar";
const PACKAGE_NAME = "dsh-skill-radar";
const API_ROOT = "/api/skill-radar";
const RADAR_CONFIG_DEFAULTS = {
	enabled: true,
	autoCheckIntervalMinutes: 60,
	showUpdateBanner: true
};
//#endregion
//#region src/client/api.ts
function resolveApiUrl(path) {
	if (!path.startsWith("/") || typeof document === "undefined") return path;
	try {
		return new URL(path.slice(1), document.baseURI).href;
	} catch {
		return path;
	}
}
async function requestJson(url, init) {
	const res = await fetch(resolveApiUrl(url), {
		credentials: "same-origin",
		...init,
		headers: {
			"content-type": "application/json",
			...init?.headers ?? {}
		}
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
	return data;
}
var SkillRadarApi = class {
	getStatus() {
		return requestJson(`${API_ROOT}/status`);
	}
	getLocalSkills() {
		return requestJson(`${API_ROOT}/skills`);
	}
	getSkillDoc(name, file = "SKILL.md") {
		return requestJson(`${API_ROOT}/skill-doc?name=${encodeURIComponent(name)}&file=${encodeURIComponent(file)}`);
	}
	searchSkillsSh(query, limit = 24) {
		return requestJson(`${API_ROOT}/search?q=${encodeURIComponent(query.trim() || "skill")}&limit=${limit}`);
	}
	installSkill(source, skillId, installs) {
		return requestJson(`${API_ROOT}/install`, {
			method: "POST",
			body: JSON.stringify({
				source,
				skillId,
				installs
			})
		});
	}
	inspectRepoSkills(source) {
		return requestJson(`${API_ROOT}/inspect-repo`, {
			method: "POST",
			body: JSON.stringify({ source })
		});
	}
	installRepoSkills(source, skillIds) {
		return requestJson(`${API_ROOT}/install-repo`, {
			method: "POST",
			body: JSON.stringify({
				source,
				skillIds
			})
		});
	}
	checkUpdates() {
		return requestJson(`${API_ROOT}/check-updates`, {
			method: "POST",
			body: "{}"
		});
	}
	updateSkill(localName) {
		return requestJson(`${API_ROOT}/update`, {
			method: "POST",
			body: JSON.stringify({ localName })
		});
	}
	updateAll() {
		return requestJson(`${API_ROOT}/update`, {
			method: "POST",
			body: JSON.stringify({ all: true })
		});
	}
	toggleSkill(name, enabled) {
		return requestJson(`${API_ROOT}/toggle`, {
			method: "POST",
			body: JSON.stringify({
				name,
				enabled
			})
		});
	}
	deleteSkill(name) {
		return requestJson(`${API_ROOT}/delete`, {
			method: "POST",
			body: JSON.stringify({ name })
		});
	}
	getTrash() {
		return requestJson(`${API_ROOT}/trash`);
	}
	restoreFromTrash(id) {
		return requestJson(`${API_ROOT}/trash/restore`, {
			method: "POST",
			body: JSON.stringify({ id })
		});
	}
	deleteFromTrash(id) {
		return requestJson(`${API_ROOT}/trash/delete`, {
			method: "POST",
			body: JSON.stringify({ id })
		});
	}
	emptyTrash() {
		return requestJson(`${API_ROOT}/trash/empty`, {
			method: "POST",
			body: "{}"
		});
	}
};
//#endregion
//#region src/client/icons.tsx
function IconSkillRadar16({ size = 16, hasUpdates = false }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
		style: {
			position: "relative",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			width: size,
			height: size
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
			width: size,
			height: size,
			viewBox: "0 0 16 16",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "8",
					r: "6.25",
					stroke: "currentColor",
					strokeWidth: "1.3"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "8",
					r: "3.2",
					stroke: "currentColor",
					strokeWidth: "1.1",
					strokeOpacity: "0.65"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "8",
					r: "1.2",
					fill: "currentColor"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M8 8L12.4 3.6",
					stroke: "currentColor",
					strokeWidth: "1.3",
					strokeLinecap: "round"
				})
			]
		}), hasUpdates && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			title: "发现 Skill 更新",
			style: {
				position: "absolute",
				top: -1,
				right: -1,
				width: 7,
				height: 7,
				borderRadius: "999px",
				backgroundColor: "#f59e0b",
				border: "1.5px solid var(--dsh-bg, #18181b)"
			}
		})]
	});
}
//#endregion
//#region src/client/locales.ts
const zh = {
	"entry.label": "技能雷达",
	"nav.title": "技能雷达",
	"nav.subtitle": "管理本地 Skills、搜索在线技能并自动检测更新",
	"tab.local": "已安装",
	"tab.discover": "市场",
	"tab.trash": "回收站",
	"action.checkUpdates": "检测更新",
	"action.checking": "检测中…",
	"action.updateAll": "全部更新",
	"action.update": "更新",
	"action.install": "安装",
	"action.installing": "安装中…",
	"action.installed": "已安装",
	"action.enable": "启用",
	"action.disable": "停用",
	"action.delete": "移至回收站",
	"action.restore": "恢复",
	"action.emptyTrash": "清空回收站",
	"action.deleteForever": "彻底删除",
	"banner.updatesAvailable": "发现 {count} 个 Skill 有新版本可用",
	"badge.update": "有更新",
	"config.title": "技能雷达设置",
	"config.enabled": "启用插件",
	"config.interval": "自动检测间隔（分钟）",
	"config.banner": "显示顶部更新提醒横幅"
};
const en = {
	"entry.label": "Skill Radar",
	"nav.title": "Skill Radar",
	"nav.subtitle": "Manage local skills, discover online skills, and detect updates",
	"tab.local": "Installed",
	"tab.discover": "Market",
	"tab.trash": "Trash",
	"action.checkUpdates": "Check Updates",
	"action.checking": "Checking…",
	"action.updateAll": "Update All",
	"action.update": "Update",
	"action.install": "Install",
	"action.installing": "Installing…",
	"action.installed": "Installed",
	"action.enable": "Enable",
	"action.disable": "Disable",
	"action.delete": "Move to Trash",
	"action.restore": "Restore",
	"action.emptyTrash": "Empty Trash",
	"action.deleteForever": "Delete Permanently",
	"banner.updatesAvailable": "{count} skill update(s) available",
	"badge.update": "Update",
	"config.title": "Skill Radar Settings",
	"config.enabled": "Enable Plugin",
	"config.interval": "Auto-check Interval (minutes)",
	"config.banner": "Show Top Update Reminder Banner"
};
//#endregion
//#region src/client/MarkdownView.tsx
function renderInline(text, onOpenRelativeLink, resolveRelativeHref) {
	const nodes = [];
	const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[([^\]]+)\]\(([^)]+)\))/g;
	let lastIndex = 0;
	let match;
	let key = 0;
	while ((match = tokenRe.exec(text)) !== null) {
		if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
		const token = match[0];
		if (token.startsWith("`")) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
			style: {
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
				fontSize: "0.9em",
				padding: "1px 5px",
				borderRadius: 4,
				backgroundColor: "var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,0.14))"
			},
			children: token.slice(1, -1)
		}, key++));
		else if (token.startsWith("**")) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: token.slice(2, -2) }, key++));
		else if (token.startsWith("*")) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("em", { children: token.slice(1, -1) }, key++));
		else if (match[2] && match[3]) {
			const href = match[3].trim();
			if (/^https?:\/\//i.test(href)) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				href,
				target: "_blank",
				rel: "noopener noreferrer",
				style: {
					color: "var(--dsw-alias-label-primary, inherit)",
					textDecoration: "underline",
					textUnderlineOffset: 2
				},
				children: match[2]
			}, key++));
			else if (onOpenRelativeLink) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				title: `打开 ${href}`,
				onClick: () => onOpenRelativeLink(href),
				style: {
					background: "none",
					border: "none",
					padding: 0,
					margin: 0,
					font: "inherit",
					color: "var(--dsw-alias-label-primary, inherit)",
					textDecoration: "underline",
					textUnderlineOffset: 2,
					cursor: "pointer"
				},
				children: match[2]
			}, key++));
			else {
				const externalHref = resolveRelativeHref?.(href);
				if (externalHref) nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
					href: externalHref,
					target: "_blank",
					rel: "noopener noreferrer",
					title: externalHref,
					style: {
						color: "var(--dsw-alias-label-primary, inherit)",
						textDecoration: "underline",
						textUnderlineOffset: 2
					},
					children: match[2]
				}, key++));
				else nodes.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					title: href,
					style: {
						textDecoration: "underline",
						textDecorationStyle: "dotted",
						textUnderlineOffset: 2,
						color: "var(--dsw-alias-label-primary, inherit)"
					},
					children: match[2]
				}, key++));
			}
		}
		lastIndex = match.index + token.length;
	}
	if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
	return nodes;
}
function splitFrontmatter(markdown) {
	const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
	if (!match) return { body: markdown };
	return {
		frontmatter: match[1].trim(),
		body: markdown.slice(match[0].length)
	};
}
function MarkdownView({ content, onOpenRelativeLink, resolveRelativeHref }) {
	const { frontmatter, body } = splitFrontmatter(content);
	const lines = body.split(/\r?\n/);
	const blocks = [];
	let i = 0;
	let key = 0;
	while (i < lines.length) {
		const line = lines[i];
		const trimmed = line.trim();
		if (!trimmed) {
			i++;
			continue;
		}
		if (trimmed.startsWith("<!--")) {
			if (trimmed.includes("-->")) {
				i++;
				continue;
			}
			i++;
			while (i < lines.length && !lines[i].includes("-->")) i++;
			i++;
			continue;
		}
		if (trimmed.startsWith("```")) {
			const lang = trimmed.slice(3).trim();
			const codeLines = [];
			i++;
			while (i < lines.length && !lines[i].trim().startsWith("```")) {
				codeLines.push(lines[i]);
				i++;
			}
			i++;
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: { margin: "8px 0" },
				children: [lang && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					style: {
						fontSize: 10.5,
						color: "var(--dsw-alias-label-secondary, #6b7280)",
						padding: "3px 10px",
						borderTopLeftRadius: 8,
						borderTopRightRadius: 8,
						border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
						borderBottom: "none",
						backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))"
					},
					children: lang
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
					style: {
						margin: 0,
						padding: "10px 12px",
						overflowX: "auto",
						fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
						fontSize: 12,
						lineHeight: 1.55,
						borderRadius: lang ? "0 0 8px 8px" : 8,
						border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
						backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))"
					},
					children: codeLines.join("\n")
				})]
			}, key++));
			continue;
		}
		if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("hr", { style: {
				border: "none",
				borderTop: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.22))",
				margin: "12px 0"
			} }, key++));
			i++;
			continue;
		}
		const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
		if (headingMatch) {
			const level = headingMatch[1].length;
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					fontSize: [
						18,
						15.5,
						14,
						13
					][level - 1] ?? 13,
					fontWeight: 600,
					margin: level === 1 ? "4px 0 8px" : "12px 0 6px",
					paddingBottom: level <= 2 ? 4 : 0,
					borderBottom: level <= 2 ? "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.16))" : "none"
				},
				children: renderInline(headingMatch[2], onOpenRelativeLink, resolveRelativeHref)
			}, key++));
			i++;
			continue;
		}
		if (trimmed.startsWith(">")) {
			const quoteLines = [];
			while (i < lines.length && lines[i].trim().startsWith(">")) {
				quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
				i++;
			}
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("blockquote", {
				style: {
					margin: "8px 0",
					padding: "6px 12px",
					borderLeft: "3px solid var(--dsw-alias-label-primary, #18181b)",
					backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))",
					color: "var(--dsw-alias-label-secondary, #6b7280)",
					borderRadius: "0 6px 6px 0"
				},
				children: renderInline(quoteLines.join(" "), onOpenRelativeLink, resolveRelativeHref)
			}, key++));
			continue;
		}
		if (/^[-*+]\s+/.test(trimmed)) {
			const items = [];
			while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
				items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
				i++;
			}
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				style: {
					margin: "6px 0",
					paddingLeft: 20,
					display: "flex",
					flexDirection: "column",
					gap: 4
				},
				children: items.map((it, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
					style: { lineHeight: 1.55 },
					children: renderInline(it, onOpenRelativeLink, resolveRelativeHref)
				}, idx))
			}, key++));
			continue;
		}
		if (/^\d+\.\s+/.test(trimmed)) {
			const items = [];
			while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
				items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
				i++;
			}
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
				style: {
					margin: "6px 0",
					paddingLeft: 20,
					display: "flex",
					flexDirection: "column",
					gap: 4
				},
				children: items.map((it, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
					style: { lineHeight: 1.55 },
					children: renderInline(it, onOpenRelativeLink, resolveRelativeHref)
				}, idx))
			}, key++));
			continue;
		}
		if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())) {
			const parseRow = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
			const headers = parseRow(line);
			i += 2;
			const rows = [];
			while (i < lines.length && lines[i].trim().startsWith("|")) {
				rows.push(parseRow(lines[i]));
				i++;
			}
			blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					overflowX: "auto",
					margin: "8px 0"
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
					style: {
						width: "100%",
						borderCollapse: "collapse",
						fontSize: 12,
						border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.22))"
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", {
						style: { backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))" },
						children: headers.map((h, idx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
							style: {
								textAlign: "left",
								padding: "6px 10px",
								border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
								fontWeight: 600
							},
							children: renderInline(h, onOpenRelativeLink, resolveRelativeHref)
						}, idx))
					}) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: rows.map((r, rIdx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: headers.map((_, cIdx) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
						style: {
							padding: "6px 10px",
							border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))"
						},
						children: renderInline(r[cIdx] ?? "", onOpenRelativeLink, resolveRelativeHref)
					}, cIdx)) }, rIdx)) })]
				})
			}, key++));
			continue;
		}
		const paraLines = [];
		while (i < lines.length && lines[i].trim() !== "" && !lines[i].trim().startsWith("```") && !/^#{1,4}\s+/.test(lines[i]) && !lines[i].trim().startsWith(">") && !/^[-*+]\s+/.test(lines[i].trim()) && !/^\d+\.\s+/.test(lines[i].trim()) && !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())) {
			paraLines.push(lines[i].trim());
			i++;
		}
		blocks.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
			style: {
				margin: "6px 0",
				lineHeight: 1.65
			},
			children: renderInline(paraLines.join(" "), onOpenRelativeLink, resolveRelativeHref)
		}, key++));
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			fontSize: 13,
			lineHeight: 1.6,
			color: "var(--dsw-alias-label-primary, inherit)"
		},
		children: [frontmatter && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
			style: {
				margin: "0 0 12px",
				padding: "8px 12px",
				borderRadius: 8,
				fontSize: 11.5,
				lineHeight: 1.5,
				whiteSpace: "pre-wrap",
				wordBreak: "break-word",
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
				color: "var(--dsw-alias-label-secondary, #6b7280)",
				backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.06))",
				border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.18))"
			},
			children: frontmatter
		}), blocks]
	});
}
//#endregion
//#region src/client/SkillRadarPanel.tsx
function Spinner({ size = 14 }) {
	const sw = size >= 20 ? 1.3 : 1.5;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 16 16",
		fill: "none",
		"aria-hidden": "true",
		style: { flexShrink: 0 },
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
			cx: "8",
			cy: "8",
			r: "6",
			stroke: "currentColor",
			strokeOpacity: "0.2",
			strokeWidth: sw
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: "M14 8a6 6 0 0 0-6-6",
			stroke: "currentColor",
			strokeWidth: sw,
			strokeLinecap: "round",
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("animateTransform", {
				attributeName: "transform",
				type: "rotate",
				from: "0 8 8",
				to: "360 8 8",
				dur: "0.75s",
				repeatCount: "indefinite"
			})
		})]
	});
}
function SegmentedControl({ options, value, onChange, size = "sm" }) {
	const groupRef = (0, react.useRef)(null);
	const itemRefs = (0, react.useRef)({});
	const [indicator, setIndicator] = (0, react.useState)({
		left: 0,
		width: 0,
		ready: false
	});
	const measure = (0, react.useCallback)(() => {
		const el = itemRefs.current[value];
		if (!el) return;
		setIndicator({
			left: el.offsetLeft,
			width: el.offsetWidth,
			ready: true
		});
	}, [value]);
	(0, react.useLayoutEffect)(() => {
		measure();
	}, [measure, options]);
	(0, react.useEffect)(() => {
		const group = groupRef.current;
		if (!group || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(() => measure());
		ro.observe(group);
		return () => ro.disconnect();
	}, [measure]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		ref: groupRef,
		style: {
			...s.segmentedGroup,
			position: "relative"
		},
		role: "tablist",
		children: [indicator.ready && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			style: {
				position: "absolute",
				top: 2,
				bottom: 2,
				left: 0,
				width: indicator.width,
				transform: `translateX(${indicator.left}px)`,
				borderRadius: 6,
				backgroundColor: "var(--dsw-alias-label-primary, #18181b)",
				transition: "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), width 0.24s cubic-bezier(0.22, 1, 0.36, 1)",
				pointerEvents: "none",
				zIndex: 0
			}
		}), options.map((opt) => {
			const active = value === opt.id;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				ref: (el) => {
					itemRefs.current[opt.id] = el;
				},
				type: "button",
				role: "tab",
				"aria-selected": active,
				className: "dsh-radar-seg-item",
				style: {
					...s.segmentedItem(active),
					padding: size === "md" ? "6px 14px" : "5px 12px",
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					position: "relative",
					zIndex: 1,
					backgroundColor: "transparent"
				},
				onClick: () => onChange(opt.id),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: opt.label }), typeof opt.count === "number" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					style: s.tabCount(active),
					children: opt.count
				})]
			}, opt.id);
		})]
	});
}
function IconDoc14() {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
		width: "14",
		height: "14",
		viewBox: "0 0 16 16",
		fill: "none",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: "M4 2.5h5.2L12.5 5.8V13a1 1 0 0 1-1 1h-7.5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z",
			stroke: "currentColor",
			strokeWidth: "1.35",
			strokeLinejoin: "round"
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: "M9 2.5V6h3.5M5.5 8.5h5M5.5 11h3.5",
			stroke: "currentColor",
			strokeWidth: "1.35",
			strokeLinecap: "round"
		})]
	});
}
function formatInstalls(count) {
	if (count >= 1e6) return `${(count / 1e6).toFixed(1)}M`;
	if (count >= 1e3) return `${(count / 1e3).toFixed(1)}k`;
	return String(count);
}
function formatRelativeTime(ts) {
	if (!ts) return "尚未检测";
	const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1e3));
	if (diffSec < 60) return "刚刚";
	const diffMin = Math.floor(diffSec / 60);
	if (diffMin < 60) return `${diffMin} 分钟前`;
	const diffHour = Math.floor(diffMin / 60);
	if (diffHour < 24) return `${diffHour} 小时前`;
	return `${Math.floor(diffHour / 24)} 天前`;
}
const s = {
	scrollShell: {
		width: "100%",
		height: "100%",
		minHeight: 0,
		overflow: "hidden",
		display: "flex",
		flexDirection: "column",
		boxSizing: "border-box"
	},
	root: {
		display: "flex",
		flexDirection: "column",
		gap: 10,
		padding: "12px 14px 0",
		color: "var(--dsw-alias-label-primary, inherit)",
		fontFamily: "var(--dsw-font-family, inherit)",
		fontSize: 13,
		maxWidth: 960,
		margin: "0 auto",
		width: "100%",
		height: "100%",
		minHeight: 0,
		boxSizing: "border-box"
	},
	listScrollArea: {
		flex: 1,
		minHeight: 0,
		overflowY: "auto",
		paddingBottom: 14,
		paddingRight: 6
	},
	header: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 12,
		flexWrap: "wrap"
	},
	titleWrap: {
		display: "flex",
		flexDirection: "column",
		gap: 2
	},
	title: {
		fontSize: 17,
		fontWeight: 600,
		margin: 0,
		display: "flex",
		alignItems: "center",
		gap: 8
	},
	subtitle: {
		fontSize: 12,
		color: "var(--dsw-alias-label-secondary, #6b7280)",
		margin: 0
	},
	banner: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10,
		padding: "8px 12px",
		borderRadius: 10,
		backgroundColor: "color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 14%, transparent)",
		border: "1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 40%, transparent)",
		color: "var(--dsw-alias-state-warn-primary, #d97706)",
		flexWrap: "wrap"
	},
	tabs: {
		display: "flex",
		alignItems: "center",
		gap: 20,
		borderBottom: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
		flexShrink: 0
	},
	tabBtn: (active) => ({
		padding: "8px 2px 10px",
		borderRadius: 0,
		border: "none",
		borderBottom: active ? "2px solid var(--dsw-alias-label-primary, #18181b)" : "2px solid transparent",
		marginBottom: -1,
		cursor: "pointer",
		fontSize: 13,
		fontWeight: active ? 600 : 500,
		backgroundColor: "transparent",
		color: active ? "var(--dsw-alias-label-primary, inherit)" : "var(--dsw-alias-label-secondary, #6b7280)",
		display: "inline-flex",
		alignItems: "center",
		gap: 6,
		transition: "color 0.15s ease, border-color 0.15s ease"
	}),
	tabCount: (active) => ({
		fontSize: 11,
		fontWeight: 500,
		fontVariantNumeric: "tabular-nums",
		lineHeight: "16px",
		padding: "0 6px",
		borderRadius: 999,
		backgroundColor: active ? "color-mix(in srgb, var(--dsw-alias-label-primary-foreground, #ffffff) 20%, transparent)" : "var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.14))",
		color: active ? "var(--dsw-alias-label-primary-foreground, #ffffff)" : "var(--dsw-alias-label-secondary, #6b7280)",
		border: "none",
		whiteSpace: "nowrap",
		transition: "all 0.15s ease"
	}),
	segmentedGroup: {
		display: "inline-flex",
		alignItems: "center",
		gap: 2,
		padding: 2,
		borderRadius: 8,
		backgroundColor: "color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 6%, transparent)",
		border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.2))",
		flexShrink: 0
	},
	segmentedItem: (active) => ({
		padding: "5px 12px",
		borderRadius: 6,
		border: "none",
		cursor: "pointer",
		fontSize: 13,
		fontWeight: active ? 600 : 500,
		backgroundColor: active ? "var(--dsw-alias-label-primary, #18181b)" : "transparent",
		color: active ? "var(--dsw-alias-label-primary-foreground, #ffffff)" : "var(--dsw-alias-label-secondary, #6b7280)",
		whiteSpace: "nowrap",
		transition: "all 0.15s ease"
	}),
	badge: (tone) => {
		const c = {
			amber: "var(--dsw-alias-state-warn-primary, #d97706)",
			blue: "var(--dsw-alias-label-primary, #18181b)",
			green: "var(--dsw-alias-state-success-primary, #16a34a)",
			muted: "var(--dsw-alias-label-secondary, #6b7280)"
		}[tone];
		return {
			fontSize: 11,
			fontWeight: 600,
			padding: "2px 7px",
			borderRadius: 999,
			backgroundColor: `color-mix(in srgb, ${c} 13%, transparent)`,
			color: c,
			border: `1px solid color-mix(in srgb, ${c} 32%, transparent)`,
			whiteSpace: "nowrap"
		};
	},
	btn: (variant = "secondary", disabled = false) => {
		const palette = {
			primary: {
				bg: "var(--dsw-alias-label-primary, #18181b)",
				fg: "var(--dsw-alias-label-primary-foreground, #ffffff)",
				bd: "transparent"
			},
			secondary: {
				bg: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.08))",
				fg: "var(--dsw-alias-label-primary, inherit)",
				bd: "var(--dsw-alias-border-l2, rgba(128,128,128,0.24))"
			},
			warning: {
				bg: "var(--dsw-alias-state-warn-primary, #d97706)",
				fg: "#ffffff",
				bd: "transparent"
			},
			danger: {
				bg: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 12%, transparent)",
				fg: "var(--dsw-alias-state-error-primary, #dc2626)",
				bd: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)"
			}
		}[variant];
		return {
			padding: "6px 12px",
			borderRadius: 7,
			border: `1px solid ${palette.bd}`,
			backgroundColor: palette.bg,
			color: palette.fg,
			fontSize: 12.5,
			fontWeight: 500,
			cursor: disabled ? "not-allowed" : "pointer",
			opacity: disabled ? .55 : 1,
			whiteSpace: "nowrap",
			transition: "all 0.15s ease"
		};
	},
	input: {
		flex: 1,
		minWidth: 180,
		padding: "8px 12px",
		borderRadius: 8,
		border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.28))",
		backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))",
		color: "var(--dsw-alias-label-primary, inherit)",
		fontSize: 13,
		outline: "none"
	},
	card: {
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 12,
		padding: "10px 12px",
		borderRadius: 10,
		border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
		backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.04))"
	}
};
const QUICK_STATE = {
	tab: "local",
	localQuery: "",
	localFilter: "all",
	remoteQuery: "",
	remoteSort: "default",
	remoteSkills: [],
	hasSearched: false,
	localSkills: [],
	trashSkills: [],
	status: null,
	loadedOnce: false
};
function SkillRadarPanel({ api, title = "技能雷达", showBanner = true, onStatusChange }) {
	const [tab, setTabState] = (0, react.useState)(QUICK_STATE.tab);
	const [status, setStatusState] = (0, react.useState)(QUICK_STATE.status);
	const [localSkills, setLocalSkillsState] = (0, react.useState)(QUICK_STATE.localSkills);
	const [trashSkills, setTrashSkillsState] = (0, react.useState)(QUICK_STATE.trashSkills);
	const [localQuery, setLocalQueryState] = (0, react.useState)(QUICK_STATE.localQuery);
	const [localFilter, setLocalFilterState] = (0, react.useState)(QUICK_STATE.localFilter);
	const [loadingLocal, setLoadingLocal] = (0, react.useState)(!QUICK_STATE.loadedOnce);
	const [remoteQuery, setRemoteQueryState] = (0, react.useState)(QUICK_STATE.remoteQuery);
	const [remoteSort, setRemoteSortState] = (0, react.useState)(QUICK_STATE.remoteSort);
	const [remoteSkills, setRemoteSkillsState] = (0, react.useState)(QUICK_STATE.remoteSkills);
	const [hasSearched, setHasSearchedState] = (0, react.useState)(QUICK_STATE.hasSearched);
	const [searchingRemote, setSearchingRemote] = (0, react.useState)(false);
	const setTab = (0, react.useCallback)((next) => {
		QUICK_STATE.tab = next;
		setTabState(next);
	}, []);
	const setStatus = (0, react.useCallback)((next) => {
		QUICK_STATE.status = next;
		setStatusState(next);
	}, []);
	const setLocalSkills = (0, react.useCallback)((next) => {
		QUICK_STATE.localSkills = next;
		QUICK_STATE.loadedOnce = true;
		setLocalSkillsState(next);
	}, []);
	const setTrashSkills = (0, react.useCallback)((next) => {
		QUICK_STATE.trashSkills = next;
		setTrashSkillsState(next);
	}, []);
	const setLocalQuery = (0, react.useCallback)((next) => {
		QUICK_STATE.localQuery = next;
		setLocalQueryState(next);
	}, []);
	const setLocalFilter = (0, react.useCallback)((next) => {
		QUICK_STATE.localFilter = next;
		setLocalFilterState(next);
	}, []);
	const setRemoteQuery = (0, react.useCallback)((next) => {
		QUICK_STATE.remoteQuery = next;
		setRemoteQueryState(next);
	}, []);
	const setRemoteSort = (0, react.useCallback)((next) => {
		QUICK_STATE.remoteSort = next;
		setRemoteSortState(next);
	}, []);
	const setRemoteSkills = (0, react.useCallback)((next) => {
		QUICK_STATE.remoteSkills = next;
		setRemoteSkillsState(next);
	}, []);
	const setHasSearched = (0, react.useCallback)((next) => {
		QUICK_STATE.hasSearched = next;
		setHasSearchedState(next);
	}, []);
	const [checkingUpdates, setCheckingUpdates] = (0, react.useState)(false);
	const [busyKey, setBusyKey] = (0, react.useState)(null);
	const [installProgress, setInstallProgress] = (0, react.useState)(null);
	const [installModal, setInstallModal] = (0, react.useState)(null);
	const [docModal, setDocModal] = (0, react.useState)(null);
	const [confirmDelete, setConfirmDelete] = (0, react.useState)(null);
	const [confirmTrashDelete, setConfirmTrashDelete] = (0, react.useState)(null);
	const [confirmEmptyTrash, setConfirmEmptyTrash] = (0, react.useState)(false);
	const [notice, setNotice] = (0, react.useState)(null);
	const refreshLocal = (0, react.useCallback)(async () => {
		if (!QUICK_STATE.loadedOnce) setLoadingLocal(true);
		try {
			const [st, list, trash] = await Promise.all([
				api.getStatus(),
				api.getLocalSkills(),
				api.getTrash()
			]);
			setStatus(st);
			setLocalSkills(list.skills);
			setTrashSkills(trash.skills);
			onStatusChange?.(st);
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setLoadingLocal(false);
		}
	}, [
		api,
		onStatusChange,
		setLocalSkills,
		setStatus,
		setTrashSkills
	]);
	const runSearch = (0, react.useCallback)(async (q) => {
		const trimmed = q.trim();
		if (trimmed.length < 2) {
			setNotice({
				type: "error",
				text: "请输入至少 2 个字符进行搜索"
			});
			return;
		}
		setSearchingRemote(true);
		setHasSearched(true);
		setNotice(null);
		try {
			const res = await api.searchSkillsSh(trimmed, 24);
			setRemoteSkills(res.skills);
		} catch (err) {
			setNotice({
				type: "error",
				text: `搜索失败: ${err instanceof Error ? err.message : String(err)}`
			});
		} finally {
			setSearchingRemote(false);
		}
	}, [api]);
	(0, react.useEffect)(() => {
		refreshLocal();
	}, [refreshLocal]);
	const handleResetRemoteSearch = (0, react.useCallback)(() => {
		setRemoteQuery("");
		setRemoteSkills([]);
		setHasSearched(false);
		setRemoteSort("default");
		setNotice(null);
	}, [
		setHasSearched,
		setRemoteQuery,
		setRemoteSkills,
		setRemoteSort
	]);
	const handleOpenLocalDoc = async (item, relFile = "SKILL.md", pushHistory = false) => {
		const prevSnapshot = pushHistory && docModal && !docModal.loading && !docModal.error ? [...docModal.history ?? [], {
			title: docModal.title,
			subtitle: docModal.subtitle,
			content: docModal.content,
			file: docModal.currentFile
		}] : [];
		setDocModal({
			skillName: item.name,
			currentFile: relFile,
			title: `${item.name} · ${relFile}`,
			subtitle: item.path,
			loading: true,
			content: "",
			history: prevSnapshot
		});
		try {
			const res = await api.getSkillDoc(item.name, relFile);
			setDocModal((prev) => ({
				skillName: item.name,
				currentFile: relFile,
				title: `${item.name} · ${relFile}`,
				subtitle: res.path || item.path,
				loading: false,
				content: res.content,
				history: prev?.history ?? prevSnapshot
			}));
		} catch (err) {
			setDocModal((prev) => prev ? {
				...prev,
				loading: false,
				error: err instanceof Error ? err.message : String(err)
			} : null);
		}
	};
	const handleOpenPreviewDoc = (skillId, content, subtitle, repoSource, repoSubpath) => {
		setDocModal({
			title: `${skillId} · SKILL.md`,
			subtitle,
			loading: false,
			content,
			repoSource,
			repoSubpath
		});
	};
	const handleCheckUpdates = async () => {
		setCheckingUpdates(true);
		setNotice(null);
		try {
			const res = await api.checkUpdates();
			await refreshLocal();
			if (res.updatesAvailable > 0) setNotice({
				type: "info",
				text: `检测完成：发现 ${res.updatesAvailable} 个 Skill 有新版本可用`
			});
			else setNotice({
				type: "info",
				text: `检测完成：已检查 ${res.checked} 个已跟踪 Skill，均为最新版本`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setCheckingUpdates(false);
		}
	};
	const handleUpdateAll = async () => {
		setBusyKey("__all__");
		setNotice(null);
		try {
			const res = await api.updateAll();
			await refreshLocal();
			setNotice({
				type: res.errors.length > 0 ? "error" : "info",
				text: `已更新 ${res.updated.length} 个 Skill${res.errors.length > 0 ? `，${res.errors.length} 个失败` : ""}`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const handleUpdateOne = async (localName) => {
		setBusyKey(`update:${localName}`);
		setNotice(null);
		try {
			await api.updateSkill(localName);
			await refreshLocal();
			setRemoteSkills(QUICK_STATE.remoteSkills.map((sk) => sk.localName === localName ? {
				...sk,
				installed: true,
				updateAvailable: false
			} : sk));
			setNotice({
				type: "info",
				text: `已更新 ${localName} 到最新版本`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const openInstallModal = async (item) => {
		setNotice(null);
		setInstallModal({
			item,
			loading: true,
			skills: [],
			selected: /* @__PURE__ */ new Set([item.skillId])
		});
		try {
			const sorted = [...(await api.inspectRepoSkills(item.source)).skills].sort((a, b) => {
				if (a.skillId === item.skillId) return -1;
				if (b.skillId === item.skillId) return 1;
				return a.skillId.localeCompare(b.skillId);
			});
			const defaultSelected = /* @__PURE__ */ new Set();
			if (sorted.some((sItem) => sItem.skillId === item.skillId)) defaultSelected.add(item.skillId);
			else if (sorted.length > 0) defaultSelected.add(sorted[0].skillId);
			setInstallModal({
				item,
				loading: false,
				skills: sorted,
				selected: defaultSelected
			});
		} catch (err) {
			setInstallModal((prev) => prev ? {
				...prev,
				loading: false,
				error: err instanceof Error ? err.message : String(err)
			} : null);
		}
	};
	const handleConfirmInstallModal = async () => {
		if (!installModal) return;
		const { item, selected } = installModal;
		const skillIds = Array.from(selected);
		if (skillIds.length === 0) return;
		setBusyKey(`install:${item.id}`);
		setNotice(null);
		setInstallModal(null);
		setInstallProgress({
			id: item.id,
			percent: 15,
			stage: "正在连接远程仓库…"
		});
		const timer = setInterval(() => {
			setInstallProgress((prev) => {
				if (!prev || prev.id !== item.id) return prev;
				if (prev.percent < 45) return {
					...prev,
					percent: prev.percent + 10,
					stage: "正在克隆仓库…"
				};
				if (prev.percent < 78) return {
					...prev,
					percent: prev.percent + 7,
					stage: `正在提取所选 ${skillIds.length} 个 Skill…`
				};
				if (prev.percent < 92) return {
					...prev,
					percent: prev.percent + 3,
					stage: "正在写入 ~/.dsh/skills…"
				};
				return prev;
			});
		}, 450);
		try {
			const res = await api.installRepoSkills(item.source, skillIds);
			clearInterval(timer);
			setInstallProgress({
				id: item.id,
				percent: 100,
				stage: "安装完成"
			});
			await refreshLocal();
			const installedIdSet = new Set(skillIds);
			setRemoteSkills(QUICK_STATE.remoteSkills.map((sk) => sk.source === item.source && installedIdSet.has(sk.skillId) ? {
				...sk,
				installed: true,
				updateAvailable: false,
				localName: sk.localName ?? sk.skillId
			} : sk));
			setNotice({
				type: "info",
				text: `已安装 ${res.count} 个 Skill：${res.installed.join("、")}`
			});
		} catch (err) {
			clearInterval(timer);
			setNotice({
				type: "error",
				text: `安装失败: ${err instanceof Error ? err.message : String(err)}`
			});
		} finally {
			clearInterval(timer);
			setInstallProgress(null);
			setBusyKey(null);
		}
	};
	const handleToggle = async (item) => {
		setBusyKey(`toggle:${item.name}`);
		setNotice(null);
		try {
			await api.toggleSkill(item.name, !item.enabled);
			await refreshLocal();
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const handleDelete = async (name) => {
		if (confirmDelete !== name) {
			setConfirmDelete(name);
			return;
		}
		setConfirmDelete(null);
		setBusyKey(`delete:${name}`);
		setNotice(null);
		try {
			await api.deleteSkill(name);
			await refreshLocal();
			setNotice({
				type: "info",
				text: `已将 ${name} 移至 ~/.dsh/skills/.trash`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const handleRestoreFromTrash = async (item) => {
		setBusyKey(`restore:${item.id}`);
		setNotice(null);
		try {
			const res = await api.restoreFromTrash(item.id);
			await refreshLocal();
			setNotice({
				type: "info",
				text: `已恢复 Skill "${res.name}"`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const handleDeleteFromTrash = async (item) => {
		if (confirmTrashDelete !== item.id) {
			setConfirmTrashDelete(item.id);
			return;
		}
		setConfirmTrashDelete(null);
		setBusyKey(`trash-delete:${item.id}`);
		setNotice(null);
		try {
			await api.deleteFromTrash(item.id);
			await refreshLocal();
			setNotice({
				type: "info",
				text: `已彻底删除 ${item.name}`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const handleEmptyTrash = async () => {
		if (!confirmEmptyTrash) {
			setConfirmEmptyTrash(true);
			return;
		}
		setConfirmEmptyTrash(false);
		setBusyKey("empty-trash");
		setNotice(null);
		try {
			const res = await api.emptyTrash();
			await refreshLocal();
			setNotice({
				type: "info",
				text: `已清空回收站（共清除 ${res.count} 个 Skill）`
			});
		} catch (err) {
			setNotice({
				type: "error",
				text: err instanceof Error ? err.message : String(err)
			});
		} finally {
			setBusyKey(null);
		}
	};
	const filteredLocal = (0, react.useMemo)(() => {
		const q = localQuery.trim().toLowerCase();
		return localSkills.filter((item) => {
			if (localFilter === "enabled" && !item.enabled) return false;
			if (localFilter === "updates" && !item.updateAvailable) return false;
			if (!q) return true;
			return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || (item.tracked?.source.toLowerCase().includes(q) ?? false);
		});
	}, [
		localSkills,
		localQuery,
		localFilter
	]);
	const sortedRemote = (0, react.useMemo)(() => {
		if (remoteSort === "default") return remoteSkills;
		const copy = [...remoteSkills];
		switch (remoteSort) {
			case "installs-desc": return copy.sort((a, b) => b.installs - a.installs);
			case "installs-asc": return copy.sort((a, b) => a.installs - b.installs);
			case "name-asc": return copy.sort((a, b) => a.name.localeCompare(b.name));
		}
	}, [remoteSkills, remoteSort]);
	const { customSkills, builtinSkills } = (0, react.useMemo)(() => {
		const custom = [];
		const builtin = [];
		for (const item of filteredLocal) if (item.origin === "builtin") builtin.push(item);
		else custom.push(item);
		return {
			customSkills: custom,
			builtinSkills: builtin
		};
	}, [filteredLocal]);
	const renderSkillCard = (item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: s.card,
		children: [
			!item.readonly && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				role: "checkbox",
				"aria-checked": item.enabled,
				title: item.enabled ? "已启用（点击停用）" : "已停用（点击启用）",
				disabled: busyKey === `toggle:${item.name}`,
				onClick: () => void handleToggle(item),
				style: {
					width: 18,
					height: 18,
					padding: 0,
					borderRadius: 5,
					border: item.enabled ? "1.5px solid var(--dsw-alias-label-primary, #18181b)" : "1.5px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.4))",
					backgroundColor: item.enabled ? "var(--dsw-alias-label-primary, #18181b)" : "transparent",
					color: item.enabled ? "var(--dsw-alias-label-primary-foreground, #ffffff)" : "transparent",
					display: "inline-flex",
					alignItems: "center",
					justifyContent: "center",
					cursor: busyKey === `toggle:${item.name}` ? "not-allowed" : "pointer",
					opacity: busyKey === `toggle:${item.name}` ? .55 : 1,
					flexShrink: 0,
					transition: "all 0.15s ease"
				},
				children: item.enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
					width: "11",
					height: "11",
					viewBox: "0 0 12 12",
					fill: "none",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
						d: "M2.5 6.2L4.8 8.5L9.5 3.5",
						stroke: "currentColor",
						strokeWidth: "1.7",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					})
				})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 4,
					minWidth: 0,
					flex: 1
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontWeight: 600,
									fontSize: 14
								},
								children: item.name
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: s.badge(item.enabled ? "green" : "muted"),
								children: item.enabled ? "已启用" : "已停用"
							}),
							item.updateAvailable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: s.badge("amber"),
								children: "有更新"
							})
						]
					}),
					item.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						title: item.description,
						style: {
							fontSize: 12,
							color: "var(--dsw-alias-label-secondary, #6b7280)",
							lineHeight: 1.45,
							display: "-webkit-box",
							WebkitLineClamp: 2,
							WebkitBoxOrient: "vertical",
							overflow: "hidden"
						},
						children: item.description
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							fontSize: 11,
							color: "var(--dsw-alias-label-secondary, #71717a)"
						},
						children: [item.path, item.tracked?.commitSha ? ` · 版本 ${item.tracked.commitSha.slice(0, 7)}` : ""]
					})
				]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 8,
					flexShrink: 0,
					flexWrap: "wrap"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						title: "查看 SKILL.md",
						"aria-label": `查看 ${item.name} 的 SKILL.md`,
						"data-variant": "secondary",
						style: {
							...s.btn("secondary", false),
							padding: "6px 8px",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center"
						},
						onClick: () => void handleOpenLocalDoc(item),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconDoc14, {})
					}),
					item.updateAvailable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-variant": "warning",
						style: s.btn("warning", busyKey === `update:${item.name}`),
						disabled: busyKey === `update:${item.name}`,
						onClick: () => void handleUpdateOne(item.name),
						children: busyKey === `update:${item.name}` ? "更新中…" : "更新"
					}),
					!item.readonly && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						"data-variant": "danger",
						style: s.btn("danger", busyKey === `delete:${item.name}`),
						disabled: busyKey === `delete:${item.name}`,
						onClick: () => void handleDelete(item.name),
						children: confirmDelete === item.name ? "确认删除?" : "删除"
					})
				]
			})
		]
	}, item.name);
	const updatesCount = status?.updatesAvailableCount ?? 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: s.scrollShell,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: `
        @keyframes dshRadarFadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dsh-radar-root button[data-variant="primary"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 84%, #808080) !important;
        }
        .dsh-radar-root button[data-variant="secondary"]:not(:disabled):hover {
          background-color: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.16)) !important;
        }
        .dsh-radar-root button[data-variant="warning"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d97706) 85%, #ffffff) !important;
        }
        .dsh-radar-root button[data-variant="danger"]:not(:disabled):hover {
          background-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 20%, transparent) !important;
        }
        .dsh-radar-root .dsh-radar-seg-item[aria-selected="false"]:hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-primary, #18181b) 7%, transparent) !important;
        }
        .dsh-radar-root .dsh-radar-icon-link:hover {
          background-color: var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.16)) !important;
        }
        .dsh-radar-root button:not(:disabled):active {
          transform: scale(0.98);
        }
        .dsh-radar-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .dsh-radar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .dsh-radar-scroll::-webkit-scrollbar-thumb {
          background-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #888) 35%, transparent);
          border-radius: 999px;
        }
        .dsh-radar-scroll::-webkit-scrollbar-thumb:hover {
          background-color: color-mix(in srgb, var(--dsw-alias-label-secondary, #888) 60%, transparent);
        }
      ` }),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsh-radar-root",
				style: s.root,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: s.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: s.titleWrap,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
								style: s.title,
								children: [title, updatesCount > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: s.badge("amber"),
									children: [updatesCount, " 个待更新"]
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								style: s.subtitle,
								children: [
									"管理本地 Skills（",
									status?.skillsDir ?? "~/.dsh/skills",
									"）· 上次检测: ",
									formatRelativeTime(status?.lastGlobalCheckAt)
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								gap: 8,
								alignItems: "center"
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", checkingUpdates),
									disabled: checkingUpdates,
									onClick: () => void handleCheckUpdates(),
									children: checkingUpdates ? "检测中…" : "检测更新"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", loadingLocal),
									disabled: loadingLocal,
									onClick: () => void refreshLocal(),
									children: "刷新"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
									href: "https://github.com/MyFaith/dsh-skill-radar",
									target: "_blank",
									rel: "noopener noreferrer",
									title: "访问 GitHub 仓库",
									"aria-label": "访问 GitHub 仓库",
									className: "dsh-radar-icon-link",
									style: {
										...s.btn("secondary", false),
										padding: "6px 9px",
										display: "inline-flex",
										alignItems: "center",
										justifyContent: "center",
										textDecoration: "none"
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
										width: "15",
										height: "15",
										viewBox: "0 0 16 16",
										fill: "currentColor",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" })
									})
								})
							]
						})]
					}),
					showBanner && updatesCount > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: s.banner,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								fontWeight: 500
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								"🔔 检测到 ",
								updatesCount,
								" 个已安装的 Skill 有新版本可用，建议及时更新。"
							] })
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								display: "flex",
								gap: 8
							},
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-variant": "warning",
								style: s.btn("warning", busyKey === "__all__"),
								disabled: busyKey === "__all__",
								onClick: () => void handleUpdateAll(),
								children: busyKey === "__all__" ? "更新中…" : "一键全部更新"
							})
						})]
					}),
					notice && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							padding: "8px 12px",
							borderRadius: 8,
							fontSize: 12,
							backgroundColor: notice.type === "error" ? "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)" : "var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.08))",
							border: `1px solid ${notice.type === "error" ? "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)" : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.25))"}`,
							color: notice.type === "error" ? "var(--dsw-alias-state-error-primary, #dc2626)" : "var(--dsw-alias-label-primary, inherit)",
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: notice.text }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setNotice(null),
							style: {
								background: "none",
								border: "none",
								color: "inherit",
								cursor: "pointer",
								fontSize: 14
							},
							children: "×"
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							display: "flex",
							alignItems: "center",
							flexShrink: 0
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
							size: "md",
							value: tab,
							onChange: setTab,
							options: [
								{
									id: "local",
									label: "已安装",
									count: localSkills.length
								},
								{
									id: "discover",
									label: "市场"
								},
								{
									id: "trash",
									label: "回收站",
									count: status?.trashCount ?? trashSkills.length
								}
							]
						})
					}),
					tab === "local" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 10,
							flex: 1,
							minHeight: 0,
							animation: "dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								gap: 8,
								alignItems: "center",
								flexWrap: "wrap",
								flexShrink: 0
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								type: "text",
								value: localQuery,
								onChange: (e) => setLocalQuery(e.target.value),
								placeholder: "过滤本地 Skill 名称或描述…",
								style: s.input
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								value: localFilter,
								onChange: setLocalFilter,
								options: [
									{
										id: "all",
										label: "全部"
									},
									{
										id: "enabled",
										label: "已启用"
									},
									{
										id: "updates",
										label: `待更新 (${updatesCount})`
									}
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-radar-scroll",
							style: s.listScrollArea,
							children: loadingLocal ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									padding: 24,
									textAlign: "center",
									color: "var(--dsh-text-muted, #a1a1aa)"
								},
								children: "正在加载本地 Skills…"
							}) : filteredLocal.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									padding: 24,
									textAlign: "center",
									color: "var(--dsh-text-muted, #6b7280)"
								},
								children: "暂无已安装的 Skill，可以切换到「市场」搜索并安装新技能。"
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 18,
									animation: "dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 8
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											padding: "0 2px"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													fontSize: 13,
													fontWeight: 600
												},
												children: "我的 Skills"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: s.tabCount(false),
												children: customSkills.length
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 11,
												color: "var(--dsw-alias-label-secondary, #6b7280)"
											},
											children: "支持启停、更新与卸载"
										})]
									}), customSkills.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											...s.card,
											justifyContent: "center",
											padding: "18px 14px",
											color: "var(--dsw-alias-label-secondary, #6b7280)",
											fontSize: 12
										},
										children: "暂无自行安装的 Skill，可前往「市场」搜索并安装。"
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 8
										},
										children: customSkills.map(renderSkillCard)
									})]
								}), builtinSkills.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 8
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											padding: "0 2px"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													fontSize: 13,
													fontWeight: 600
												},
												children: "DSH 内置 Skills"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: s.tabCount(false),
												children: builtinSkills.length
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 11,
												color: "var(--dsw-alias-label-secondary, #6b7280)"
											},
											children: "只读"
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 8
										},
										children: builtinSkills.map(renderSkillCard)
									})]
								})]
							}, `local-${localFilter}`)
						})]
					}, "tab-local") : tab === "discover" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 10,
							flex: 1,
							minHeight: 0,
							animation: "dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)"
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								onSubmit: (e) => {
									e.preventDefault();
									runSearch(remoteQuery);
								},
								style: {
									display: "flex",
									gap: 8,
									flexShrink: 0,
									flexWrap: "wrap",
									alignItems: "center"
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "text",
										value: remoteQuery,
										onChange: (e) => setRemoteQuery(e.target.value),
										placeholder: "输入关键词搜索技能（至少 2 个字符）…",
										style: s.input
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										type: "submit",
										"data-variant": "primary",
										style: {
											...s.btn("primary", searchingRemote),
											display: "inline-flex",
											alignItems: "center",
											gap: 6
										},
										disabled: searchingRemote,
										children: [searchingRemote && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Spinner, { size: 13 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: searchingRemote ? "搜索中…" : "搜索" })]
									}),
									(hasSearched || remoteQuery.trim().length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-variant": "secondary",
										style: s.btn("secondary", searchingRemote),
										disabled: searchingRemote,
										onClick: handleResetRemoteSearch,
										children: "重置"
									})
								]
							}),
							hasSearched && !searchingRemote && remoteSkills.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexShrink: 0,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									style: {
										fontSize: 12,
										color: "var(--dsw-alias-label-secondary, #6b7280)"
									},
									children: [
										"共 ",
										sortedRemote.length,
										" 个结果"
									]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
									value: remoteSort,
									onChange: setRemoteSort,
									options: [
										{
											id: "default",
											label: "相关度"
										},
										{
											id: "installs-desc",
											label: "安装量 ↓"
										},
										{
											id: "installs-asc",
											label: "安装量 ↑"
										},
										{
											id: "name-asc",
											label: "名称 A-Z"
										}
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dsh-radar-scroll",
								style: s.listScrollArea,
								children: searchingRemote ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										padding: "36px 24px",
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										justifyContent: "center",
										gap: 10,
										color: "var(--dsh-text-muted, #6b7280)"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Spinner, { size: 22 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "正在搜索…" })]
								}) : !hasSearched ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										padding: 24,
										textAlign: "center",
										color: "var(--dsh-text-muted, #6b7280)"
									},
									children: "输入关键词后点击搜索，即可查找并安装新技能。"
								}) : remoteSkills.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										padding: 24,
										textAlign: "center",
										color: "var(--dsh-text-muted, #a1a1aa)"
									},
									children: "未找到匹配的 Skill，试试其他关键词。"
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 8,
										animation: "dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)"
									},
									children: sortedRemote.map((item) => {
										const installing = busyKey === `install:${item.id}`;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												flexDirection: "column"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													...s.card,
													borderBottomLeftRadius: installModal?.item.id === item.id ? 0 : 10,
													borderBottomRightRadius: installModal?.item.id === item.id ? 0 : 10
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														display: "flex",
														flexDirection: "column",
														gap: 4,
														minWidth: 0,
														flex: 1
													},
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															style: {
																display: "flex",
																alignItems: "center",
																gap: 8,
																flexWrap: "wrap"
															},
															children: [
																/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	style: {
																		fontWeight: 600,
																		fontSize: 14
																	},
																	children: item.name
																}),
																/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																	title: `${item.installs.toLocaleString()} 次安装`,
																	style: {
																		display: "inline-flex",
																		alignItems: "center",
																		gap: 4,
																		fontSize: 11,
																		fontWeight: 500,
																		fontVariantNumeric: "tabular-nums",
																		color: "var(--dsw-alias-label-secondary, #6b7280)",
																		backgroundColor: "var(--dsw-alias-interactive-bg-hover, rgba(128, 128, 128, 0.1))",
																		padding: "2px 7px",
																		borderRadius: 6,
																		lineHeight: "16px"
																	},
																	children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																		width: "11",
																		height: "11",
																		viewBox: "0 0 16 16",
																		fill: "none",
																		"aria-hidden": "true",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																			d: "M8 2.5v7.5m0 0L5 7m3 3l3-3M3 13h10",
																			stroke: "currentColor",
																			strokeWidth: "1.5",
																			strokeLinecap: "round",
																			strokeLinejoin: "round"
																		})
																	}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: formatInstalls(item.installs) })]
																}),
																item.installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	style: s.badge("green"),
																	children: "已安装"
																}),
																item.updateAvailable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	style: s.badge("amber"),
																	children: "有更新"
																}),
																!item.githubSupported && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																	style: s.badge("muted"),
																	children: "暂不支持直接安装"
																})
															]
														}),
														/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															style: {
																fontSize: 12,
																color: "var(--dsw-alias-label-secondary, #6b7280)",
																display: "flex",
																alignItems: "center",
																gap: 8,
																flexWrap: "wrap"
															},
															children: [item.skillId && item.skillId !== item.name && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["ID: ", item.skillId] }), item.githubSupported && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
																href: `https://github.com/${item.source}`,
																target: "_blank",
																rel: "noopener noreferrer",
																style: {
																	color: "var(--dsw-alias-label-secondary, #6b7280)",
																	textDecoration: "none",
																	display: "inline-flex",
																	alignItems: "center",
																	gap: 5
																},
																children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																		width: "13",
																		height: "13",
																		viewBox: "0 0 16 16",
																		fill: "currentColor",
																		"aria-hidden": "true",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" })
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																		style: {
																			textDecoration: "underline",
																			textUnderlineOffset: 2
																		},
																		children: ["https://github.com/", item.source]
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
																		width: "11",
																		height: "11",
																		viewBox: "0 0 16 16",
																		fill: "none",
																		"aria-hidden": "true",
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
																			d: "M6 3H3.5A1.5 1.5 0 0 0 2 4.5v8A1.5 1.5 0 0 0 3.5 14h8a1.5 1.5 0 0 0 1.5-1.5V10M9.5 2H14m0 0v4.5M14 2L7.5 8.5",
																			stroke: "currentColor",
																			strokeWidth: "1.4",
																			strokeLinecap: "round",
																			strokeLinejoin: "round"
																		})
																	})
																]
															})]
														}),
														installing && installProgress?.id === item.id && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															style: {
																display: "flex",
																flexDirection: "column",
																gap: 5,
																marginTop: 6
															},
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
																style: {
																	display: "flex",
																	justifyContent: "space-between",
																	alignItems: "center",
																	fontSize: 11,
																	color: "var(--dsw-alias-label-secondary, #6b7280)"
																},
																children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: installProgress.stage }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
																	style: { fontVariantNumeric: "tabular-nums" },
																	children: [installProgress.percent, "%"]
																})]
															}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
																style: {
																	width: "100%",
																	height: 5,
																	borderRadius: 999,
																	backgroundColor: "var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
																	overflow: "hidden"
																},
																children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { style: {
																	width: `${installProgress.percent}%`,
																	height: "100%",
																	borderRadius: 999,
																	backgroundColor: "var(--dsw-alias-label-primary, #18181b)",
																	transition: "width 0.3s ease"
																} })
															})]
														})
													]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														display: "flex",
														gap: 6,
														flexShrink: 0,
														alignItems: "center"
													},
													children: item.updateAvailable && item.localName ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														"data-variant": "warning",
														style: s.btn("warning", busyKey === `update:${item.localName}`),
														disabled: busyKey === `update:${item.localName}`,
														onClick: () => void handleUpdateOne(item.localName),
														children: "更新"
													}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
														type: "button",
														"data-variant": item.installed ? "secondary" : "primary",
														style: {
															...s.btn(item.installed ? "secondary" : "primary", installing || !item.githubSupported),
															display: "inline-flex",
															alignItems: "center",
															gap: 6
														},
														disabled: installing || !item.githubSupported,
														onClick: () => {
															if (installModal?.item.id === item.id) setInstallModal(null);
															else openInstallModal(item);
														},
														children: [installing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Spinner, { size: 12 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: installing ? "安装中…" : installModal?.item.id === item.id ? "收起" : item.installed ? "重新获取" : "获取" })]
													})
												})]
											}), installModal?.item.id === item.id && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													padding: "12px 14px",
													borderRadius: "0 0 10px 10px",
													border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
													borderTop: "none",
													backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.03))",
													display: "flex",
													flexDirection: "column",
													gap: 10,
													animation: "dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)"
												},
												children: [installModal.error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													style: {
														padding: "8px 12px",
														borderRadius: 8,
														fontSize: 12,
														backgroundColor: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)",
														border: "1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)",
														color: "var(--dsw-alias-state-error-primary, #dc2626)"
													},
													children: installModal.error
												}), installModal.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													style: {
														padding: "18px 12px",
														display: "flex",
														alignItems: "center",
														justifyContent: "center",
														gap: 8,
														color: "var(--dsw-alias-label-secondary, #6b7280)",
														fontSize: 12.5
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Spinner, { size: 16 }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
														"正在扫描 ",
														installModal.item.source,
														" 内的 Skill…"
													] })]
												}) : installModal.skills.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															display: "flex",
															alignItems: "center",
															justifyContent: "space-between",
															gap: 8,
															flexWrap: "wrap"
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
															style: {
																fontSize: 12,
																color: "var(--dsw-alias-label-secondary, #6b7280)"
															},
															children: [
																"仓库内共 ",
																installModal.skills.length,
																" 个 Skill · 已选 ",
																installModal.selected.size,
																" 个"
															]
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															style: {
																display: "flex",
																gap: 6
															},
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																type: "button",
																"data-variant": "secondary",
																style: s.btn("secondary", false),
																onClick: () => {
																	setInstallModal((prev) => prev ? {
																		...prev,
																		selected: new Set(prev.skills.map((x) => x.skillId))
																	} : null);
																},
																children: "全选"
															}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																type: "button",
																"data-variant": "secondary",
																style: s.btn("secondary", false),
																onClick: () => {
																	setInstallModal((prev) => prev ? {
																		...prev,
																		selected: /* @__PURE__ */ new Set()
																	} : null);
																},
																children: "清空"
															})]
														})]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dsh-radar-scroll",
														style: {
															maxHeight: 280,
															overflowY: "auto",
															display: "flex",
															flexDirection: "column",
															gap: 6,
															paddingRight: 4
														},
														children: installModal.skills.map((sk) => {
															const checked = installModal.selected.has(sk.skillId);
															const isCurrent = sk.skillId === installModal.item.skillId;
															return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
																style: {
																	display: "flex",
																	alignItems: "center",
																	gap: 10,
																	padding: "8px 10px",
																	borderRadius: 8,
																	border: `1px solid ${checked ? "var(--dsw-alias-label-primary, #18181b)" : "var(--dsw-alias-border-l2, rgba(128,128,128,0.2))"}`,
																	backgroundColor: "var(--dsw-alias-bg-layer-1, transparent)",
																	cursor: "pointer"
																},
																children: [
																	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
																		type: "checkbox",
																		checked,
																		onChange: () => {
																			setInstallModal((prev) => {
																				if (!prev) return null;
																				const next = new Set(prev.selected);
																				if (next.has(sk.skillId)) next.delete(sk.skillId);
																				else next.add(sk.skillId);
																				return {
																					...prev,
																					selected: next
																				};
																			});
																		},
																		style: {
																			width: 15,
																			height: 15,
																			accentColor: "var(--dsw-alias-label-primary, #18181b)",
																			flexShrink: 0
																		}
																	}),
																	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
																		style: {
																			display: "flex",
																			flexDirection: "column",
																			gap: 2,
																			minWidth: 0,
																			flex: 1
																		},
																		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
																			style: {
																				display: "flex",
																				alignItems: "center",
																				gap: 6,
																				flexWrap: "wrap"
																			},
																			children: [
																				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																					style: {
																						fontWeight: 600,
																						fontSize: 13
																					},
																					children: sk.skillId
																				}),
																				isCurrent && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																					style: s.badge("blue"),
																					children: "当前"
																				}),
																				sk.installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																					style: s.badge("green"),
																					children: "已安装"
																				})
																			]
																		}), sk.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
																			title: sk.description,
																			style: {
																				fontSize: 11.5,
																				color: "var(--dsw-alias-label-secondary, #6b7280)",
																				lineHeight: 1.45,
																				display: "-webkit-box",
																				WebkitLineClamp: 2,
																				WebkitBoxOrient: "vertical",
																				overflow: "hidden"
																			},
																			children: sk.description
																		})]
																	}),
																	sk.content && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
																		type: "button",
																		title: "查看 SKILL.md",
																		"aria-label": `查看 ${sk.skillId} 的 SKILL.md`,
																		"data-variant": "secondary",
																		style: {
																			...s.btn("secondary", false),
																			padding: "5px 7px",
																			display: "inline-flex",
																			alignItems: "center",
																			justifyContent: "center",
																			flexShrink: 0
																		},
																		onClick: (e) => {
																			e.preventDefault();
																			e.stopPropagation();
																			handleOpenPreviewDoc(sk.skillId, sk.content, `${installModal.item.source} · ${sk.repoSubpath}`, installModal.item.source, sk.repoSubpath);
																		},
																		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconDoc14, {})
																	})
																]
															}, sk.skillId);
														})
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															display: "flex",
															justifyContent: "flex-end",
															gap: 8,
															paddingTop: 2
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															"data-variant": "secondary",
															style: s.btn("secondary", false),
															onClick: () => setInstallModal(null),
															children: "取消"
														}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
															type: "button",
															"data-variant": "primary",
															style: {
																...s.btn("primary", installModal.selected.size === 0),
																display: "inline-flex",
																alignItems: "center",
																gap: 6
															},
															disabled: installModal.selected.size === 0,
															onClick: () => void handleConfirmInstallModal(),
															children: [
																"确认安装 (",
																installModal.selected.size,
																")"
															]
														})]
													})
												] })]
											})]
										}, item.id);
									})
								}, `remote-${remoteSort}`)
							})
						]
					}, "tab-discover") : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 10,
							flex: 1,
							minHeight: 0,
							animation: "dshRadarFadeIn 0.18s cubic-bezier(0.22, 1, 0.36, 1)"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 8,
								flexShrink: 0
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								style: {
									fontSize: 12,
									color: "var(--dsw-alias-label-secondary, #6b7280)"
								},
								children: [
									"已删除的 Skill 暂存在 ",
									status?.skillsDir ? `${status.skillsDir}/.trash` : "~/.dsh/skills/.trash",
									"，可恢复或彻底清除"
								]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 8
								},
								children: [confirmEmptyTrash && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", false),
									onClick: () => setConfirmEmptyTrash(false),
									children: "取消"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "danger",
									style: s.btn("danger", trashSkills.length === 0 || busyKey === "empty-trash"),
									disabled: trashSkills.length === 0 || busyKey === "empty-trash",
									onClick: () => void handleEmptyTrash(),
									children: busyKey === "empty-trash" ? "清空中…" : confirmEmptyTrash ? "确认清空?" : "清空回收站"
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsh-radar-scroll",
							style: s.listScrollArea,
							children: loadingLocal ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									padding: 24,
									textAlign: "center",
									color: "var(--dsh-text-muted, #a1a1aa)"
								},
								children: "正在加载回收站…"
							}) : trashSkills.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									padding: 32,
									textAlign: "center",
									color: "var(--dsw-alias-label-secondary, #6b7280)",
									fontSize: 13
								},
								children: "回收站为空"
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8
								},
								children: trashSkills.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: s.card,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											flexDirection: "column",
											gap: 4,
											minWidth: 0,
											flex: 1
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													display: "flex",
													alignItems: "center",
													gap: 8,
													flexWrap: "wrap"
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: {
															fontWeight: 600,
															fontSize: 14
														},
														children: item.name
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: s.badge(item.wasEnabled ? "green" : "muted"),
														children: item.wasEnabled ? "原状态: 已启用" : "原状态: 已停用"
													}),
													item.tracked && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														style: s.badge("muted"),
														children: item.tracked.source
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
														style: {
															fontSize: 11,
															color: "var(--dsw-alias-label-secondary, #6b7280)"
														},
														children: ["删除于 ", formatRelativeTime(item.trashedAt)]
													})
												]
											}),
											item.description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												title: item.description,
												style: {
													fontSize: 12,
													color: "var(--dsw-alias-label-secondary, #6b7280)",
													lineHeight: 1.45,
													display: "-webkit-box",
													WebkitLineClamp: 2,
													WebkitBoxOrient: "vertical",
													overflow: "hidden"
												},
												children: item.description
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													fontSize: 11,
													color: "var(--dsw-alias-label-secondary, #71717a)"
												},
												children: item.path
											})
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											alignItems: "center",
											gap: 8,
											flexShrink: 0,
											flexWrap: "wrap"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											"data-variant": "secondary",
											style: s.btn("secondary", busyKey === `restore:${item.id}`),
											disabled: busyKey === `restore:${item.id}`,
											onClick: () => void handleRestoreFromTrash(item),
											children: busyKey === `restore:${item.id}` ? "恢复中…" : "恢复"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											"data-variant": "danger",
											style: s.btn("danger", busyKey === `trash-delete:${item.id}`),
											disabled: busyKey === `trash-delete:${item.id}`,
											onClick: () => void handleDeleteFromTrash(item),
											children: confirmTrashDelete === item.id ? "确认删除?" : "彻底删除"
										})]
									})]
								}, item.id))
							})
						})]
					}, "tab-trash")
				]
			}),
			docModal && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "dialog",
				"aria-modal": "true",
				style: {
					position: "fixed",
					inset: 0,
					zIndex: 1e4,
					backgroundColor: "rgba(0, 0, 0, 0.52)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					padding: 16
				},
				onClick: () => setDocModal(null),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: {
						width: "100%",
						maxWidth: 740,
						maxHeight: "84vh",
						display: "flex",
						flexDirection: "column",
						borderRadius: 12,
						backgroundColor: "var(--dsw-alias-bg-layer-1, #ffffff)",
						color: "var(--dsw-alias-label-primary, #18181b)",
						border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.25))",
						boxShadow: "0 20px 56px rgba(0, 0, 0, 0.28)",
						overflow: "hidden",
						animation: "dshRadarFadeIn 0.16s cubic-bezier(0.22, 1, 0.36, 1)"
					},
					onClick: (e) => e.stopPropagation(),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							padding: "12px 16px",
							borderBottom: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 12
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 2,
								minWidth: 0
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 15,
									fontWeight: 600
								},
								children: docModal.title
							}), docModal.subtitle && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									fontSize: 11.5,
									color: "var(--dsw-alias-label-secondary, #6b7280)",
									wordBreak: "break-all"
								},
								children: docModal.subtitle
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								flexShrink: 0
							},
							children: [
								docModal.history && docModal.history.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", false),
									onClick: () => {
										setDocModal((prev) => {
											if (!prev || !prev.history || prev.history.length === 0) return prev;
											const nextHistory = [...prev.history];
											const last = nextHistory.pop();
											return {
												...prev,
												currentFile: last.file,
												title: last.title,
												subtitle: last.subtitle,
												content: last.content,
												error: void 0,
												loading: false,
												history: nextHistory
											};
										});
									},
									children: "← 返回"
								}),
								!docModal.loading && !docModal.error && docModal.content && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", false),
									onClick: () => setDocModal((prev) => prev ? {
										...prev,
										raw: !prev.raw
									} : null),
									children: docModal.raw ? "渲染视图" : "查看源码"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-variant": "secondary",
									style: s.btn("secondary", false),
									onClick: () => {
										navigator.clipboard?.writeText(docModal.content).then(() => {
											setDocModal((prev) => prev ? {
												...prev,
												copied: true
											} : null);
											setTimeout(() => {
												setDocModal((prev) => prev ? {
													...prev,
													copied: false
												} : null);
											}, 1500);
										});
									},
									children: docModal.copied ? "已复制" : "复制内容"
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setDocModal(null),
									style: {
										background: "none",
										border: "none",
										color: "var(--dsw-alias-label-secondary, #6b7280)",
										cursor: "pointer",
										fontSize: 18,
										lineHeight: 1,
										padding: 4
									},
									children: "×"
								})
							]
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsh-radar-scroll",
						style: {
							flex: 1,
							minHeight: 0,
							overflowY: "auto",
							padding: "14px 16px"
						},
						children: docModal.loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: {
								padding: "32px 16px",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: 10,
								color: "var(--dsw-alias-label-secondary, #6b7280)"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Spinner, { size: 20 }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "正在读取 SKILL.md…" })]
						}) : docModal.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							style: {
								padding: "10px 12px",
								borderRadius: 8,
								fontSize: 12,
								backgroundColor: "color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 10%, transparent)",
								border: "1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 35%, transparent)",
								color: "var(--dsw-alias-state-error-primary, #dc2626)"
							},
							children: docModal.error
						}) : docModal.raw ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
							style: {
								margin: 0,
								whiteSpace: "pre-wrap",
								wordBreak: "break-word",
								fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
								fontSize: 12,
								lineHeight: 1.65,
								color: "var(--dsw-alias-label-primary, inherit)",
								backgroundColor: "var(--dsw-alias-bg-layer-2, rgba(128,128,128,0.05))",
								border: "1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.2))",
								borderRadius: 8,
								padding: "12px 14px"
							},
							children: docModal.content
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarkdownView, {
							content: docModal.content,
							onOpenRelativeLink: docModal.skillName ? (relPath) => {
								const clean = relPath.replace(/^\.\//, "").split("#")[0];
								const resolved = `${docModal.currentFile?.includes("/") ? docModal.currentFile.slice(0, docModal.currentFile.lastIndexOf("/") + 1) : ""}${clean}`;
								handleOpenLocalDoc({
									name: docModal.skillName,
									description: "",
									path: docModal.subtitle || "",
									enabled: true,
									origin: "dsh",
									updateAvailable: false
								}, resolved, true);
							} : void 0,
							resolveRelativeHref: docModal.repoSource ? (relPath) => {
								const clean = relPath.replace(/^\.\//, "");
								const prefix = docModal.repoSubpath && docModal.repoSubpath !== "." ? `${docModal.repoSubpath}/` : "";
								return `https://github.com/${docModal.repoSource}/blob/HEAD/${prefix}${clean}`;
							} : void 0
						})
					})]
				})
			})
		]
	});
}
//#endregion
//#region src/client/SkillRadarSettingsCard.tsx
var SkillRadarSettingsController = class {
	scope;
	constructor(scope) {
		this.scope = scope;
	}
	inject() {
		const current = {
			...RADAR_CONFIG_DEFAULTS,
			...this.scope.get() ?? {}
		};
		return {
			value: current,
			onChange: (next) => {
				if (this.scope.patch) this.scope.patch(next);
				else if (this.scope.set) this.scope.set({
					...current,
					...next
				});
			}
		};
	}
};
function SkillRadarSettingsCard({ value, onChange }) {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 12,
			padding: "8px 0",
			fontSize: 13
		},
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 12
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "启用技能雷达插件" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: value.enabled,
					onChange: (e) => onChange({ enabled: e.target.checked })
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 12
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "显示顶部更新提醒横幅" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: value.showUpdateBanner,
					onChange: (e) => onChange({ showUpdateBanner: e.target.checked })
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 12
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "自动检测间隔（分钟）" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
					type: "number",
					min: 5,
					max: 1440,
					value: value.autoCheckIntervalMinutes,
					onChange: (e) => onChange({ autoCheckIntervalMinutes: Math.max(5, Number(e.target.value) || 60) }),
					style: {
						width: 90,
						padding: "4px 8px",
						borderRadius: 6,
						border: "1px solid rgba(255,255,255,0.16)",
						background: "transparent",
						color: "inherit"
					}
				})]
			})
		]
	});
}
//#endregion
//#region src/client/index.tsx
const NS = PACKAGE_NAME;
const inject = [
	"slots",
	"locale",
	"connection",
	"remote",
	"configForms"
];
function SidebarRadarIcon({ api, subscribeStatus }) {
	const [hasUpdates, setHasUpdates] = (0, react.useState)(false);
	(0, react.useEffect)(() => {
		let active = true;
		const applyStatus = (st) => {
			if (active) setHasUpdates(st.updatesAvailableCount > 0);
		};
		const unsubscribe = subscribeStatus(applyStatus);
		const poll = () => {
			api.getStatus().then(applyStatus).catch(() => {});
		};
		poll();
		const timer = setInterval(poll, 6e4);
		return () => {
			active = false;
			unsubscribe();
			clearInterval(timer);
		};
	}, [api, subscribeStatus]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSkillRadar16, {
		size: 16,
		hasUpdates
	});
}
function apply(ctx) {
	ctx.effect(() => ctx.locale.register(NS, {
		zh,
		en
	}), "dsh-skill-radar: dictionaries");
	const t = ctx.locale.bind(NS);
	const api = new SkillRadarApi();
	const statusListeners = /* @__PURE__ */ new Set();
	const subscribeStatus = (listener) => {
		statusListeners.add(listener);
		return () => {
			statusListeners.delete(listener);
		};
	};
	const notifyStatus = (st) => {
		for (const listener of statusListeners) listener(st);
	};
	const settingsCard = new SkillRadarSettingsController(ctx.configForms.get(ENTRY_ID));
	ctx.effect(() => ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
		name: "plugins.bundle.config",
		key: PACKAGE_NAME,
		locale: NS,
		inject: () => settingsCard.inject()
	}, SkillRadarSettingsCard)), "dsh-skill-radar: plugin config");
	ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register({
		name: "settings.section",
		id: ENTRY_ID,
		order: 13,
		label: () => t("entry.label"),
		locale: NS,
		inject: () => ({})
	}, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillRadarPanel, {
		api,
		title: t("entry.label"),
		mode: "settings",
		onStatusChange: notifyStatus
	}))), "dsh-skill-radar: settings section");
	ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({
		name: "main",
		key: ENTRY_ID,
		locale: NS,
		inject: () => ({})
	}, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SkillRadarPanel, {
		api,
		title: t("entry.label"),
		mode: "sidebar",
		onStatusChange: notifyStatus
	}))), "dsh-skill-radar: sidebar main panel");
	ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
		name: "sidebar.panellist",
		id: ENTRY_ID,
		order: 31,
		label: () => t("entry.label"),
		locale: NS
	}, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SidebarRadarIcon, {
		api,
		subscribeStatus
	}))), "dsh-skill-radar: sidebar entry");
	ctx.effect(() => ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
		name: "settings.section.icon",
		id: ENTRY_ID,
		order: 0,
		inject: () => ({})
	}, (owner) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconSkillRadar16, { size: owner.size }))), "dsh-skill-radar: settings section icon");
}
//#endregion
exports.apply = apply;
exports.inject = inject;

return module.exports;
} });
//# sourceMappingURL=client.js.map