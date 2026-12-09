/* Component: Skill Frame = the one frame standard for skill art (Figma "Perk Frame" 1007:83007, page Prototype 387:41901).
   Spec table, node ids and usage: docs/SKILL-FRAME-STANDARD.md. Styles: css/skill-frame.css.

   Perk  (size = Base box, board 128): black Base + tier ring, art = board "Usage" Frame Art exports
         assets/svg/skill-frame/perk-t1..3.svg (1007:83011 / 83018 / 83026), Empty perk-t0.svg = Bronze geometry with a
         flat #29292E ring (Loadout Perk 1174:121290). Ring 5 px at 128 (thickness scales with size). Icon = masked
         perk figure (Mask Clip), box in Base units.
   Move  (size = slot frame, board 135): Special / Decisive / Signature = black outer + coloured ring band
         (Move Slot 1174:121373 / 121391 / 121409), Empty = ring #29292E + plus (1174:121379), drawn from one inline
         SVG sprite so every size keeps the board ratios.

     MTX_SKILL_FRAME.html({ type: "perk", tier: 2, size: 128, icon: "mtx/assets/svg/loadout/pf2-icon-3.svg" })
     MTX_SKILL_FRAME.html({ type: "special", state: "empty", size: 97.2 })
     options: type perk | special | decisive | signature; state filled | empty | locked; tier 1-3 (perk);
              size px; icon src (perk figure; move figure defaults to the board mock, icon: false hides it);
              equip = level 1-3 or "E" (no level) shows the Equipment Chip flag (Lv 1-2 #FFF7E1, Lv 3 gold), equipLabel its label;
              cls extra classes; style extra inline style; attrs extra attributes; selected adds is-selected. */
(function () {
  "use strict";
  const ASSET = "mtx/assets/svg/skill-frame/";
  const SPEC = {
    perk: {
      size: 128, ring: 5, emptyRing: "#29292E",
      // art box per tier in Base units [x, y, w, h]: Bronze / Silver = Base box, Gold rings reach out (-11, -12.8, 151 x 154 at 128)
      art: { 0: [0, 0, 1, 1], 1: [0, 0, 1, 1], 2: [0, 0, 1, 1], 3: [-11 / 128, -12.8 / 128, 151 / 128, 154 / 128] },
      icon: [-.479, -.1186, 1.889, .992],   // Mask Clip box of the masked perk figure (pf2-icon-N)
      lockedTier: 2
    },
    move: {
      size: 135, ring: 6.7,
      color: { special: "#C3FD0B", decisive: "#FF4060", signature: "#9AA0AB" },        // slot ring
      detail: { special: "#C7F029", decisive: "#FF4060", signature: "#4DA3FF" },       // Node Detail type colour (labels)
      empty: "#29292E"
    }
  };
  // Equipment Chip 1201:126755 (36 x 84.2 at 49,83 of the 135 slot, behind it): fill #0B090D, gold stroke 2 inside
  const FLAG = { inner: "M3.69535 2L3.69536 65.5L8.738 70.311C9.53803 71.074 10.5524 71.5066 11.5962 71.6087C11.7042 72.6048 12.1575 73.5722 12.9576 74.3352L18 79.1463L23.0426 74.3352C23.8427 73.5722 24.2958 72.6048 24.4038 71.6087C25.4476 71.5066 26.462 71.074 27.262 70.311L32.3046 65.5L32.3046 2H3.69535Z",
    outer: "M0.000118256 111.552L6.17297 117.441C6.91678 118.151 7.76274 118.696 8.6593 119.082C9.04056 119.879 9.55778 120.624 10.2081 121.284L10.3917 121.465L18.0001 128.725L25.6085 121.465L25.6154 121.458L25.6232 121.451L25.7238 121.353L25.7325 121.345L25.7404 121.337C26.415 120.665 26.9479 119.9 27.339 119.083C28.2363 118.697 29.0829 118.151 29.8273 117.441L36.0001 111.552L36 0H0L0.000118256 111.552Z" };
  const P = { outer: "M90.9476 24.8898L67.2437 1.70874L43.5395 24.8898C39.7785 28.5662 37.6481 33.227 37.1405 38.0263C32.2335 38.5185 27.465 40.6028 23.7041 44.2792L0 67.4602L23.7041 90.6413C27.465 94.3177 32.2335 96.402 37.1405 96.8942C37.6481 101.694 39.7785 106.354 43.5395 110.031L67.2437 133.212L90.9476 110.031C94.7086 106.354 96.8391 101.694 97.3466 96.8942C102.254 96.402 107.022 94.3177 110.783 90.6413L134.487 67.4602L110.783 44.2792C107.022 40.6028 102.254 38.5185 97.3466 38.0263C96.8391 33.227 94.7086 28.5662 90.9476 24.8898Z",
    ring: "M104.333 47.762C101.264 44.6933 97.1958 42.7551 92.8888 42.3091C92.7273 40.7246 92.3582 39.1711 91.812 37.6868C90.866 35.1409 89.3817 32.8028 87.4435 30.8646L87.2513 30.6724L67.2466 10.6677L47.0496 30.8646C45.5115 32.4028 44.2655 34.1795 43.3426 36.1254C42.4196 38.0636 41.8273 40.1556 41.6043 42.3091C37.2973 42.7551 33.2287 44.6856 30.1599 47.762L9.9707 67.9591L30.1676 88.1482C33.0826 91.0632 36.7665 92.9091 40.8275 93.5012L41.5582 93.5935H41.612C41.8197 95.647 42.3735 97.6314 43.2119 99.4927C44.15 101.546 45.4423 103.431 47.0573 105.046L51.9259 109.914L67.2543 125.243L81.1445 111.352L87.4435 105.053C90.5123 101.985 92.4505 97.9236 92.8965 93.6089C97.2035 93.1629 101.272 91.2247 104.341 88.1559L124.53 67.9668L104.341 47.7774L104.333 47.762ZM100.98 84.7949C98.6418 87.133 95.6807 88.5404 92.4043 88.8789L88.5741 89.2711L88.1742 93.1014C87.8357 96.3778 86.4206 99.3466 84.0902 101.677L82.4596 103.307L67.2466 118.52L56.7713 108.045L50.4106 101.685C48.0725 99.3466 46.6651 96.3854 46.3268 93.109L46.0344 90.2864L45.9267 89.2711L42.1197 88.8789L41.489 88.802C38.451 88.3559 35.6975 86.9715 33.5209 84.7949L16.6774 67.9591L33.5209 51.1153C35.8515 48.7773 38.8201 47.3699 42.0967 47.0315L45.9267 46.6391L46.3191 42.8089C46.6574 39.5325 48.0725 36.5637 50.4029 34.2333L67.239 17.3898L84.0825 34.2333C86.4206 36.5714 87.828 39.5325 88.1665 42.8089L88.5587 46.6468L88.6894 46.6622L92.3889 47.0469C95.6653 47.3852 98.6341 48.8003 100.965 51.1307L117.8 67.9668L100.965 84.8026L100.98 84.7949Z",
    figure: "M88.8249 105.537C88.7375 105.828 88.9324 106.066 88.4754 106.377C88.0183 106.689 86.701 106.269 86.701 106.269C86.701 106.269 85.4306 106.56 84.7518 106.56C84.0729 106.56 81.949 105.984 81.6397 105.984C81.3306 105.984 80.6114 106.052 79.6233 105.964C79.3881 105.944 79.1393 105.937 78.884 105.937C78.0639 105.937 77.2574 106.032 77.2574 106.032C77.2574 106.032 75.3485 106.052 74.8243 105.876C74.4613 105.754 74.2059 105.327 74.0849 104.866C74.0312 104.656 74.0043 104.439 74.011 104.235C74.0312 103.591 74.4277 102.622 74.4478 102.446C74.468 102.27 74.6697 101.605 74.6697 100.805C74.6697 100.006 74.5822 97.8569 74.5822 97.2875C74.5822 96.718 74.2529 95.6471 74.2529 95.3624C74.2529 95.0778 74.3403 94.4135 74.3403 94.4135L73.9035 90.5837C73.9035 90.5837 73.6614 88.8349 73.2649 88.2383C72.8684 87.6419 72.8482 87.1064 72.8482 87.1064L67.3703 90.7125C67.3703 90.7125 64.628 95.8302 63.9289 96.3385C63.2299 96.847 62.5241 97.5586 62.2822 97.9789C62.0402 98.3991 61.5361 98.5753 61.0119 99.0431C60.4876 99.5107 59.345 100.948 59.0155 101.592C58.6862 102.236 58.7937 102.5 58.2696 102.744C58.088 102.825 57.846 102.934 57.5772 103.049C57.0529 103.273 56.4346 103.53 56.0111 103.673C55.3725 103.896 53.82 104.093 53.82 104.093C53.82 104.093 53.6384 104.317 53.336 104.683L49.0813 100.392C47.6699 98.9686 46.534 97.3078 45.7207 95.498C45.7879 95.0371 45.7745 94.4745 45.9425 94.2034C46.1642 93.8508 46.4265 93.7627 46.4265 93.146C46.4265 92.5291 46.4265 92.3935 46.6012 92.041C46.7759 91.6885 46.9977 91.7767 46.9977 91.1123C46.9977 90.4482 46.7759 90.6244 46.9977 90.0075C47.2195 89.3906 47.2598 89.2144 47.4817 88.462C47.6497 87.8791 48.0328 87.7232 48.1942 87.391C48.2413 87.2961 48.2681 87.1877 48.2681 87.0454C48.2681 86.4285 48.6646 85.2762 49.5384 84.3543C50.4122 83.4257 51.7699 82.6326 51.9044 82.1921C52.0388 81.7514 52.516 81.1753 52.9529 80.999C53.3897 80.8228 53.9141 80.511 53.9611 80.0297C54.0014 79.5417 53.7393 78.6198 53.9141 78.3079C54.0888 77.9962 54.7879 77.515 54.7879 77.515C54.7879 77.515 54.3509 74.2477 54.3509 72.9193C54.3509 71.5906 54.7475 66.8254 54.9223 65.2799C55.097 63.7345 56.3674 58.4812 56.5422 57.4171C56.7169 56.3596 56.9387 54.9903 57.5033 54.1498C58.0745 53.3093 60.5279 52.3806 60.6556 51.635C60.79 50.8827 60.4808 49.2965 60.4808 49.2965C60.4808 49.2965 58.9886 47.6629 59.0357 47.263C59.0827 46.863 58.3771 45.9412 58.2494 45.4532C58.1148 44.9651 58.1148 44.1313 58.0275 43.4196C57.9401 42.7147 58.2022 40.9456 58.4241 40.2812C58.6459 39.6169 58.5989 39.0476 59.4726 38.424C60.3464 37.8071 61.4017 37.3191 61.7914 37.0548C62.1881 36.7903 65.7572 36.8174 66.3687 36.8378C66.9804 36.8581 68.0759 37.2174 68.3651 37.4818C68.654 37.7461 68.8221 38.0986 68.7145 38.3223C68.607 38.5459 68.9363 38.6137 68.9363 38.6137C68.9363 38.6137 69.4405 38.2816 69.7496 38.5053C70.0589 38.7289 70.2067 38.946 70.1866 39.278C70.1664 39.6101 69.8773 39.6982 69.8773 39.6982C69.8773 39.6982 70.3143 40.227 70.4285 40.5862C70.536 40.9388 70.4083 41.0947 70.536 41.2709C70.6704 41.4471 71.1276 41.6709 70.9056 42.0436C70.6839 42.4232 70.6435 43.1485 70.7108 43.4196C70.778 43.684 71.5442 44.7279 72.0013 44.9719C72.4583 45.2158 72.6129 45.2158 72.6599 45.5006C72.7003 45.7921 72.6398 45.9208 72.3306 46.1174C72.0215 46.3141 71.8737 46.6733 71.8737 46.6733C71.8737 46.6733 72.3575 47.3173 72.3105 47.446C72.2634 47.5816 72.0685 47.934 72.0685 47.934L72.3306 48.7948C72.3306 48.7948 72.1357 48.7271 71.9812 49.1745C71.8265 49.615 72.1559 50.1235 72.1559 50.1235C72.1559 50.1235 75.9871 49.0186 76.3836 48.9507C76.7802 48.883 77.5465 48.7067 77.5465 48.7067C77.5465 48.7067 78.5547 47.6629 79.1932 46.6258C79.8249 45.582 81.0551 44.877 81.0551 44.877C81.0551 44.877 80.86 44.4771 80.9474 44.1923C81.0349 43.9009 81.1223 43.2637 81.1223 43.2637C81.1223 43.2637 80.403 40.1186 80.3762 39.2103C80.3627 38.756 80.571 38.0648 80.8936 37.4208C81.2231 36.7632 81.6733 36.1465 82.1506 35.8685C82.7218 35.5296 83.5419 35.1228 84.214 34.8517C84.651 34.6755 85.0206 34.5603 85.2222 34.5603C85.7264 34.5603 87.1513 34.8924 87.6353 35.4889C88.1191 36.0853 88.6636 36.0447 88.8383 37.8139C89.0131 39.583 88.9055 40.1389 88.5561 40.6065C88.3948 40.8168 88.2806 40.9523 88.2065 41.0337C88.1124 41.1353 88.0788 41.1556 88.0788 41.1556C88.0788 41.1556 88.2738 43.5688 87.9444 43.8128C87.6151 44.0568 87.5748 43.989 87.5748 44.1042C87.5748 44.2194 87.4874 45.1684 87.1781 46.0767C86.869 46.985 86.654 47.2495 86.654 47.2495L85.491 48.9304L83.4343 51.8994C83.4343 51.8994 85.2962 52.9636 85.713 54.9158C86.1296 56.8612 85.9347 58.549 85.5786 59.0776C85.229 59.6064 84.4627 60.8265 82.8833 61.3553C81.3037 61.884 81.0013 61.884 81.0013 61.884C81.0013 61.884 81.0685 62.6363 80.3896 62.833C79.7107 63.0295 78.1782 62.5482 77.4524 62.1009C76.7265 61.6602 76.3164 59.5996 76.2492 59.0031C76.182 58.4067 75.9669 57.8034 75.9669 57.8034C75.9669 57.8034 74.8714 58.3592 74.589 58.488C74.3067 58.6236 73.648 59.0166 72.0484 59.4167C70.4487 59.8165 69.595 59.7284 69.595 59.7284C69.595 59.7284 70.704 63.9921 70.3949 64.9139C70.0858 65.8426 69.1717 66.2357 69.1717 66.2357C69.1717 66.2357 69.6958 69.1911 69.4808 70.4722C69.259 71.7533 68.7817 72.4176 68.6944 72.987C68.607 73.5631 68.4323 77.3115 68.4323 77.3115C68.4323 77.3115 75.5234 75.5898 78.2859 76.2541C81.0416 76.9184 81.7472 78.464 81.7472 78.9926C81.7472 79.5214 81.7943 84.0697 81.3104 84.6864C80.8264 85.3033 79.9123 93.0306 80.04 93.783C80.1746 94.5355 79.8653 94.9761 79.9997 95.5522C80.1342 96.1284 79.8249 96.081 79.7779 96.8334C79.7309 97.5857 79.9526 97.8908 79.8653 98.2907C79.8182 98.5008 79.9392 98.6568 80.0534 98.8533C80.1611 99.0295 80.2552 99.2329 80.2149 99.5244C80.1275 100.141 79.5158 100.229 80.3493 100.582C80.981 100.846 82.1573 101.7 82.695 102.093C82.8698 102.222 82.9774 102.304 82.9774 102.304C82.9774 102.304 85.229 103.957 85.6256 104.018C86.0221 104.086 86.7212 104.283 86.9631 104.418C87.205 104.554 87.642 104.73 87.7764 104.974C87.9108 105.218 88.2806 105.306 88.4351 105.306C88.5897 105.306 88.9391 105.239 88.8518 105.53L88.8249 105.537Z" };
  let sprite = false;
  function ensureSprite() {
    if (sprite || typeof document === "undefined" || !document.body) return;
    sprite = true;
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = `<svg width="0" height="0"><symbol id="sf-move" viewBox="0 0 135 135"><path d="${P.outer}" fill="#000"/><path d="${P.ring}" style="fill:var(--sf-ring,#C3FD0B)"/></symbol>` +
      `<symbol id="sf-move-fig" viewBox="0 0 135 135"><path d="${P.figure}" fill-rule="evenodd" clip-rule="evenodd" fill="#E0DEDA"/></symbol>` +
      `<symbol id="sf-move-plus" viewBox="0 0 135 135"><path d="M67.68 56.16V79.2M56.16 67.68H79.2" stroke="#fff" stroke-opacity=".55" stroke-width="2.88" fill="none"/></symbol>` +
      `<linearGradient id="sf-flag-gold-t" x1="0" y1="0" x2="1" y2=".07"><stop stop-color="#F2DF57"/><stop offset=".82" stop-color="#F3AD3B"/><stop offset=".98" stop-color="#F2DF57"/></linearGradient>` +
      `<symbol id="sf-flag" viewBox="0 0 36 128.73"><defs><linearGradient id="sf-flag-gold" x1="35.73" y1="79.3" x2="-.62" y2="82.04" gradientUnits="userSpaceOnUse"><stop stop-color="#F2DF57"/><stop offset=".82" stop-color="#F3AD3B"/><stop offset=".98" stop-color="#F2DF57"/></linearGradient>` +
      `<clipPath id="sf-flag-in"><path d="${FLAG.outer}"/></clipPath></defs><path d="${FLAG.outer}" fill="#0B090D"/>` +
      `<path d="${FLAG.outer}" fill="none" style="stroke:var(--sf-flag-stroke,#FFF7E1)" stroke-width="4" clip-path="url(#sf-flag-in)"/></symbol></svg>`;
    document.body.appendChild(d);
  }
  if (typeof document !== "undefined") {
    if (document.body) ensureSprite(); else document.addEventListener("DOMContentLoaded", ensureSprite, { once: true });
  }
  const n1 = v => +(+v).toFixed(2);
  const box = ([x, y, w, h]) => `left:${n1(x * 100)}%;top:${n1(y * 100)}%;width:${n1(w * 100)}%;height:${n1(h * 100)}%`;

  function html(o = {}) {
    ensureSprite();
    const type = o.type || "perk", state = o.state || "filled", isPerk = type === "perk";
    const size = o.size ?? (isPerk ? SPEC.perk.size : SPEC.move.size);
    const cls = ["sf", isPerk ? "sf--perk" : "sf--move sf--" + type, "is-" + state, o.selected ? "is-selected" : "", o.cls || ""].filter(Boolean).join(" ");
    // equip: level 1-3 or "E" (equipped, no level) -> Equipment Chip flag hanging under the frame (1201:126755 Lv 1-2 #FFF7E1,
    // 1201:126780 Lv 3 gold); true = equipped with no level = "E" too; equipLabel = its aria-label
    // no level (equip true or "E") reads "Equip" (user 2026-12-09, was "E")
    const noLv = o.equip === true || o.equip === "E";
    const flag = o.equip == null || o.equip === false ? "" : `<span class="sf__flag${+o.equip >= 3 ? " is-gold" : ""}"${o.equipLabel ? ` role="img" aria-label="${o.equipLabel}" title="${o.equipLabel}"` : ""}><svg viewBox="0 0 36 128.73" aria-hidden="true"><use href="#sf-flag"/></svg><b class="sf__flag-n${noLv ? " is-word" : ""}">${+o.equip >= 3 ? `<svg aria-hidden="true"><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${o.equip}</text></svg>` : noLv ? "Equip" : o.equip}</b></span>`;
    // Edge Label (Figma 1214:167292 Option G): "LV 01" in Modi Thorson along the top right edge, outside the frame; shown in
    // place of the flag when Dev tools > Skill tree > Equipped tag = Edge label (body.tag-edge)
    const elabT = noLv ? "Equip" : "LV " + String(o.equip).padStart(2, "0");
    const elab = flag && `<b class="sf__elab${+o.equip >= 3 ? " is-gold" : ""}" aria-hidden="true">${+o.equip >= 3 ? `<svg><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${elabT}</text></svg>` : ""}<i>${elabT}</i></b>`;
    let inner;
    if (isPerk) {
      const tier = state === "empty" ? 0 : state === "locked" ? (o.tier || SPEC.perk.lockedTier) : Math.min(3, Math.max(1, o.tier || 1));
      inner = flag + elab + `<img class="sf__frame" src="${ASSET}perk-t${tier}.svg" style="${box(SPEC.perk.art[tier])}" alt="">`;
      if (state === "empty") inner += `<i class="sf__plus"></i>`;
      else if (o.icon) inner += `<img class="sf__icon" src="${o.icon}" style="${box(SPEC.perk.icon)}" alt="">`;
      return `<span class="${cls}" data-tier="${tier}" style="--sf:${n1(size)}px;${o.style || ""}" ${o.attrs || ""}>${inner}</span>`;
    }
    const ring = state === "empty" ? SPEC.move.empty : (o.color || SPEC.move.color[type] || SPEC.move.color.special);
    inner = flag + elab + `<svg class="sf__svg" viewBox="0 0 135 135" aria-hidden="true"><use href="#sf-move"/>` +
      (state === "empty" ? `<use href="#sf-move-plus"/>` : o.icon === false || o.icon ? "" : `<use href="#sf-move-fig"/>`) + `</svg>`;
    if (state !== "empty" && o.icon) inner += `<img class="sf__icon" src="${o.icon}" alt="">`;
    return `<span class="${cls}" style="--sf:${n1(size)}px;--sf-ring:${ring};${o.style || ""}" ${o.attrs || ""}>${inner}</span>`;
  }

  window.MTX_SKILL_FRAME = { html, SPEC, ASSET, ensureSprite };
})();
