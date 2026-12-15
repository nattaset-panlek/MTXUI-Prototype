/* Component: Skill Slot = the one slot standard for every skill (Decisive, Special, Signature, Perk).
   Spec, data shape and frameType table: docs/SKILL-FRAME-STANDARD.md. Styles: css/skill-frame.css.

   Data first: a slot reads its skill record (mtx/data/skills.json = js/data/skills-data.js, built by tools/skilltree/build-v6.mjs)
     record = { id, name, kind, frameType: "decisive" | "special" | "signature" | "perk", icon: png/svg path (or none = mock),
                icons: [lv1, lv2, lv3] (perk art per level, optional) }
     MTX_SKILL_FRAME.slot({ styleId, id, tier, state, size, equip })   // id = node id, family id or name
     MTX_SKILL_FRAME.html({ type, icon, tier, state, size })            // same render from plain props (no record)

   One box for every frameType: size = the 144 icon box (Figma), so slots of one size match on every screen.
     decisive / special / signature (FRAMES shape "mv", Figma 1329:151736-151754, 1343:109245): 1 Base Shape (black 128 at 8,8)
       2 Ring (FRAMES ring colour, 114.6)  3 Mask group shade (Clip Shape black 0 > 1, y 45.5 > 80.5, under the Union mask)
       4 Mask Clip art slot (icon = white art in 144 space under the Clip Shape mask, open above the frame)
     perk (shape "perk", Figma Perk Icons 1333:108989 / Perk Frame 1007:83007): Base 128 at 8,8 + tier frame Lv 1 Bronze / 2 Silver /
       3 Gold (perk-t1..3.svg) + icon (116 at 6,6 of the Base; mock pf2-icon-N = masked figure box)
   Options: type | frameType, icon (art src, or sprite cell { sheet, cell }; art = alias), state filled | empty | locked, tier 1-3 (perk), size px (box),
            equip level 1-3 | "E" (Equipment Chip) + equipLabel, cls, style, attrs, selected, icon: false = no mock figure. */
(function () {
  "use strict";
  const ASSET = "mtx/assets/svg/skill-frame/";
  const BOX = 144, BASE = 128;
  // every frame type in one map: a new type = one entry. detail = Node Detail type colour (labels).
  const FRAMES = {
    decisive:  { shape: "mv", ring: "#FF4060", detail: "#FF4060", label: "Decisive" },
    special:   { shape: "mv", ring: "#C3FD0B", detail: "#C7F029", label: "Special" },
    signature: { shape: "mv", ring: "#9AA0AB", detail: "#4DA3FF", label: "Signature" },   // Figma Move Slot 1174:121405 swatch (no Signature 144 icon frame in Figma yet)
    perk:      { shape: "perk", variants: 3, label: "Perk" }                               // Lv 1 Bronze / Lv 2 Silver / Lv 3 Gold
  };
  const EMPTY = "#29292E";
  const MOCK_PERK = "mtx/assets/svg/loadout/pf2-icon-1.svg";   // perk with no icon in the data (mock moves / perks)
  const PERK = {
    // tier frame box in Base units [x, y, w, h]: Bronze / Silver = Base box, Gold rings reach out (-11, -12.8, 151 x 154 at 128)
    frame: { 0: [0, 0, 1, 1], 1: [0, 0, 1, 1], 2: [0, 0, 1, 1], 3: [-11 / 128, -12.8 / 128, 151 / 128, 154 / 128] },
    art: [6 / 128, 6 / 128, 116 / 128, 116 / 128],   // perk-icon 116 at 6,6 (1333:108995)
    mock: [-.479, -.1186, 1.889, .992],              // Mask Clip box of the mock masked figure (loadout/pf2-icon-N)
    lockedTier: 2
  };
  // Decisive / Special / Signature frame geometry (Figma 1329:151742, same in all 11 icons), 144 space
  const MV = {
    "base": "M95.9162 31.9187L96.1121 32.1167C98.8693 34.9344 100.835 38.2606 101.996 41.8033C105.511 42.9439 108.833 44.8947 111.662 47.6617L111.86 47.8573L111.861 47.8583L136 72L111.861 96.1417L111.86 96.1427C108.988 99.0136 105.593 101.029 101.996 102.196C100.807 105.822 98.7766 109.221 95.9168 112.08L72 136L48.0828 112.081C45.2232 109.221 43.1922 105.822 42.0038 102.196C38.4066 101.029 35.0116 99.0135 32.14 96.1427L32.139 96.1417L8 72L32.139 47.8583L32.14 47.8573C35.0117 44.9865 38.4066 42.9706 42.0038 41.8033C43.1924 38.1772 45.2237 34.778 48.0839 31.9187L72 8L95.9162 31.9187Z",
    "ring": "M109.083 51.8072C106.014 48.7384 101.946 46.8002 97.6388 46.3542C97.4773 44.7698 97.1082 43.2162 96.562 41.7319C95.616 39.1861 94.1317 36.848 92.1935 34.9098L92.0013 34.7176L71.9966 14.7129L51.7996 34.9098C50.2615 36.448 49.0155 38.2247 48.0926 40.1705C47.1696 42.1087 46.5773 44.2007 46.3543 46.3542C42.0473 46.8002 37.9787 48.7307 34.9099 51.8072L14.7207 72.0042L34.9176 92.1934C37.8326 95.1084 41.5165 96.9543 45.5775 97.5464L46.3082 97.6387H46.362C46.5697 99.6922 47.1235 101.677 47.9619 103.538C48.9 105.591 50.1923 107.476 51.8073 109.091L56.6759 113.959L72.0043 129.288L85.8945 115.397L92.1935 109.098C95.2623 106.03 97.2005 101.969 97.6465 97.6541C101.953 97.208 106.022 95.2699 109.091 92.2011L129.28 72.0119L109.091 51.8226L109.083 51.8072ZM105.73 88.8401C103.392 91.1782 100.431 92.5856 97.1543 92.9241L93.3241 93.3163L92.9242 97.1465C92.5857 100.423 91.1706 103.392 88.8402 105.722L87.2096 107.353L71.9966 122.566L61.5213 112.09L55.1606 105.73C52.8225 103.392 51.4151 100.431 51.0768 97.1542L50.7844 94.3315L50.6767 93.3163L46.8697 92.9241L46.239 92.8472C43.201 92.401 40.4475 91.0167 38.2709 88.8401L21.4274 72.0042L38.2709 55.1605C40.6015 52.8224 43.5701 51.415 46.8467 51.0767L50.6767 50.6843L51.0691 46.8541C51.4074 43.5777 52.8225 40.6089 55.1529 38.2785L71.989 21.435L88.8325 38.2785C91.1706 40.6166 92.578 43.5777 92.9165 46.8541L93.3087 50.692L93.4394 50.7074L97.1389 51.092C100.415 51.4304 103.384 52.8455 105.715 55.1759L122.55 72.0119L105.715 88.8478L105.73 88.8401Z",
    "union": "M92.1934 34.9102C94.1314 36.8483 95.6165 39.1857 96.5625 41.7314C97.1087 43.2158 97.4772 44.77 97.6387 46.3545C101.946 46.8005 106.014 48.7388 109.083 51.8076L109.091 51.8223L129.28 72.0117L109.091 92.2012C106.022 95.2699 101.953 97.2083 97.6465 97.6543C97.2004 101.969 95.2621 106.03 92.1934 109.099L72.0039 129.288L51.8076 109.091C50.1926 107.476 48.9001 105.592 47.9619 103.538C47.1236 101.677 46.5699 99.6922 46.3623 97.6387H46.3086L45.5771 97.5469C41.5164 96.9547 37.8329 95.1082 34.918 92.1934L14.7207 72.0039L34.9102 51.8076C37.9789 48.7312 42.0475 46.8005 46.3545 46.3545C46.5775 44.2011 47.1699 42.109 48.0928 40.1709C49.0157 38.2251 50.2617 36.4483 51.7998 34.9102L71.9971 14.7129L92.1934 34.9102Z",
    "clip": "M207.775 -11.7617L105.764 88.8623L105.778 88.8555C103.44 91.1933 100.479 92.601 97.2031 92.9395L93.373 93.3311L92.9727 97.1611C92.6341 100.438 91.219 103.407 88.8887 105.737L72.0459 122.58L55.21 105.744C52.8719 103.406 51.4643 100.445 51.126 97.1689L50.833 94.3467L50.7256 93.3311L46.9189 92.9395L46.2881 92.8623C43.2501 92.4161 40.4959 91.032 38.3193 88.8555L-63.7305 -11.7812H-68.1758L207.775 -11.7617Z"
  };
  // Equipment Chip 1201:126755 (36 x 84.2 at 49,83 of the 135 slot, behind it): fill #0B090D, gold stroke 2 inside
  const FLAG = { inner: "M3.69535 2L3.69536 65.5L8.738 70.311C9.53803 71.074 10.5524 71.5066 11.5962 71.6087C11.7042 72.6048 12.1575 73.5722 12.9576 74.3352L18 79.1463L23.0426 74.3352C23.8427 73.5722 24.2958 72.6048 24.4038 71.6087C25.4476 71.5066 26.462 71.074 27.262 70.311L32.3046 65.5L32.3046 2H3.69535Z",
    outer: "M0.000118256 111.552L6.17297 117.441C6.91678 118.151 7.76274 118.696 8.6593 119.082C9.04056 119.879 9.55778 120.624 10.2081 121.284L10.3917 121.465L18.0001 128.725L25.6085 121.465L25.6154 121.458L25.6232 121.451L25.7238 121.353L25.7325 121.345L25.7404 121.337C26.415 120.665 26.9479 119.9 27.339 119.083C28.2363 118.697 29.0829 118.151 29.8273 117.441L36.0001 111.552L36 0H0L0.000118256 111.552Z" };
  const FIG = "M88.8249 105.537C88.7375 105.828 88.9324 106.066 88.4754 106.377C88.0183 106.689 86.701 106.269 86.701 106.269C86.701 106.269 85.4306 106.56 84.7518 106.56C84.0729 106.56 81.949 105.984 81.6397 105.984C81.3306 105.984 80.6114 106.052 79.6233 105.964C79.3881 105.944 79.1393 105.937 78.884 105.937C78.0639 105.937 77.2574 106.032 77.2574 106.032C77.2574 106.032 75.3485 106.052 74.8243 105.876C74.4613 105.754 74.2059 105.327 74.0849 104.866C74.0312 104.656 74.0043 104.439 74.011 104.235C74.0312 103.591 74.4277 102.622 74.4478 102.446C74.468 102.27 74.6697 101.605 74.6697 100.805C74.6697 100.006 74.5822 97.8569 74.5822 97.2875C74.5822 96.718 74.2529 95.6471 74.2529 95.3624C74.2529 95.0778 74.3403 94.4135 74.3403 94.4135L73.9035 90.5837C73.9035 90.5837 73.6614 88.8349 73.2649 88.2383C72.8684 87.6419 72.8482 87.1064 72.8482 87.1064L67.3703 90.7125C67.3703 90.7125 64.628 95.8302 63.9289 96.3385C63.2299 96.847 62.5241 97.5586 62.2822 97.9789C62.0402 98.3991 61.5361 98.5753 61.0119 99.0431C60.4876 99.5107 59.345 100.948 59.0155 101.592C58.6862 102.236 58.7937 102.5 58.2696 102.744C58.088 102.825 57.846 102.934 57.5772 103.049C57.0529 103.273 56.4346 103.53 56.0111 103.673C55.3725 103.896 53.82 104.093 53.82 104.093C53.82 104.093 53.6384 104.317 53.336 104.683L49.0813 100.392C47.6699 98.9686 46.534 97.3078 45.7207 95.498C45.7879 95.0371 45.7745 94.4745 45.9425 94.2034C46.1642 93.8508 46.4265 93.7627 46.4265 93.146C46.4265 92.5291 46.4265 92.3935 46.6012 92.041C46.7759 91.6885 46.9977 91.7767 46.9977 91.1123C46.9977 90.4482 46.7759 90.6244 46.9977 90.0075C47.2195 89.3906 47.2598 89.2144 47.4817 88.462C47.6497 87.8791 48.0328 87.7232 48.1942 87.391C48.2413 87.2961 48.2681 87.1877 48.2681 87.0454C48.2681 86.4285 48.6646 85.2762 49.5384 84.3543C50.4122 83.4257 51.7699 82.6326 51.9044 82.1921C52.0388 81.7514 52.516 81.1753 52.9529 80.999C53.3897 80.8228 53.9141 80.511 53.9611 80.0297C54.0014 79.5417 53.7393 78.6198 53.9141 78.3079C54.0888 77.9962 54.7879 77.515 54.7879 77.515C54.7879 77.515 54.3509 74.2477 54.3509 72.9193C54.3509 71.5906 54.7475 66.8254 54.9223 65.2799C55.097 63.7345 56.3674 58.4812 56.5422 57.4171C56.7169 56.3596 56.9387 54.9903 57.5033 54.1498C58.0745 53.3093 60.5279 52.3806 60.6556 51.635C60.79 50.8827 60.4808 49.2965 60.4808 49.2965C60.4808 49.2965 58.9886 47.6629 59.0357 47.263C59.0827 46.863 58.3771 45.9412 58.2494 45.4532C58.1148 44.9651 58.1148 44.1313 58.0275 43.4196C57.9401 42.7147 58.2022 40.9456 58.4241 40.2812C58.6459 39.6169 58.5989 39.0476 59.4726 38.424C60.3464 37.8071 61.4017 37.3191 61.7914 37.0548C62.1881 36.7903 65.7572 36.8174 66.3687 36.8378C66.9804 36.8581 68.0759 37.2174 68.3651 37.4818C68.654 37.7461 68.8221 38.0986 68.7145 38.3223C68.607 38.5459 68.9363 38.6137 68.9363 38.6137C68.9363 38.6137 69.4405 38.2816 69.7496 38.5053C70.0589 38.7289 70.2067 38.946 70.1866 39.278C70.1664 39.6101 69.8773 39.6982 69.8773 39.6982C69.8773 39.6982 70.3143 40.227 70.4285 40.5862C70.536 40.9388 70.4083 41.0947 70.536 41.2709C70.6704 41.4471 71.1276 41.6709 70.9056 42.0436C70.6839 42.4232 70.6435 43.1485 70.7108 43.4196C70.778 43.684 71.5442 44.7279 72.0013 44.9719C72.4583 45.2158 72.6129 45.2158 72.6599 45.5006C72.7003 45.7921 72.6398 45.9208 72.3306 46.1174C72.0215 46.3141 71.8737 46.6733 71.8737 46.6733C71.8737 46.6733 72.3575 47.3173 72.3105 47.446C72.2634 47.5816 72.0685 47.934 72.0685 47.934L72.3306 48.7948C72.3306 48.7948 72.1357 48.7271 71.9812 49.1745C71.8265 49.615 72.1559 50.1235 72.1559 50.1235C72.1559 50.1235 75.9871 49.0186 76.3836 48.9507C76.7802 48.883 77.5465 48.7067 77.5465 48.7067C77.5465 48.7067 78.5547 47.6629 79.1932 46.6258C79.8249 45.582 81.0551 44.877 81.0551 44.877C81.0551 44.877 80.86 44.4771 80.9474 44.1923C81.0349 43.9009 81.1223 43.2637 81.1223 43.2637C81.1223 43.2637 80.403 40.1186 80.3762 39.2103C80.3627 38.756 80.571 38.0648 80.8936 37.4208C81.2231 36.7632 81.6733 36.1465 82.1506 35.8685C82.7218 35.5296 83.5419 35.1228 84.214 34.8517C84.651 34.6755 85.0206 34.5603 85.2222 34.5603C85.7264 34.5603 87.1513 34.8924 87.6353 35.4889C88.1191 36.0853 88.6636 36.0447 88.8383 37.8139C89.0131 39.583 88.9055 40.1389 88.5561 40.6065C88.3948 40.8168 88.2806 40.9523 88.2065 41.0337C88.1124 41.1353 88.0788 41.1556 88.0788 41.1556C88.0788 41.1556 88.2738 43.5688 87.9444 43.8128C87.6151 44.0568 87.5748 43.989 87.5748 44.1042C87.5748 44.2194 87.4874 45.1684 87.1781 46.0767C86.869 46.985 86.654 47.2495 86.654 47.2495L85.491 48.9304L83.4343 51.8994C83.4343 51.8994 85.2962 52.9636 85.713 54.9158C86.1296 56.8612 85.9347 58.549 85.5786 59.0776C85.229 59.6064 84.4627 60.8265 82.8833 61.3553C81.3037 61.884 81.0013 61.884 81.0013 61.884C81.0013 61.884 81.0685 62.6363 80.3896 62.833C79.7107 63.0295 78.1782 62.5482 77.4524 62.1009C76.7265 61.6602 76.3164 59.5996 76.2492 59.0031C76.182 58.4067 75.9669 57.8034 75.9669 57.8034C75.9669 57.8034 74.8714 58.3592 74.589 58.488C74.3067 58.6236 73.648 59.0166 72.0484 59.4167C70.4487 59.8165 69.595 59.7284 69.595 59.7284C69.595 59.7284 70.704 63.9921 70.3949 64.9139C70.0858 65.8426 69.1717 66.2357 69.1717 66.2357C69.1717 66.2357 69.6958 69.1911 69.4808 70.4722C69.259 71.7533 68.7817 72.4176 68.6944 72.987C68.607 73.5631 68.4323 77.3115 68.4323 77.3115C68.4323 77.3115 75.5234 75.5898 78.2859 76.2541C81.0416 76.9184 81.7472 78.464 81.7472 78.9926C81.7472 79.5214 81.7943 84.0697 81.3104 84.6864C80.8264 85.3033 79.9123 93.0306 80.04 93.783C80.1746 94.5355 79.8653 94.9761 79.9997 95.5522C80.1342 96.1284 79.8249 96.081 79.7779 96.8334C79.7309 97.5857 79.9526 97.8908 79.8653 98.2907C79.8182 98.5008 79.9392 98.6568 80.0534 98.8533C80.1611 99.0295 80.2552 99.2329 80.2149 99.5244C80.1275 100.141 79.5158 100.229 80.3493 100.582C80.981 100.846 82.1573 101.7 82.695 102.093C82.8698 102.222 82.9774 102.304 82.9774 102.304C82.9774 102.304 85.229 103.957 85.6256 104.018C86.0221 104.086 86.7212 104.283 86.9631 104.418C87.205 104.554 87.642 104.73 87.7764 104.974C87.9108 105.218 88.2806 105.306 88.4351 105.306C88.5897 105.306 88.9391 105.239 88.8518 105.53L88.8249 105.537Z";   // board mock figure (Mon Yan Lak), 135 space
  let sprite = false;
  function ensureSprite() {
    if (sprite || typeof document === "undefined" || !document.body) return;
    sprite = true;
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = `<svg width="0" height="0">` +
      `<symbol id="sf-move-fig" viewBox="0 0 135 135"><path d="${FIG}" fill-rule="evenodd" clip-rule="evenodd" style="fill:var(--sf-fig,#E0DEDA)"/></symbol>` +
      `<defs><mask id="sf-mv-union" maskUnits="userSpaceOnUse" x="14" y="14" width="116" height="116" style="mask-type:alpha"><path d="${MV.union}" fill="#fff"/></mask>` +
      `<mask id="sf-mv-clip" maskUnits="userSpaceOnUse" x="-69" y="-12" width="277" height="135" style="mask-type:alpha"><path d="${MV.clip}" fill="#fff"/></mask>` +
      `<linearGradient id="sf-mv-shade" x1="69.8" y1="45.5" x2="69.8" y2="80.5" gradientUnits="userSpaceOnUse"><stop stop-opacity="0"/><stop offset="1"/></linearGradient></defs>` +
      `<symbol id="sf-mv" viewBox="0 0 144 144" overflow="visible"><path d="${MV.base}" fill="#000"/><path d="${MV.ring}" style="fill:var(--sf-ring,#C3FD0B)"/>` +
      `<g mask="url(#sf-mv-union)"><path d="${MV.clip}" fill="url(#sf-mv-shade)"/></g></symbol>` +
      `<symbol id="sf-mv-plus" viewBox="0 0 144 144"><path d="M72 61.05V82.95M61.05 72H82.95" stroke="#fff" stroke-opacity=".55" stroke-width="2.74" fill="none"/></symbol>` +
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
  const clampTier = t => Math.min(3, Math.max(1, +t || 1));
  // icon = a path, or a sprite cell { sheet, cell } (mtx/assets/img/skills/<Style>/<Type>/sheet.png, 256 cells; lookup =
  // MTX_SKILLS.sheets[sheet], the sheet.json copy built by build-v6.mjs). Returns the cell box, or undefined for a path.
  function cellOf(icon) {
    if (!icon || typeof icon !== "object") return;
    const sh = window.MTX_SKILLS?.sheets?.[icon.sheet], at = sh?.cells[icon.cell];
    return at && { href: icon.sheet, col: at[0], row: at[1], cols: sh.cols, rows: sh.rows, cell: sh.cell, W: sh.width, H: sh.height };
  }
  const pct = (i, n) => n > 1 ? n1(i / (n - 1) * 100) : 0;
  // perk art box: a sheet cell as a background (background-position / size in % of the 116 art box), or an <img>
  const perkArt = (icon, c) => c
    ? `<i class="sf__art" style="${box(PERK.art)};background:url('${c.href}') ${pct(c.col, c.cols)}% ${pct(c.row, c.rows)}% / ${c.cols * 100}% ${c.rows * 100}% no-repeat"></i>`
    : /pf2-icon-/.test(icon || MOCK_PERK) ? `<img class="sf__icon" src="${icon || MOCK_PERK}" style="${box(PERK.mock)}" alt="">`
    : `<img class="sf__art" src="${icon}" style="${box(PERK.art)}" alt="">`;

  function html(o = {}) {
    ensureSprite();
    const type = FRAMES[o.type || o.frameType] ? (o.type || o.frameType) : "perk", F = FRAMES[type], state = o.state || "filled";
    const icon = o.icon ?? o.art, size = o.size ?? BOX;
    const cls = ["sf", F.shape === "perk" ? "sf--perk" : "sf--move", "sf--" + type, "is-" + state, o.selected ? "is-selected" : "", o.cls || ""].filter(Boolean).join(" ");
    // equip: level 1-3 or "E" / true (no level, reads "Equip") -> Equipment Chip flag + Edge Label (Dev tools > Equipped tag)
    const noLv = o.equip === true || o.equip === "E", gold = +o.equip >= 3;
    const flag = o.equip == null || o.equip === false ? "" : `<span class="sf__flag${gold ? " is-gold" : ""}"${o.equipLabel ? ` role="img" aria-label="${o.equipLabel}" title="${o.equipLabel}"` : ""}><svg viewBox="0 0 36 128.73" aria-hidden="true"><use href="#sf-flag"/></svg><b class="sf__flag-n${noLv ? " is-word" : ""}">${gold ? `<svg aria-hidden="true"><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${o.equip}</text></svg>` : noLv ? "Equip" : o.equip}</b></span>`;
    const elabT = noLv ? "Equip" : "LV " + String(o.equip).padStart(2, "0");
    const elab = flag && `<b class="sf__elab${gold ? " is-gold" : ""}" aria-hidden="true">${gold ? `<svg><text x="50%" y="50%" fill="url(#sf-flag-gold-t)">${elabT}</text></svg>` : ""}<i>${elabT}</i></b>`;
    const attrs = `style="--sf:${n1(size)}px;${F.shape === "mv" ? `--sf-ring:${state === "empty" ? EMPTY : o.color || F.ring};` : ""}${o.style || ""}" ${o.attrs || ""}`;
    if (F.shape === "perk") {
      // Base 128 at 8,8 of the 144 box (.sf__pk), tier frame + icon inside it in Base units
      const tier = state === "empty" ? 0 : state === "locked" ? (o.tier || PERK.lockedTier) : clampTier(o.tier);
      let pk = flag + elab + `<img class="sf__frame" src="${ASSET}perk-t${tier}.svg" style="${box(PERK.frame[tier])}" alt="">`;
      if (state === "empty") pk += `<i class="sf__plus"></i>`;
      else if (icon !== false) pk += perkArt(icon, cellOf(icon));
      return `<span class="${cls}" data-tier="${tier}" ${attrs}><span class="sf__pk" data-tier="${tier}">${pk}</span></span>`;
    }
    // Decisive / Special / Signature: base > ring > shade > Mask Clip art slot (icon = white art; none = board mock figure)
    const c = cellOf(icon);
    const art = state === "empty" ? "" : c
      // sheet cell = the 144 icon space at 256: a nested svg whose viewBox is the cell, under the Mask Clip
      ? `<g mask="url(#sf-mv-clip)"><svg class="sf__art" width="144" height="144" viewBox="${c.col * c.cell} ${c.row * c.cell} ${c.cell} ${c.cell}"><image href="${c.href}" width="${c.W}" height="${c.H}"/></svg></g>`
      : icon
      ? `<image class="sf__art" href="${icon}" width="144" height="144" mask="url(#sf-mv-clip)"/>`
      : icon === false ? "" : `<g mask="url(#sf-mv-clip)"><use href="#sf-move-fig" style="--sf-fig:#fff" width="135" height="135" transform="translate(8 7.4) scale(.9517)"/></g>`;
    return `<span class="${cls}" ${attrs}>${flag}${elab}<svg class="sf__svg" viewBox="0 0 144 144" overflow="visible" aria-hidden="true"><use href="#sf-mv"/>` +
      (state === "empty" ? `<use href="#sf-mv-plus"/>` : art) + `</svg></span>`;
  }

  // skill record by node id, family id or name (decisive / special / signature / perk nodes of the style)
  function record(styleId, key) {
    const st = window.MTX_SKILLS?.styles?.[styleId];
    if (!st || key == null) return;
    if (typeof key === "object") return key;
    const own = n => n.frameType;
    return st.nodes.find(n => own(n) && n.id === key) || st.nodes.find(n => own(n) && n.family === key && n.tier === 1)
      || st.nodes.find(n => own(n) && n.name === key);
  }
  // icon path of a record at a tier (perk art per level when it has it)
  const iconOf = (rec, tier) => rec && (rec.icons?.[clampTier(tier) - 1] || rec.icon) || undefined;
  // the slot: record -> frameType + icon; o.frameType is the fallback when the id is not in the data (mock moves)
  function slot(o = {}) {
    const rec = record(o.styleId, o.node || o.id);
    const type = rec?.frameType || o.frameType || o.type;
    return html({ ...o, type, icon: o.icon ?? iconOf(rec, o.artTier ?? o.tier), attrs: `${o.attrs || ""}${rec ? ` data-skill="${rec.id}"` : ""}` });
  }
  const skillIcon = (styleId, key) => iconOf(record(styleId, key));
  // focus ring vars (skill-frame.css :root): --fm = outline mask, --fk = ring box / slot size; perk Lv 3 Gold is wider
  function focus(type, tier) {
    const F = FRAMES[type];
    return !F ? "" : F.shape === "mv" ? "--fm:var(--sf-focus-mv);--fk:var(--sf-focus-mv-k)"
      : `--fm:var(--sf-focus-pk);--fk:var(--sf-focus-pk${+tier >= 3 ? "3" : ""}-k)`;
  }

  window.MTX_SKILL_FRAME = { html, slot, record, iconOf, skillIcon, focus, FRAMES, BOX, BASE, ASSET, ensureSprite };
})();
