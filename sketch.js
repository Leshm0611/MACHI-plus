// ========================================
// MACHI＋ 河内長野市まち歩きアプリ
// Leaflet + OpenStreetMap 実装版
// ========================================

let currentPage = "map";
let viewMode = "map";
let selectedCategory = "すべて";
let selectedSpot = null;
let searchText = "";
let stamps = [];

let routeStart = 0;
let routeEnd = 1;
let routeVisible = false;

let buttons = [];

// Leaflet用
let leafletMapDiv;
let leafletMapInstance = null;
let leafletMarkerLayer = null;
let leafletLoaded = false;
let leafletFilterKey = "";
let leafletLastSelectedName = null;
let leafletLastSize = "";

const spotCoordinates = {
  "河内長野市役所": [34.458075, 135.564209],
  "くろまろの郷": [34.4210, 135.5635],
  "あいっく": [34.4517, 135.5732],
  "キックス": [34.4460, 135.5660],
  "観心寺": [34.4375, 135.5735],
  "天野山金剛寺": [34.4205, 135.5270],
  "花の文化園": [34.4230, 135.5670],
  "高野街道": [34.4515, 135.5690]
};

const C = {
  orange: "#D95732",
  green: "#397A55",
  dark: "#263B30",
  white: "#FFFFFF",
  cream: "#F6F1E8",
  pale: "#E5EEE5",
  paleOrange: "#F5E2D8",
  gray: "#777777",
  line: "#E5E5E5",
  map: "#E8EDDF",
  road: "#FFFFFF"
};

const categories = [
  "すべて",
  "歴史",
  "観光",
  "食事",
  "子育て",
  "公共施設",
  "自然"
];

const spots = [
  {
    name: "河内長野市役所",
    category: "公共施設",
    x: 0.48,
    y: 0.43,
    address: "河内長野市原町1丁目1-1",
    description: "河内長野市の行政の中心。市の情報や各種手続きはこちら。",
    hours: "平日 9:00〜17:30",
    distance: "市の中心エリア"
  },
  {
    name: "くろまろの郷",
    category: "観光",
    x: 0.27,
    y: 0.70,
    address: "河内長野市高向1218-1",
    description: "地元の農産物や食を楽しめる奥河内の交流拠点。",
    hours: "施設ごとに異なります",
    distance: "高向エリア"
  },
  {
    name: "あいっく",
    category: "子育て",
    x: 0.57,
    y: 0.35,
    address: "ノバティながの北館5階",
    description: "親子で交流できる子ども・子育て総合センター。",
    hours: "10:00〜17:00（水曜休館）",
    distance: "河内長野駅周辺"
  },
  {
    name: "キックス",
    category: "公共施設",
    x: 0.65,
    y: 0.51,
    address: "河内長野市昭栄町7-1",
    description: "市民交流、学習、国際交流などの拠点施設。",
    hours: "施設情報は公式サイトで確認",
    distance: "昭栄町エリア"
  },
  {
    name: "観心寺",
    category: "歴史",
    x: 0.35,
    y: 0.84,
    address: "河内長野市寺元475",
    description: "歴史と文化を感じる奥河内を代表する寺院。",
    hours: "拝観時間は公式情報で確認",
    distance: "寺元エリア"
  },
  {
    name: "天野山金剛寺",
    category: "歴史",
    x: 0.13,
    y: 0.57,
    address: "河内長野市天野町996",
    description: "貴重な文化財を有する歴史ある寺院。",
    hours: "拝観時間は公式情報で確認",
    distance: "天野町エリア"
  },
  {
    name: "花の文化園",
    category: "自然",
    x: 0.20,
    y: 0.78,
    address: "河内長野市高向2292-1",
    description: "四季折々の花や植物を楽しめる植物園。",
    hours: "開園時間は公式情報で確認",
    distance: "高向エリア"
  },
  {
    name: "高野街道",
    category: "歴史",
    x: 0.72,
    y: 0.69,
    address: "河内長野市内・高野街道周辺",
    description: "昔の旅人が歩いた歴史ある街道。",
    hours: "散策自由（周辺施設を除く）",
    distance: "市内各所"
  }
];

const events = [
  {
    title: "地域のお祭り・季節の催し",
    category: "地域イベント",
    date: "開催日・場所は確認中",
    description: "地域のお祭りや季節の行事を紹介します。"
  },
  {
    title: "まち歩きイベント",
    category: "まち歩き",
    date: "開催情報は随時更新",
    description: "歴史や自然を巡りながら、まちの魅力を発見。"
  },
  {
    title: "子育てイベント",
    category: "子育て",
    date: "開催情報は随時更新",
    description: "親子で参加できる講座や交流会を紹介します。"
  }
];


// ========================================
// 初期設定
// ========================================

function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);

  canvas.position(0, 0);
  canvas.style("position", "absolute");
  canvas.style("left", "0");
  canvas.style("top", "0");
  canvas.style("z-index", "1");

  textFont("sans-serif");
  textAlign(CENTER, CENTER);

  // Leaflet用の地図領域を作成
  leafletMapDiv = createDiv("");
  leafletMapDiv.id("leafletMap");

  leafletMapDiv.style("position", "absolute");
  leafletMapDiv.style("z-index", "2");
  leafletMapDiv.style("overflow", "hidden");
  leafletMapDiv.style("border-radius", "12px");
  leafletMapDiv.style("display", "none");
  leafletMapDiv.style("background", "#e8eddf");

  loadLeafletLibrary();
}


// ========================================
// Leaflet読み込み
// ========================================

function loadLeafletLibrary() {

  // OpenStreetMapへのアクセス設定
  let referrerMeta =
    document.querySelector('meta[name="referrer"]');

  if (!referrerMeta) {
    referrerMeta = document.createElement("meta");
    referrerMeta.name = "referrer";
    document.head.appendChild(referrerMeta);
  }

  referrerMeta.content =
    "strict-origin-when-cross-origin";


  // Leaflet CSS
  const css = document.createElement("link");

  css.rel = "stylesheet";
  css.href =
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

  document.head.appendChild(css);


  // Leaflet JavaScript
  const script = document.createElement("script");

  script.src =
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
  script.referrerPolicy = "strict-origin-when-cross-origin";

  script.onload = function() {
    leafletLoaded = true;
    initializeLeafletMap();
  };

  script.onerror = function() {
    console.error(
      "Leafletを読み込めませんでした。"
    );
  };

  document.body.appendChild(script);
}


// ========================================
// 地図の初期化
// ========================================

function initializeLeafletMap() {

  if (!leafletLoaded || leafletMapInstance) {
    return;
  }

  leafletMapInstance = L.map(
    leafletMapDiv.elt,
    {
      zoomControl: true,
      scrollWheelZoom: true
    }
  ).setView(
    [34.445, 135.558],
    13
  );

  // OpenStreetMap
  L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      referrerPolicy: "strict-origin-when-cross-origin",
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  ).addTo(leafletMapInstance);

  leafletMarkerLayer = L.layerGroup().addTo(
    leafletMapInstance
  );

  updateLeafletMarkers();
}


// ========================================
// 地図上のスポット表示
// ========================================

function updateLeafletMarkers() {

  if (
    !leafletMapInstance ||
    !leafletMarkerLayer
  ) {
    return;
  }

  const filterKey =
    selectedCategory + "|" + searchText;

  if (filterKey === leafletFilterKey) {
    return;
  }

  leafletFilterKey = filterKey;

  leafletMarkerLayer.clearLayers();

  for (const s of spots) {

    if (!matchesSpot(s)) {
      continue;
    }

    const coords = spotCoordinates[s.name];

    if (!coords) {
      continue;
    }

    const marker = L.marker(coords).addTo(
      leafletMarkerLayer
    );

    marker.bindPopup(
      "<strong>" + s.name + "</strong><br>" +
      s.category + "<br>" +
      s.address
    );

    marker.on("click", function() {
      selectedSpot = s;
      currentPage = "map";
      viewMode = "map";
    });
  }
}


// ========================================
// 地図の表示位置・サイズ
// ========================================

function showLeafletMap(w, y, h) {

  if (!leafletMapDiv) {
    return;
  }

  const left = (width - w) / 2;
  const cardTop = height - 264;

  const visibleHeight = selectedSpot
    ? max(110, min(h, cardTop - y - 8))
    : h;

  leafletMapDiv.position(left, y);
  leafletMapDiv.size(w, visibleHeight);
  leafletMapDiv.style("display", "block");

  if (leafletMapInstance) {

    updateLeafletMarkers();

    const sizeKey =
      left + "|" + y + "|" + w + "|" + visibleHeight;

    if (sizeKey !== leafletLastSize) {

      leafletLastSize = sizeKey;

      setTimeout(function() {
        if (leafletMapInstance) {
          leafletMapInstance.invalidateSize();
        }
      }, 80);
    }

    if (
      selectedSpot &&
      leafletLastSelectedName !== selectedSpot.name
    ) {

      const coords =
        spotCoordinates[selectedSpot.name];

      if (coords) {
        leafletMapInstance.panTo(coords);
      }

      leafletLastSelectedName = selectedSpot.name;
    }

    if (!selectedSpot) {
      leafletLastSelectedName = null;
    }
  }
}


function hideLeafletMap() {

  if (leafletMapDiv) {
    leafletMapDiv.style("display", "none");
  }
}


// ========================================
// メイン描画
// ========================================

function draw() {

  background(C.cream);

  buttons = [];

  let w = min(width, 440);
  let left = (width - w) / 2;

  push();

  translate(left, 0);

  drawHeader(w);

  if (
    currentPage !== "map" ||
    viewMode !== "map"
  ) {
    hideLeafletMap();
  }

  if (currentPage === "map") {

    drawMapPage(w);

  } else if (currentPage === "route") {

    drawRoutePage(w);

  } else if (currentPage === "event") {

    drawEventPage(w);

  } else if (currentPage === "stamp") {

    drawStampPage(w);
  }

  drawBottomNav(w);

  pop();
}


// ========================================
// ヘッダー
// ========================================

function drawHeader(w) {

  noStroke();

  fill(C.green);
  rect(0, 0, w, 68);

  fill(C.white);

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(23);

  text("MACHI＋", 17, 25);

  textStyle(NORMAL);
  textSize(10);

  text(
    "まちを知る。歩く。好きになる。",
    19,
    48
  );

  textAlign(RIGHT, CENTER);
  textSize(11);

  text("河内長野市", w - 17, 25);
}


// ========================================
// 検索ボックス
// ========================================

function drawSearch(w, y) {

  fill(C.white);
  noStroke();

  rect(14, y, w - 28, 42, 11);

  fill(C.gray);
  textSize(14);
  textAlign(LEFT, CENTER);

  text("⌕", 27, y + 21);

  fill(
    searchText.length > 0
      ? C.dark
      : C.gray
  );

  textSize(12);

  let displayText =
    searchText.length > 0
      ? searchText
      : "場所・施設・お店を検索";

  text(displayText, 51, y + 21);

  buttons.push({
    x: 14,
    y: y,
    w: w - 28,
    h: 42,
    action: "focusSearch"
  });
}


// ========================================
// 地図ページ
// ========================================

function drawMapPage(w) {

  fill(C.dark);

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(16);

  text("まちを探そう", 17, 88);

  textStyle(NORMAL);

  drawSearch(w, 105);

  // カテゴリメニュー
  let x = 14;
  let categoryY = 158;
  let categoryBottom = categoryY;

  for (let cat of categories) {

    textSize(10);

    let tw = textWidth(cat) + 22;

    if (x + tw > w - 14) {
      x = 14;
      categoryY += 34;
    }

    let active = selectedCategory === cat;

    fill(active ? C.green : C.white);

    stroke(active ? C.green : C.line);

    rect(x, categoryY, tw, 27, 14);

    noStroke();

    fill(active ? C.white : C.dark);

    textAlign(CENTER, CENTER);
    text(cat, x + tw / 2, categoryY + 14);

    buttons.push({
      x: x,
      y: categoryY,
      w: tw,
      h: 27,
      action: "category",
      value: cat
    });

    categoryBottom = categoryY + 27;

    x += tw + 6;
  }

  // 地図・一覧切り替え
  let switchY = categoryBottom + 13;

  fill(C.white);

  rect(
    w - 150,
    switchY,
    136,
    30,
    9
  );

  fill(viewMode === "map" ? C.green : C.gray);

  textSize(11);
  textAlign(CENTER, CENTER);

  text("地図", w - 116, switchY + 15);

  fill(viewMode === "list" ? C.green : C.gray);

  text("一覧", w - 48, switchY + 15);

  buttons.push({
    x: w - 150,
    y: switchY,
    w: 68,
    h: 30,
    action: "view",
    value: "map"
  });

  buttons.push({
    x: w - 82,
    y: switchY,
    w: 68,
    h: 30,
    action: "view",
    value: "list"
  });

  // 地図・一覧の表示領域
  let mapY = switchY + 39;
  let mapH = height - mapY - 155;

  if (viewMode === "map") {

    drawMap(w, mapY, mapH);

  } else {

    drawSpotList(w, mapY, mapH);
  }

  if (selectedSpot !== null) {
    drawSpotDetail(w);
  }
}


// ========================================
// 実際の地図
// ========================================

function drawMap(w, y, h) {

  showLeafletMap(w, y, h);

  if (!leafletLoaded) {

    noStroke();

    fill(C.white);

    rect(
      12,
      y + h - 43,
      w - 24,
      32,
      9
    );

    fill(C.dark);

    textAlign(C.CENTER, CENTER);
    textSize(10);

    text(
      "実際の地図を読み込んでいます…",
      w / 2,
      y + h - 27
    );
  }
}


// ========================================
// スポット一覧
// ========================================

function drawSpotList(w, y, h) {

  fill(C.cream);
  noStroke();

  rect(0, y, w, h);

  let visible =
    spots.filter(s => matchesSpot(s));

  fill(C.gray);

  textAlign(LEFT, CENTER);
  textSize(11);

  text(
    visible.length + "件のスポット",
    17,
    y + 15
  );

  for (let i = 0; i < visible.length; i++) {

    let s = visible[i];

    let yy = y + 32 + i * 78;

    if (yy + 69 > y + h) {
      break;
    }

    fill(C.white);

    rect(
      13,
      yy,
      w - 26,
      67,
      11
    );

    fill(
      s.category === "歴史"
        ? C.orange
        : C.green
    );

    rect(
      23,
      yy + 16,
      5,
      35,
      3
    );

    fill(C.dark);

    textAlign(LEFT, CENTER);
    textStyle(BOLD);
    textSize(13);

    text(s.name, 38, yy + 22);

    textStyle(NORMAL);

    fill(C.gray);
    textSize(10);

    text(
      s.category + "  ・  " + s.distance,
      38,
      yy + 45
    );

    fill(C.gray);

    textAlign(RIGHT, CENTER);
    textSize(18);

    text("›", w - 30, yy + 33);

    buttons.push({
      x: 13,
      y: yy,
      w: w - 26,
      h: 67,
      action: "spot",
      value: s
    });
  }
}


// ========================================
// スポット検索条件
// ========================================

function matchesSpot(s) {

  let categoryOK =
    selectedCategory === "すべて" ||
    s.category === selectedCategory;

  let q =
    searchText.trim().toLowerCase();

  let searchOK =
    q === "" ||
    s.name.toLowerCase().includes(q) ||
    s.category.toLowerCase().includes(q) ||
    s.address.toLowerCase().includes(q) ||
    s.description.toLowerCase().includes(q);

  return categoryOK && searchOK;
}


// ========================================
// スポット詳細
// ========================================

function drawSpotDetail(w) {

  let s = selectedSpot;

  let cardY = height - 264;

  fill(C.white);
  stroke(C.line);

  rect(
    10,
    cardY,
    w - 20,
    178,
    16
  );

  noStroke();

  fill(C.orange);

  textAlign(LEFT, CENTER);
  textSize(10);

  text(s.category, 24, cardY + 20);

  fill(C.dark);

  textStyle(BOLD);
  textSize(17);

  text(s.name, 24, cardY + 46);

  textStyle(NORMAL);

  fill(C.gray);
  textSize(10);

  text(s.description, 24, cardY + 70);
  text(s.address, 24, cardY + 89);

  text(
    "営業時間：" + s.hours,
    24,
    cardY + 108
  );

  // 閉じる
  fill(C.gray);

  textAlign(RIGHT, CENTER);
  textSize(16);

  text("×", w - 25, cardY + 18);

  buttons.push({
    x: w - 48,
    y: cardY,
    w: 38,
    h: 35,
    action: "close"
  });

  // ルートボタン
  fill(C.green);

  rect(
    22,
    cardY + 126,
    (w - 52) / 2,
    38,
    9
  );

  fill(C.white);

  textAlign(CENTER, CENTER);
  textSize(11);

  text(
    "ここへのルート",
    22 + (w - 52) / 4,
    cardY + 145
  );

  buttons.push({
    x: 22,
    y: cardY + 126,
    w: (w - 52) / 2,
    h: 38,
    action: "setDestination",
    value: s
  });

  // スタンプ
  let got = stamps.includes(s.name);

  fill(
    got
      ? C.pale
      : C.orange
  );

  rect(
    30 + (w - 52) / 2,
    cardY + 126,
    (w - 52) / 2,
    38,
    9
  );

  fill(
    got
      ? C.green
      : C.white
  );

  textSize(11);

  text(
    got
      ? "獲得済み ✓"
      : "スタンプを獲得",
    30 + (w - 52) * 0.75,
    cardY + 145
  );

  buttons.push({
    x: 30 + (w - 52) / 2,
    y: cardY + 126,
    w: (w - 52) / 2,
    h: 38,
    action: "stamp",
    value: s
  });
}

// ========================================
// ルート検索ページ
// ========================================

function drawRoutePage(w) {

  drawPageTitle(
    "ルート検索",
    "行きたい場所までの道のりを確認しよう"
  );

  let y = 155;

  drawRouteSelect(
    w,
    y,
    "出発地",
    spots[routeStart].name,
    "start"
  );

  drawRouteSelect(
    w,
    y + 77,
    "目的地",
    spots[routeEnd].name,
    "end"
  );

  fill(C.orange);

  rect(
    17,
    y + 162,
    w - 34,
    43,
    10
  );

  fill(C.white);
  textSize(13);
  textStyle(BOLD);

  text(
    "徒歩ルートを表示",
    w / 2,
    y + 184
  );

  textStyle(NORMAL);

  buttons.push({
    x: 17,
    y: y + 162,
    w: w - 34,
    h: 43,
    action: "showRoute"
  });

  if (routeVisible) {

    let a = spots[routeStart];
    let b = spots[routeEnd];

    fill(C.white);

    rect(
      17,
      y + 220,
      w - 34,
      125,
      12
    );

    fill(C.dark);
    textSize(14);
    textStyle(BOLD);

    text(
      a.name + " → " + b.name,
      w / 2,
      y + 245
    );

    textStyle(NORMAL);

    let calcDistance =
      approximateDistance(a, b);

    let minutes =
      max(1, round(calcDistance / 65));

    fill(C.green);
    textSize(21);

    text(
      minutes + "分",
      w / 2,
      y + 281
    );

    fill(C.gray);
    textSize(10);

    text(
      "直線距離の目安 " + calcDistance + " m ・ 徒歩",
      w / 2,
      y + 312
    );

    fill(C.orange);
    textSize(10);

    text(
      "※直線距離からの目安です。実際の道路ルートではありません。",
      w / 2,
      y + 331
    );
  }
}


function drawRouteSelect(w, y, label, value, type) {

  fill(C.white);

  rect(
    17,
    y,
    w - 34,
    62,
    11
  );

  fill(C.gray);

  textAlign(LEFT, CENTER);
  textSize(10);

  text(label, 29, y + 17);

  fill(C.dark);

  textSize(13);
  textStyle(BOLD);

  text(value, 29, y + 41);

  textStyle(NORMAL);

  fill(C.green);

  textSize(11);
  textAlign(RIGHT, CENTER);

  text("変更  ›", w - 29, y + 32);

  buttons.push({
    x: 17,
    y: y,
    w: w - 34,
    h: 62,
    action: "cycleRoute",
    value: type
  });
}


// ========================================
// 直線距離計算
// ========================================

function approximateDistance(a, b) {

  const p1 = spotCoordinates[a.name];
  const p2 = spotCoordinates[b.name];

  if (!p1 || !p2) {
    return 0;
  }

  const toRad =
    value => value * Math.PI / 180;

  const lat1 = toRad(p1[0]);
  const lat2 = toRad(p2[0]);

  const dLat =
    toRad(p2[0] - p1[0]);

  const dLon =
    toRad(p2[1] - p1[1]);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(dLon / 2) ** 2;

  return Math.round(
    6371000 *
    2 *
    Math.atan2(
      Math.sqrt(h),
      Math.sqrt(1 - h)
    )
  );
}


// ========================================
// イベントページ
// ========================================

function drawEventPage(w) {

  drawPageTitle(
    "イベント情報",
    "地域の行事や催しを見つけよう"
  );

  for (let i = 0; i < events.length; i++) {

    let e = events[i];

    let y = 160 + i * 112;

    fill(C.white);
    stroke(C.line);

    rect(
      15,
      y,
      w - 30,
      94,
      12
    );

    noStroke();

    fill(C.orange);

    textAlign(LEFT, CENTER);
    textSize(10);

    text(e.category, 29, y + 20);

    fill(C.dark);

    textStyle(BOLD);
    textSize(14);

    text(e.title, 29, y + 43);

    textStyle(NORMAL);

    fill(C.gray);
    textSize(10);

    text(e.date, 29, y + 66);

    buttons.push({
      x: 15,
      y: y,
      w: w - 30,
      h: 94,
      action: "event",
      value: e
    });
  }

  fill(C.gray);
  textSize(10);

  text(
    "※現在はデモ用の仮データです。",
    w / 2,
    height - 105
  );
}


// ========================================
// スタンプ帳
// ========================================

function drawStampPage(w) {

  drawPageTitle(
    "スタンプ帳",
    "まちを歩いてスタンプを集めよう"
  );

  fill(C.white);
  noStroke();

  rect(
    15,
    155,
    w - 30,
    115,
    14
  );

  fill(C.dark);
  textSize(14);
  textStyle(BOLD);

  text(
    "獲得したスタンプ",
    w / 2,
    180
  );

  textStyle(NORMAL);

  fill(C.orange);
  textSize(29);

  text(
    stamps.length + " / " + spots.length,
    w / 2,
    222
  );

  fill(C.gray);
  textSize(10);

  text(
    "たくさんの場所を巡ってみよう！",
    w / 2,
    252
  );

  for (let i = 0; i < spots.length; i++) {

    let col = i % 2;
    let row = floor(i / 2);

    let x =
      15 + col * (w - 30) / 2;

    let y =
      287 + row * 76;

    let ww =
      (w - 40) / 2;

    let got =
      stamps.includes(spots[i].name);

    fill(
      got
        ? C.pale
        : C.white
    );

    stroke(C.line);

    rect(
      x,
      y,
      ww,
      64,
      11
    );

    noStroke();

    fill(
      got
        ? C.green
        : "#B7B7B7"
    );

    textSize(21);

    text(
      got ? "★" : "☆",
      x + ww / 2,
      y + 23
    );

    fill(C.dark);
    textSize(10);

    text(
      spots[i].name,
      x + ww / 2,
      y + 47
    );
  }
}


// ========================================
// 共通タイトル
// ========================================

function drawPageTitle(title, subtitle) {

  fill(C.dark);

  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(19);

  text(title, 17, 105);

  textStyle(NORMAL);

  fill(C.gray);
  textSize(10);

  text(subtitle, 18, 130);
}

// ========================================
// 下部ナビゲーション
// ========================================

function drawBottomNav(w) {

  let y = height - 70;

  fill(C.white);
  stroke(C.line);

  rect(0, y, w, 70);

  noStroke();

  let nav = [
    ["map", "⌖", "地図"],
    ["route", "↗", "ルート"],
    ["event", "▣", "イベント"],
    ["stamp", "★", "スタンプ"]
  ];

  for (let i = 0; i < nav.length; i++) {

    let x =
      w * (i + 0.5) / 4;

    let active =
      currentPage === nav[i][0];

    fill(
      active
        ? C.orange
        : C.gray
    );

    textSize(21);

    text(
      nav[i][1],
      x,
      y + 23
    );

    textSize(10);

    text(
      nav[i][2],
      x,
      y + 49
    );

    buttons.push({
      x: i * w / 4,
      y: y,
      w: w / 4,
      h: 70,
      action: "page",
      value: nav[i][0]
    });
  }
}


// ========================================
// マウス操作
// ========================================

function mousePressed() {

  let w = min(width, 440);

  let left =
    (width - w) / 2;

  let mx =
    mouseX - left;

  let my = mouseY;

  if (mx < 0 || mx > w) {
    return;
  }

  for (
    let i = buttons.length - 1;
    i >= 0;
    i--
  ) {

    let b = buttons[i];

    if (
      mx >= b.x &&
      mx <= b.x + b.w &&
      my >= b.y &&
      my <= b.y + b.h
    ) {

      handleAction(b);

      return;
    }
  }
}


// ========================================
// ボタン処理
// ========================================

function handleAction(b) {

  if (b.action === "page") {

    currentPage = b.value;

    selectedSpot = null;
    routeVisible = false;
  }

  if (b.action === "category") {

    selectedCategory = b.value;

    selectedSpot = null;
  }

  if (b.action === "view") {

    viewMode = b.value;

    selectedSpot = null;
  }

  if (b.action === "spot") {

    selectedSpot = b.value;
  }

  if (b.action === "close") {

    selectedSpot = null;
  }

  if (b.action === "focusSearch") {

    searchText = "";
  }

  if (b.action === "stamp") {

    if (!stamps.includes(b.value.name)) {

      stamps.push(b.value.name);
    }
  }

  if (b.action === "setDestination") {

    routeEnd =
      spots.indexOf(b.value);

    routeVisible = false;

    currentPage = "route";

    selectedSpot = null;
  }

  if (b.action === "cycleRoute") {

    if (b.value === "start") {

      routeStart =
        (routeStart + 1) % spots.length;

      if (routeStart === routeEnd) {

        routeStart =
          (routeStart + 1) % spots.length;
      }

    } else {

      routeEnd =
        (routeEnd + 1) % spots.length;

      if (routeEnd === routeStart) {

        routeEnd =
          (routeEnd + 1) % spots.length;
      }
    }

    routeVisible = false;
  }

  if (b.action === "showRoute") {

    routeVisible = true;
  }

  if (b.action === "event") {

    // 今後イベント詳細画面に接続
  }
}


// ========================================
// キーボード検索
// ========================================

function keyTyped() {

  if (
    currentPage === "map" &&
    key.length === 1
  ) {

    searchText += key;
  }
}


function keyPressed() {

  if (
    currentPage === "map" &&
    keyCode === BACKSPACE
  ) {

    searchText =
      searchText.slice(0, -1);

    return false;
  }

  if (keyCode === ESCAPE) {

    selectedSpot = null;
    searchText = "";
  }
}


// ========================================
// 画面サイズ変更
// ========================================

function windowResized() {

  resizeCanvas(
    windowWidth,
    windowHeight
  );

  if (leafletMapInstance) {

    setTimeout(function() {

      leafletMapInstance.invalidateSize();

    }, 100);
  }
}
