document.getElementById("startBtn").addEventListener("click", () => 
{
  document.getElementById("landing").classList.remove("active");
  document.getElementById("create").classList.add("active");
});

// 儲存使用者的選擇（主題改成陣列，可複選）
const choices = { energy: [], palette: "", hashtag: [] };

// Step 1：選主題（可複選，最多 2 個）
document.querySelectorAll("#energyOptions .option").forEach(btn => 
{
  btn.addEventListener("click", () => 
  {
    const selectedCount = document.querySelectorAll("#energyOptions .option.selected").length;

    // 已經選滿 2 個，而且這個按鈕還沒被選中 → 不能再選
    if (!btn.classList.contains("selected") && selectedCount >= 2) {
      return;
    }

    btn.classList.toggle("selected");
    choices.energy = Array.from(
      document.querySelectorAll("#energyOptions .option.selected")
    ).map(b => b.dataset.value);
    console.log(choices);
  });
});

// 通用四散函式（找空位版：避開標題、輸入框、NEXT 和其他選項）
function scatter(btnSelector, stepId) 
{
  window.scrollTo(0, 0);
  const area = document.getElementById("create");
  const aRect = area.getBoundingClientRect();
  const W = area.clientWidth;
  const H = window.innerHeight;
  const btns = Array.from(document.querySelectorAll(btnSelector));

  // 轉成相對於 #create 的矩形，並往外多留一點空間
  function toRect(el, pad) {
    const r = el.getBoundingClientRect();
    return {
      l: r.left - aRect.left - pad,
      t: r.top - aRect.top - pad,
      r: r.right - aRect.left + pad,
      b: r.bottom - aRect.top + pad
    };
  }
  function hit(a, b) {
    return !(a.r < b.l || a.l > b.r || a.b < b.t || a.t > b.b);
  }

  // 禁區：目前這一步的文字、輸入框，加上 NEXT 按鈕
  const blocked = [];
  document.querySelectorAll(
    "#" + stepId + " .step-label, #" + stepId + " h2, #" + stepId + " #hashtagInput"
  ).forEach(el => blocked.push(toRect(el, 14)));
  blocked.push(toRect(document.getElementById("nextBtn"), 26));
  blocked.push(toRect(document.getElementById("homeLogo"), 14));

  const placed = [];
  const margin = 12;

  btns.forEach(btn => {
    const w = btn.offsetWidth;
    const h = btn.offsetHeight;
    let best = null;

    for (let n = 0; n < 400; n++) {
      const x = margin + Math.random() * Math.max(0, W - w - margin * 2);
      const y = margin + Math.random() * Math.max(0, H - h - margin * 2);
      const box = { l: x - 8, t: y - 8, r: x + w + 8, b: y + h + 8 };

      if (blocked.some(b => hit(box, b))) continue;
      if (placed.some(p => hit(box, p))) continue;
      best = { x, y, box };
      break;
    }

    // 真的找不到空位就放在最下方（極少發生）
    if (!best) {
      const x = margin;
      const y = H - h - margin;
      best = { x, y, box: { l: x, t: y, r: x + w, b: y + h } };
    }

    placed.push(best.box);
    btn.style.left = best.x + "px";
    btn.style.top = best.y + "px";
    btn.style.transform = "rotate(" + (Math.random() * 8 - 4) + "deg)";
  });
}

function scatterOptions() {
  scatter("#energyOptions .option", "step1", "h2");
}

document.getElementById("startBtn").addEventListener("click", scatterOptions);

// Step 2：選配色（單選）
document.querySelectorAll("#paletteOptions .palette").forEach(btn => 
{
  btn.addEventListener("click", () => {
    document.querySelectorAll("#paletteOptions .palette").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    choices.palette = btn.dataset.value;
    console.log(choices);
  });
});

// Step 3：Hashtag（最多 2 個，自己輸入的也算 1 個）
const hashtagInput = document.getElementById("hashtagInput");

function normalizeCustom() 
{
  let v = hashtagInput.value.trim().toUpperCase().replace(/\s+/g, "");
  if (v && !v.startsWith("#")) v = "#" + v;
  return v === "#" ? "" : v;
}

function updateHashtags() 
{
  const presets = Array.from(
    document.querySelectorAll("#hashtagOptions .tag.selected")
  ).map(b => b.dataset.value);
  const custom = normalizeCustom();
  choices.hashtag = custom ? [...presets, custom] : presets;
  console.log(choices);
}

document.querySelectorAll("#hashtagOptions .tag").forEach(btn => 
{
  btn.addEventListener("click", () => {
    if (!btn.classList.contains("selected") && choices.hashtag.length >= 2) return;
    btn.classList.toggle("selected");
    updateHashtags();
  });
});

hashtagInput.addEventListener("input", () => 
{
  const presetCount = document.querySelectorAll("#hashtagOptions .tag.selected").length;
  if (presetCount >= 2) { hashtagInput.value = ""; return; }  // 已選滿 2 個
  updateHashtags();
});

// Next 按鈕：Step 1 → 2 → 3 → 4 → 結果
document.getElementById("nextBtn").addEventListener("click", () => 
{
  const s1 = document.getElementById("step1");
  const s2 = document.getElementById("step2");
  const s3 = document.getElementById("step3");
  const s4 = document.getElementById("step4");

  if (s1.classList.contains("active")) {
    if (choices.energy.length === 0) return;
    s1.classList.remove("active");
    s2.classList.add("active");
    scatter("#paletteOptions .palette", "step2", "h2");
  } else if (s2.classList.contains("active")) {
    if (!choices.palette) return;
    s2.classList.remove("active");
    s3.classList.add("active");
    scatter("#hashtagOptions .tag", "step3", "#hashtagInput", window.innerWidth < 600 ? 1 : 0);
  } else if (s3.classList.contains("active")) {
    if (choices.hashtag.length === 0) return;
    s3.classList.remove("active");
    s4.classList.add("active");
    document.getElementById("summary").innerHTML =
      choices.energy.join(" + ") + "<br>" +
      choices.palette + "<br>" +
      choices.hashtag.join(" ");
    document.getElementById("nextBtn").textContent = "GENERATE ✦";
  } else if (s4.classList.contains("active")) {
    document.getElementById("create").classList.remove("active");
    document.getElementById("result").classList.add("active");
    document.getElementById("resultInfo").innerHTML =
      choices.energy.join(" + ") + " / " + choices.palette + " / " + "<br>" + 
      choices.hashtag.join(" ");
    generatePoster();
  }
});


// 四種配色（每種 5 個顏色：背景 + 4 個圖形色）
const palettes = 
{
  "Soft Dream":  { bg: "#fde2f3", colors: ["#ffb3d9", "#c9b6ff", "#a8e6ff", "#fff2b3"] },
  "Future Mode": { bg: "#0b1026", colors: ["#00e5ff", "#7c3aed", "#3b82f6", "#e0f2ff"] },
  "Fresh Start": { bg: "#eafbe7", colors: ["#7ddc6f", "#34b36b", "#b8f0a0", "#fff7a8"] },
  "Bold Energy": { bg: "#111111", colors: ["#ff2e93", "#ffe600", "#00e5ff", "#ff6a00"] }
};

function rand(min, max) { return min + Math.random() * (max - min); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// 生成海報（SVG 尺寸 600 x 800）
// 各主題的視覺規則
const themeRules = 
{
  LOVE:    { shapes: ["circle", "circle", "circle", "square"], count: 14, layout: "free" },
  GROWTH:  { shapes: ["triangle", "triangle", "square", "circle"], count: 14, layout: "up" },
  FREEDOM: { shapes: ["wave", "wave", "circle", "line"], count: 12, layout: "free" },
  SUCCESS: { shapes: ["square", "triangle", "square", "circle"], count: 12, layout: "grid" },
  PEACE:   { shapes: ["circle", "circle", "wave"], count: 4, layout: "free" }
};

let currentArt = "";  // 目前這張海報的圖案（不含文字）

function renderPoster() 
{
  let svg = currentArt;

  if (document.getElementById("textToggleResult").checked) {
    const textColor = (choices.palette === "Future Mode" || choices.palette === "Bold Energy") ? "#ffffff" : "#111111";
    const font = 'font-family="Helvetica, Arial, sans-serif" font-weight="900" fill="' + textColor + '"';
    let t = '';
    t += '<text x="40" y="90" ' + font + ' font-size="64">OWN</text>';
    t += '<text x="40" y="155" ' + font + ' font-size="64">VISION.</text>';
    t += '<text x="40" y="720" ' + font + ' font-size="26" letter-spacing="3">' + choices.energy.join(" + ") + ' 2027</text>';
    t += '<text x="40" y="760" ' + font + ' font-size="22" letter-spacing="2">' + choices.hashtag.join(" ") + '</text>';
    svg = svg.replace('</svg>', t + '</svg>');  // 在結尾前插入文字
  }

  document.getElementById("posterBox").innerHTML = svg;
}

function generatePoster() 
{
  const p = palettes[choices.palette];
  // 選了 2 個主題：形狀混合，數量取平均
  const rules = choices.energy.map(e => themeRules[e]);
  const shapes = rules.flatMap(r => r.shapes);
  const count = Math.round(rules.reduce((s, r) => s + r.count, 0) / rules.length);
  const layout = rules[0].layout; // 構圖以第一個主題為主

  let svg = '<svg id="posterSvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">';
  svg += '<rect width="600" height="800" fill="' + p.bg + '"/>';

  svg += '<filter id="soft" filterUnits="userSpaceOnUse" x="0" y="0" width="600" height="800"><feGaussianBlur stdDeviation="4"/></filter>';
  svg += '<g filter="url(#soft)">';

  for (let i = 0; i < count; i++) {
    const color = pick(p.colors);
    let x = rand(40, 560);
    let y = rand(40, 760);
    const size = rand(50, 170);
    const rot = rand(0, 360);
    const type = pick(shapes);

    if (layout === "up") {
      // 越往上越小，像向上生長
      y = 740 - (i / count) * 680 + rand(-20, 20);
    } else if (layout === "grid") {
      // 整齊排成格子
      const cols = 3;
      x = 100 + (i % cols) * 200;
      y = 100 + Math.floor(i / cols) * 170;
    }

    if (type === "circle") {
      svg += '<circle cx="' + x + '" cy="' + y + '" r="' + size / 2 + '" fill="' + color + '" opacity="0.85"/>';
    } else if (type === "square") {
      const r = layout === "grid" ? 0 : rot;
      svg += '<rect x="' + (x - size / 2) + '" y="' + (y - size / 2) + '" width="' + size + '" height="' + size +
             '" fill="' + color + '" opacity="0.85" transform="rotate(' + r + ' ' + x + ' ' + y + ')"/>';
    } else if (type === "triangle") {
      const pts = x + "," + (y - size / 2) + " " + (x - size / 2) + "," + (y + size / 2) + " " + (x + size / 2) + "," + (y + size / 2);
      svg += '<polygon points="' + pts + '" fill="' + color + '" opacity="0.85" transform="rotate(' + (layout === "up" ? 0 : rot) + ' ' + x + ' ' + y + ')"/>';
    } else if (type === "wave") {
      const w = size * 2;
      const d = "M " + (x - w / 2) + " " + y +
                " Q " + (x - w / 4) + " " + (y - 50) + " " + x + " " + y +
                " T " + (x + w / 2) + " " + y;
      svg += '<path d="' + d + '" stroke="' + color + '" stroke-width="10" fill="none" stroke-linecap="round" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
    } else if (type === "line") {
      svg += '<line x1="' + (x - size) + '" y1="' + y + '" x2="' + (x + size) + '" y2="' + y +
             '" stroke="' + color + '" stroke-width="6" stroke-linecap="round" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
    }
  }

  svg += '</g>';
  // 顆粒質感（畫進 SVG，下載也會有）
  svg += '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>';
  svg += '<rect width="600" height="800" filter="url(#grain)" opacity="0.25" style="mix-blend-mode:overlay"/>';

  svg += '</svg>';
  currentArt = svg;   // 把圖案存起來
  renderPoster();     // 顯示（依開關決定要不要加文字）
}

// 文字開關：兩個勾選框同步，切換時只重新顯示，不重新生成圖案
const t1 = document.getElementById("textToggle");
const t2 = document.getElementById("textToggleResult");

t1.addEventListener("change", () => { t2.checked = t1.checked; });
t2.addEventListener("change", () => { t1.checked = t2.checked; renderPoster(); });

// Generate Again：重新生成不同版本
document.getElementById("againBtn").addEventListener("click", generatePoster);

// Edit：回到創作頁，從 Step 1 重新選
document.getElementById("editBtn").addEventListener("click", () => 
{
  document.getElementById("result").classList.remove("active");
  document.getElementById("create").classList.add("active");

  document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
  document.getElementById("step1").classList.add("active");
  document.getElementById("nextBtn").textContent = "NEXT →";
  scatterOptions();
});

// Download：SVG 轉 PNG（電腦直接下載，手機顯示圖片長按儲存）
document.getElementById("downloadBtn").addEventListener("click", () => {
  const svgEl = document.getElementById("posterSvg");
  let svgText = new XMLSerializer().serializeToString(svgEl);
  svgText = svgText.replace('width="100%" height="100%"', 'width="600" height="800"');
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1600;
    canvas.getContext("2d").drawImage(img, 0, 0, 1200, 1600);
    const dataUrl = canvas.toDataURL("image/png");

    if (isMobile) {
      document.getElementById("saveImg").src = dataUrl;
      document.getElementById("saveOverlay").classList.add("show");
    } else {
      const a = document.createElement("a");
      a.download = "envision-2027.png";
      a.href = dataUrl;
      a.click();
    }
  };
  img.src = url;
});

document.getElementById("saveClose").addEventListener("click", () => {
  document.getElementById("saveOverlay").classList.remove("show");
});

// GA4 事件：開始創作
document.getElementById("startBtn").addEventListener("click", () => 
{
  gtag("event", "start_creating");
});

// GA4 事件：選擇主題（每點一個就記一次）
document.querySelectorAll("#energyOptions .option").forEach(btn => 
{
  btn.addEventListener("click", () => {
    if (btn.classList.contains("selected")) {
      gtag("event", "select_energy", { energy_name: btn.dataset.value });
    }
  });
});

// GA4 事件：選擇配色
document.querySelectorAll("#paletteOptions .palette").forEach(btn => 
{
  btn.addEventListener("click", () => {
    gtag("event", "select_palette", { palette_name: btn.dataset.value });
  });
});

// GA4 事件：選擇 Hashtag（預設標籤）
document.querySelectorAll("#hashtagOptions .tag").forEach(btn => 
{
  btn.addEventListener("click", () => {
    if (btn.classList.contains("selected")) {
      gtag("event", "add_hashtag", { hashtag_name: btn.dataset.value, source: "preset" });
    }
  });
});

// GA4 事件：自己輸入 Hashtag（輸入完離開輸入框才算一次）
document.getElementById("hashtagInput").addEventListener("change", () => 
{
  if (document.getElementById("hashtagInput").value.trim()) {
    gtag("event", "add_hashtag", { source: "custom" });
  }
});

// GA4 事件：生成作品（按下 GENERATE 進入結果頁）
document.getElementById("nextBtn").addEventListener("click", () => 
{
  if (document.getElementById("result").classList.contains("active")) {
    gtag("event", "generate_artwork", {
      energy: choices.energy.join("+"),
      palette: choices.palette
    });
  }
});

// GA4 事件：重新生成
document.getElementById("againBtn").addEventListener("click", () => 
{
  gtag("event", "regenerate_artwork");
});

// GA4 事件：下載海報
document.getElementById("downloadBtn").addEventListener("click", () => 
{
  gtag("event", "download_poster");
});

// 導覽列
document.getElementById("navLogo").addEventListener("click", e => { e.preventDefault(); location.reload(); });
document.getElementById("navCreate").addEventListener("click", e => { e.preventDefault(); document.getElementById("startBtn").click(); });

// About 分頁
document.getElementById("navAbout").addEventListener("click", e => 
{
  e.preventDefault();
  document.getElementById("landing").classList.remove("active");
  document.getElementById("about").classList.add("active");
});
document.getElementById("aboutBack").addEventListener("click", () => 
{
  document.getElementById("about").classList.remove("active");
  document.getElementById("landing").classList.add("active");
});

// Feedback 分頁
document.getElementById("navFeedback").addEventListener("click", e => {
  e.preventDefault();
  gtag("event", "open_feedback");
  document.getElementById("landing").classList.remove("active");
  document.getElementById("feedback").classList.add("active");
});
document.getElementById("feedbackBack").addEventListener("click", () => {
  document.getElementById("feedback").classList.remove("active");
  document.getElementById("landing").classList.add("active");
});

// 全站 logo：回首頁
document.getElementById("homeLogo").addEventListener("click", e => {
  e.preventDefault();
  location.reload();
});
