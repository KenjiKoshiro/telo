(() => {
  // node_modules/lucide/dist/esm/defaultAttributes.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  // node_modules/lucide/dist/esm/createElement.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var createSVGElement = ([tag, attrs, children]) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach((name) => {
      if (attrs[name] != null) {
        element.setAttribute(name, String(attrs[name]));
      }
    });
    if (children?.length) {
      children.forEach((child) => {
        const childElement = createSVGElement(child);
        element.appendChild(childElement);
      });
    }
    return element;
  };
  var createElement = (iconNode, customAttrs = {}) => {
    const tag = "svg";
    const attrs = {
      ...defaultAttributes,
      ...customAttrs
    };
    return createSVGElement([tag, attrs, iconNode]);
  };

  // node_modules/lucide/dist/esm/shared/src/utils/mergeClasses.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var mergeClasses = (...classes) => {
    const tokens = /* @__PURE__ */ new Set();
    for (const cls of classes) {
      if (typeof cls !== "string") continue;
      for (const token of cls.split(/\s+/)) {
        if (token) tokens.add(token);
      }
    }
    return [...tokens].join(" ");
  };

  // node_modules/lucide/dist/esm/shared/src/utils/hasA11yProp.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var hasA11yProp = (props) => {
    if (props == null || typeof props !== "object") {
      return false;
    }
    for (const prop in props) {
      if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) {
        return true;
      }
    }
    return false;
  };

  // node_modules/lucide/dist/esm/shared/src/utils/toCamelCase.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var toCamelCase = (string) => {
    let out = "";
    let upperNext = false;
    for (const ch of string) {
      if (ch === "-" || ch === "_" || ch <= " ") {
        upperNext = out.length > 0;
        continue;
      }
      if (out.length === 0) {
        out += ch.toLowerCase();
      } else {
        out += upperNext ? ch.toUpperCase() : ch;
      }
      upperNext = false;
    }
    return out;
  };

  // node_modules/lucide/dist/esm/shared/src/utils/toPascalCase.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var toPascalCase = (string) => {
    const camelCase = toCamelCase(string);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  };

  // node_modules/lucide/dist/esm/replaceElement.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var getAttrs = (element) => Array.from(element.attributes).reduce((attrs, attr) => {
    attrs[attr.name] = attr.value;
    return attrs;
  }, {});
  var getClassNames = (attrs) => {
    if (typeof attrs === "string") return attrs.split(" ").filter(Boolean);
    if (!attrs || !attrs.class) return [];
    if (attrs.class && typeof attrs.class === "string") {
      return attrs.class.split(" ").filter(Boolean);
    }
    if (attrs.class && Array.isArray(attrs.class)) {
      return attrs.class.filter(Boolean);
    }
    return [];
  };
  var replaceElement = (element, { nameAttr, icons, attrs }) => {
    const iconName = element.getAttribute(nameAttr);
    if (iconName == null) return;
    const ComponentName = toPascalCase(iconName);
    const iconNode = icons[ComponentName];
    if (!iconNode) {
      return console.warn(
        `${element.outerHTML} icon name was not found in the provided icons object.`
      );
    }
    const elementAttrs = getAttrs(element);
    const ariaProps = hasA11yProp(elementAttrs) || hasA11yProp(attrs) ? {} : { "aria-hidden": "true" };
    const iconAttrs = {
      ...defaultAttributes,
      "data-lucide": iconName,
      ...ariaProps,
      ...attrs,
      ...elementAttrs
    };
    const elementClassNames = getClassNames(elementAttrs);
    const className = getClassNames(attrs);
    const classNames = mergeClasses(
      "lucide",
      `lucide-${iconName}`,
      ...elementClassNames,
      ...className
    );
    if (classNames) {
      Object.assign(iconAttrs, {
        class: classNames
      });
    }
    const svgElement = createElement(iconNode, iconAttrs);
    return element.parentNode?.replaceChild(svgElement, element);
  };

  // node_modules/lucide/dist/esm/icons/check.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Check = [["path", { d: "M20 6 9 17l-5-5" }]];

  // node_modules/lucide/dist/esm/icons/copy.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Copy = [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ];

  // node_modules/lucide/dist/esm/icons/download.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Download = [
    ["path", { d: "M12 15V3" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
    ["path", { d: "m7 10 5 5 5-5" }]
  ];

  // node_modules/lucide/dist/esm/icons/info.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Info = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M12 16v-4" }],
    ["path", { d: "M12 8h.01" }]
  ];

  // node_modules/lucide/dist/esm/icons/moon.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Moon = [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/share-2.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Share2 = [
    ["circle", { cx: "18", cy: "5", r: "3" }],
    ["circle", { cx: "6", cy: "12", r: "3" }],
    ["circle", { cx: "18", cy: "19", r: "3" }],
    ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49" }],
    ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49" }]
  ];

  // node_modules/lucide/dist/esm/icons/sun.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Sun = [
    ["circle", { cx: "12", cy: "12", r: "4" }],
    ["path", { d: "M12 2v2" }],
    ["path", { d: "M12 20v2" }],
    ["path", { d: "m4.93 4.93 1.41 1.41" }],
    ["path", { d: "m17.66 17.66 1.41 1.41" }],
    ["path", { d: "M2 12h2" }],
    ["path", { d: "M20 12h2" }],
    ["path", { d: "m6.34 17.66-1.41 1.41" }],
    ["path", { d: "m19.07 4.93-1.41 1.41" }]
  ];

  // node_modules/lucide/dist/esm/icons/wallet.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var Wallet = [
    [
      "path",
      {
        d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"
      }
    ],
    ["path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" }]
  ];

  // node_modules/lucide/dist/esm/icons/x.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var X = [
    ["path", { d: "M18 6 6 18" }],
    ["path", { d: "m6 6 12 12" }]
  ];

  // node_modules/lucide/dist/esm/lucide.mjs
  /**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   */
  var createIcons = ({
    icons = {},
    nameAttr = "data-lucide",
    attrs = {},
    root = document,
    inTemplates
  } = {}) => {
    if (!Object.values(icons).length) {
      throw new Error(
        "Please provide an icons object.\nIf you want to use all the icons you can import it like:\n `import { createIcons, icons } from 'lucide';\nlucide.createIcons({icons});`"
      );
    }
    if (typeof root === "undefined") {
      throw new Error("`createIcons()` only works in a browser environment.");
    }
    const elementsToReplace = Array.from(root.querySelectorAll(`[${nameAttr}]`));
    elementsToReplace.forEach((element) => replaceElement(element, { nameAttr, icons, attrs }));
    if (inTemplates) {
      const templates = Array.from(root.querySelectorAll("template"));
      templates.forEach(
        (template) => createIcons({
          icons,
          nameAttr,
          attrs,
          root: template.content,
          inTemplates
        })
      );
    }
    if (nameAttr === "data-lucide") {
      const deprecatedElements = root.querySelectorAll("[icon-name]");
      if (deprecatedElements.length > 0) {
        console.warn(
          "[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"
        );
        Array.from(deprecatedElements).forEach(
          (element) => replaceElement(element, { nameAttr: "icon-name", icons, attrs })
        );
      }
    }
  };

  // dynamic.js
  createIcons({ icons: { Sun, Moon, Check, Wallet, Copy, Info, Share2, Download, X } });
  var $ = (s) => document.querySelector(s);
  var box = $("dialog");
  var field = $("textarea");
  window.renderReceipt = (r, done) => {
    const local = r.demo;
    const status = local ? (r.type===2?"Sample top-up record":"Simulated payment successful") : r.out ? "Test transfer confirmed" : "Test USDC received";
    const badge = local ? "Demo only" : "Testnet";
    const note = local ? "Simulation only \xB7 No wallet balance change" : "Arbitrum Sepolia \xB7 Test tokens only";
    const amount = local ? r.local : r.usdc;
    const party = local ? r.party : r.target.slice(0, 7) + "\u2026" + r.target.slice(-6);
    const method = local ? r.title + " \xB7 " + r.target : "Arbitrum Sepolia";
    const id = local ? r.id : r.id.slice(0, 9) + "\u2026" + r.id.slice(-6);
    const text = (s, v) => $(s).textContent = v;
    document.documentElement.classList.toggle("light", r.light);
    $("#theme").ariaLabel = r.light ? "Switch to dark theme" : "Switch to light theme";
    text(".badge", badge);
    text(".status", status);
    text(".amount", amount);
    text(".equiv", local ? r.usdc : "Test USDC \xB7 Arbitrum Sepolia");
    text(".merchant b", party);
    text(".merchant small", method);
    text(".chip", local ? (r.seeded?"Sample":"Simulation") : "Testnet");
    $(".note").append(note);
    const pairs = [
      ["Date & time", r.stamp],
      [r.out ? "Paid from" : "Received by", "Telo. wallet"],
      local ? ["Demo rate", r.rate] : [r.out ? "Sent to" : "From", party],
      ["Telo fee", r.fee||"0.00 USDC"],
      [local ? "Receipt ID" : "Tx hash", id],
      [r.out ? "Total paid" : "Total received", r.usdc]
    ];
    document.querySelectorAll("dl .row").forEach((row, j) => {
      row.firstElementChild.textContent = pairs[j][0];
      if (j === 4) {
        text("#rid", id);
        $("#rid").title = r.id;
      } else row.lastElementChild.textContent = pairs[j][1];
    });
    $(".done").onclick = done;
    $("main").hidden = false;
    $("#preview a").download = "Telo-" + r.id + ".png";
    const message = ["Telo. \u2022 " + badge, note, status, party, method, amount, ...pairs.map(([key, val], j) => key + ": " + (j === 4 ? r.id : val)), local ? "" : r.target].join("\n");
    let timer;
    function notify(text2) {
      clearTimeout(timer);
      $("output").textContent = text2;
      timer = setTimeout(() => $("output").textContent = "", 2100);
    }
    $("#theme").onclick = () => {
      const light = document.documentElement.classList.toggle("light");
      $("#theme").setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    };
    function open(text2) {
      field.value = text2;
      if (!box.open) box.showModal();
      field.select();
    }
    async function copy(text2) {
      try {
        await navigator.clipboard.writeText(text2);
      } catch {
        open(text2);
        if (!document.execCommand("copy")) return;
      }
      box.close();
      notify("Copied to clipboard");
    }
    $("#copy").onclick = () => copy(r.id);
    $("#close").onclick = () => box.close();
    $("#textCopy").onclick = () => copy(field.value);
    $("#share").onclick = async () => {
      if (navigator.share) try {
        await navigator.share({ title: "Telo receipt", text: message });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
      open(message);
    };
    $("#save").onclick = () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1490;
      const ctx = c.getContext("2d"), style = getComputedStyle(document.documentElement);
      const col = (v) => style.getPropertyValue("--" + v).trim();
      function label(t, y, size, weight = 600, color = "fg", x = 540, align = "center") {
        ctx.fillStyle = col(color);
        ctx.textAlign = align;
        ctx.font = weight + " " + size + "px system-ui, sans-serif";
        ctx.fillText(t, x, y, align === "center" ? 920 : 560);
      }
      ctx.fillStyle = col("bg");
      ctx.fillRect(0, 0, 1080, 1490);
      ctx.fillStyle = col("surface");
      ctx.beginPath();
      ctx.roundRect(48, 150, 984, 1250, 54);
      ctx.fill();
      label("Telo.", 105, 72, "italic bold", "fg", 60, "left");
      label(badge.toUpperCase(), 96, 30, 700, "accent", 1015, "right");
      ctx.beginPath();
      ctx.arc(540, 300, 77, 0, Math.PI * 2);
      ctx.fillStyle = "#ceff21";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = "#101210";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(507, 300);
      ctx.lineTo(530, 324);
      ctx.lineTo(577, 276);
      ctx.stroke();
      label(status, 455, 40, 650, "accent");
      label(amount, 594, 118, 760);
      label("Siam Wallet", 680, 49);
      label(method, 737, 33, 500, "mut");
      ctx.strokeStyle = col("stroke");
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(95, 795);
      ctx.lineTo(985, 795);
      ctx.stroke();
      document.querySelectorAll("dl .row").forEach((row, i) => {
        const y = 870 + 82 * i + (i === 5 ? 30 : 0);
        label(row.firstElementChild.textContent, y, i === 5 ? 41 : 34, 550, i === 5 ? "fg" : "mut", 100, "left");
        label(row.lastElementChild.textContent, y, i === 5 ? 43 : 34, 650, "fg", 980, "right");
      });
      label(note, 1460, 31, 550, "mut");
      $("#preview a").href = $("#preview img").src = c.toDataURL();
      $("#dismiss").onclick = () => $("#preview").close();
      $("#preview").showModal();
    };
  };
})();
