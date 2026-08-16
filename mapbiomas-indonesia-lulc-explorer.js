// GEE APP: MAPBIOMAS INDONESIA VISUALIZATION & EXPORT (30m)
// Author: Ridho Gustiawan (https://github.com/rdhgstwn)
// Update: Dual AOI Loader (FAO GAUL 2015 Public DB + User Asset Folder SHP), Minimalist UI, Right Panel Charts, Layer List Enabled, Bilingual.

var CONFIG = {
  startYear: 2000,
  endYear: 2025, 
  collection: 'projects/mapbiomas-public/assets/indonesia/lulc/collection4/mapbiomas_indonesia_collection4_coverage_v2',
  classes: [
    { value: 3,  name: "Hutan Alam / Natural Forest", color: "#006400" },
    { value: 5,  name: "Mangrove", color: "#687537" },
    { value: 9,  name: "Perkebunan Kayu / Forest Plantation", color: "#935132" },
    { value: 11, name: "Rawa / Wetlands", color: "#45C2A5" },
    { value: 13, name: "Tumbuhan Non-Hutan / Non-Forest", color: "#B8AF4F" },
    { value: 21, name: "Pertanian / Agriculture", color: "#ffefc3" },
    { value: 24, name: "Permukiman / Settlement", color: "#ff0000" },
    { value: 25, name: "Non-Vegetasi / Non-Vegetated", color: "#ff99ff" },
    { value: 30, name: "Tambang / Mining", color: "#af2a2a" },
    { value: 31, name: "Tambak / Aquaculture", color: "#8a2be2" },
    { value: 33, name: "Tubuh Air / Water", color: "#0000FF" },
    { value: 40, name: "Sawit / Oil Palm", color: "#ffff00" },
    { value: 41, name: "Sawah / Paddy", color: "#e787f3" }
  ]
};

var STATE = {
  roi: null, roiLayer: null, lulcImage: null, lulcLayer: null,
  selectedYear: 2025, layerName: 'MapBiomas_ID'
};

// MULTILANGUAGE DICTIONARY
var LANG = 'ID';
var langElems = [];

var TXT = {
  EN: {
    title: 'MAPBIOMAS INDONESIA EXPLORER',
    h1: '1 — AREA OF INTEREST (AOI)',
    h1_src: 'AOI Source Method:',
    optPublic: '1. GEE Public Admin DB (FAO GAUL 2015)',
    optAsset: '2. My GEE Asset / Project SHP',
    t16: 'Select Admin Level (2015 Data):',
    t18: 'Search Region Name (FAO GAUL 2015):',
    t19: '🔍 Search & Load Boundary (2015)',
    phAdmin: 'e.g. Jawa Barat, Bogor, Indonesia',
    t16_asset: 'Account/Project Folder:',
    t17: '🔄 Refresh Assets',
    t18_asset: 'Select Boundary SHP (ROI):',
    t19_asset: '📥 Load Selected Asset',
    selEmpty: '-- Search folder first --',
    btnPoly: '⬟ Draw Polygon',
    btnRect: '⬛ Draw Rectangle',
    btnClear: '🗑 Clear Area',
    h2: '2 — LULC PARAMETERS',
    lblYear: 'Select Year:',
    btnProcess: '▶ PROCESS LULC MAP',
    h3: '3 — EXPORT (Drive / Asset)',
    lblDest: 'Export Destination:',
    lblTask: 'Task Name:',
    lblFile: 'File Name:',
    lblFolder: 'Folder Name / Asset Path:',
    btnExport: '⬇ SUBMIT EXPORT',
    hStat: 'AREA STATISTICS & CHARTS (Ha)',
    hLeg: 'CLASS LEGEND',
    lblTotal: 'Overall Total:',
    statusWait: '✔ Waiting for AOI input...',
    noRender: 'No map rendered yet.'
  },
  ID: {
    title: 'MAPBIOMAS INDONESIA EXPLORER',
    h1: '1 — AREA OF INTEREST (AOI)',
    h1_src: 'Pilihan Sumber Batas (AOI):',
    optPublic: '1. Database Admin GEE Publik (FAO GAUL 2015)',
    optAsset: '2. Aset GEE Saya / SHP Proyek',
    t16: 'Pilih Tingkat Administrasi (Data 2015):',
    t18: 'Cari Nama Wilayah (FAO GAUL 2015):',
    t19: '🔍 Cari & Muat Batas Wilayah (2015)',
    phAdmin: 'cth: Jawa Barat, Bogor, Indonesia',
    t16_asset: 'Nama Akun / Folder Proyek & Refresh:',
    t17: '🔄 Refresh Aset',
    t18_asset: 'Pilih SHP Batas (ROI):',
    t19_asset: '📥 Muat Aset Terpilih',
    selEmpty: '-- Cari folder terlebih dahulu --',
    btnPoly: '⬟ Gambar Poligon',
    btnRect: '⬛ Gambar Kotak',
    btnClear: '🗑 Bersihkan Area',
    h2: '2 — PARAMETER LULC',
    lblYear: 'Pilih Tahun:',
    btnProcess: '▶ PROSES PETA LULC',
    h3: '3 — EKSPOR (Drive / Asset)',
    lblDest: 'Tujuan Ekspor:',
    lblTask: 'Nama Tugas (Task):',
    lblFile: 'Nama File:',
    lblFolder: 'Nama Folder / Path Asset:',
    btnExport: '⬇ SUBMIT EKSPOR',
    hStat: 'STATISTIK AREA & GRAFIK (Ha)',
    hLeg: 'LEGENDA KELAS',
    lblTotal: 'Total Keseluruhan:',
    statusWait: '✔ Menunggu input area (AOI)...',
    noRender: 'Belum ada peta yang dirender.'
  }
};

// UI HELPER FUNCTIONS
function T(id, type, w) { langElems.push({id: id, type: type, w: w}); return w; }

function lbl(id, sz, col, bold) {
  return T(id, 'label', ui.Label(TXT[LANG][id] || id, { 
    fontSize: sz || '11px', color: col || '#000000', margin: '3px 0', 
    fontWeight: bold ? 'bold' : 'normal', backgroundColor: '#00000000' 
  }));
}
function lblD(text, sz, col, bold) {
  return ui.Label(text, { 
    fontSize: sz || '11px', color: col || '#000000', margin: '3px 0', 
    fontWeight: bold ? 'bold' : 'normal', backgroundColor: '#00000000' 
  });
}

function sep()  { return ui.Label('', { backgroundColor:'#cccccc', height:'1px', margin:'8px 0', stretch:'horizontal', padding:'0' }); }
function hdr(id) { return T(id, 'label', ui.Label(TXT[LANG][id] || id, { fontSize:'12px', fontWeight:'bold', color: '#000000', margin:'10px 0 4px 0', backgroundColor:'#00000000' })); }

function btn(id, fn) {
  return T(id, 'button', ui.Button({ 
    label: TXT[LANG][id] || id, 
    style: { stretch:'horizontal', margin:'3px 0', fontSize:'11px', color:'#000000' }, 
    onClick: fn 
  }));
}
function inp(id, val) { 
  return T(id, 'textbox', ui.Textbox({ placeholder: TXT[LANG][id] || id, value:val||'', style:{stretch:'horizontal', margin:'2px 0', fontSize:'11px', color: '#000000'} })); 
}
function selBox(items, val) { 
  return ui.Select({ items:items, value:val, style:{stretch:'horizontal', fontSize:'11px', margin:'2px 0'} }); 
}
function row2(a, b) { return ui.Panel([a, b], ui.Panel.Layout.flow('horizontal'), {stretch:'horizontal', backgroundColor:'#00000000', margin:'0'}); }

// LAYOUT SETUP
var mainMap = ui.root.widgets().get(0);
ui.root.clear();
ui.root.setLayout(ui.Panel.Layout.flow('horizontal'));

var leftPanel = ui.Panel({ 
  layout: ui.Panel.Layout.flow('vertical'), 
  style: { width:'360px', padding:'10px 12px', backgroundColor:'#ffffff', border: '1px solid #cccccc' } 
});

var rightPanel = ui.Panel({ 
  layout: ui.Panel.Layout.flow('vertical'), 
  style: { width:'360px', padding:'10px 12px', backgroundColor:'#ffffff', border: '1px solid #cccccc' } 
});

ui.root.add(leftPanel);
ui.root.add(mainMap);
ui.root.add(rightPanel);

mainMap.style().set({ cursor:'crosshair' });
mainMap.setOptions('HYBRID');
mainMap.setControlVisibility({ layerList: true, mapTypeControl: true, drawingToolsControl: false, scaleControl: true });
mainMap.setCenter(118.0, -2.5, 5);

var drawingTools = mainMap.drawingTools();
drawingTools.setShown(false);
while (drawingTools.layers().length() > 0) { drawingTools.layers().remove(drawingTools.layers().get(0)); }
drawingTools.layers().add(ui.Map.GeometryLayer({ geometries:[], name:'AOI', color:'#000000' }));

// LANGUAGE PANEL ON MAP
var langPanel = ui.Panel({ 
  layout: ui.Panel.Layout.flow('horizontal'), 
  style: { position: 'top-right', padding: '4px', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '4px', border: '1px solid #000000' } 
});
var btnEN = ui.Button({label: 'EN', style: {margin: '0 2px', padding: '0', color: '#000000'}, onClick: function(){ switchLang('EN'); }});
var btnID = ui.Button({label: 'ID', style: {margin: '0 2px', padding: '0', color: '#000000', fontWeight: 'bold'}, onClick: function(){ switchLang('ID'); }});
langPanel.add(btnEN); langPanel.add(btnID); mainMap.add(langPanel);

function switchLang(l) {
  LANG = l;
  btnEN.style().set('fontWeight', l === 'EN' ? 'bold' : 'normal');
  btnID.style().set('fontWeight', l === 'ID' ? 'bold' : 'normal');
  
  langElems.forEach(function(e) {
    if (e.type === 'legend') {
      var parts = e.clsName.split(' / ');
      var txt = LANG === 'EN' ? (parts[1] ? parts[1].trim() : parts[0].trim()) : parts[0].trim();
      e.w.setValue(txt);
      return;
    }
    var text = TXT[LANG][e.id]; if (!text) return;
    if (e.type === 'label') { e.w.setValue(text); } 
    else if (e.type === 'button' || e.type === 'checkbox') { e.w.setLabel(text); } 
    else if (e.type === 'textbox') { e.w.setPlaceholder(text); }
  });

  if (selRoiAsset.items().get(0) === TXT['ID']['selEmpty'] || selRoiAsset.items().get(0) === TXT['EN']['selEmpty']) {
     selRoiAsset.items().reset([TXT[LANG]['selEmpty']]);
     selRoiAsset.setValue(TXT[LANG]['selEmpty']);
  }
  
  statusBox(LANG === 'EN' ? '✔ Waiting for AOI input...' : '✔ Menunggu input area (AOI)...', false);
  
  if (STATE.lulcImage && STATE.roi) {
    calculateArea();
  }
}

// FLOATING STATUS BOX & RESET FUNCTION
var statusLabel = ui.Label(TXT[LANG].statusWait, { 
  fontSize:'11px', fontWeight:'bold', color:'#000000', margin:'0', padding:'4px 8px', backgroundColor:'#00000000' 
});
var statusPanel = ui.Panel({
  widgets: [statusLabel],
  style: { position: 'top-left', padding: '2px', backgroundColor: 'rgba(255, 255, 255, 0.9)', border: '1px solid #000000', shown: true }
});
mainMap.add(statusPanel);

function statusBox(msg, warn) {
  statusLabel.setValue(String(msg));
  statusPanel.style().set('backgroundColor', warn ? 'rgba(255, 225, 225, 0.95)' : 'rgba(255, 255, 255, 0.95)');
}

function clearOldResults() {
  if (STATE.lulcLayer) { mainMap.remove(STATE.lulcLayer); STATE.lulcLayer = null; }
  STATE.lulcImage = null;
  if (typeof statsContainer !== 'undefined') { 
    statsContainer.clear(); 
    statsContainer.add(lblD(TXT[LANG].noRender, '11px', '#000000', false));
  }
}

// SCAN USER ASSET FUNCTION
function fetchAssetsToDropdown(inputName, dropdownWidget) {
  if (!inputName) { statusBox(LANG==='EN'?'⚠ Please enter an account or project name.':'⚠ Harap masukkan nama akun atau proyek.', true); return; }
  var loadTxt = LANG === 'ID' ? '⏳ Memuat...' : '⏳ Loading...';
  dropdownWidget.items().reset([loadTxt]); dropdownWidget.setValue(loadTxt);
  
  var possiblePaths = [];
  if (inputName.indexOf('/') > -1) {
    possiblePaths.push(inputName);
    if (inputName.indexOf('projects/') !== 0 && inputName.indexOf('users/') !== 0) {
      var parts = inputName.split('/'); var rootAcc = parts[0]; var subFolder = parts.slice(1).join('/');
      possiblePaths.push('projects/' + rootAcc + '/assets/' + subFolder); possiblePaths.push('users/' + inputName);
    }
  } else { 
    possiblePaths.push('projects/' + inputName + '/assets'); possiblePaths.push('users/' + inputName); 
  }

  function tryPath(index) {
    if (index >= possiblePaths.length) {
      statusBox(LANG==='EN'?'⚠ No SHP assets found. If inside a folder, type: account/folder_name':'⚠ Tidak ada aset SHP. Jika dalam folder, ketik: akun/nama_folder', true);
      dropdownWidget.items().reset([TXT[LANG].selEmpty]); dropdownWidget.setValue(TXT[LANG].selEmpty); return;
    }
    var currentPath = possiblePaths[index];
    statusBox((LANG==='EN'?'⏳ Scanning: ':'⏳ Memindai: ') + currentPath + '...', false);
    
    ee.data.getList({id: currentPath}, function(list, err) {
      if (err || !list) { tryPath(index + 1); } 
      else {
        var tables = [];
        list.forEach(function(asset) {
          var t = String(asset.type).toUpperCase();
          if (t === 'TABLE' || t === 'FEATURECOLLECTION' || t === 'FEATURE_COLLECTION') { tables.push(asset.id); }
        });
        if (tables.length === 0) { tryPath(index + 1); } 
        else {
          dropdownWidget.items().reset(tables); dropdownWidget.setValue(tables[0]);
          statusBox((LANG==='EN'?'✔ Found ':'✔ Ditemukan ') + tables.length + ' SHP assets.', false);
        }
      }
    });
  }
  tryPath(0);
}

// LEFT PANEL SETUP
leftPanel.add(lbl('title', '14px', '#000000', true));

// Widget Author tepat di bawah judul
var authorPanel = ui.Panel([
  ui.Label('👤 Author: ', {fontSize: '10px', color: '#555555', margin: '0 2px 2px 0', backgroundColor: '#00000000'}),
  ui.Label('Ridho Gustiawan', {fontSize: '10px', color: '#1a73e8', margin: '0', textDecoration: 'underline', fontWeight: 'bold', backgroundColor: '#00000000'}, 'https://github.com/rdhgstwn')
], ui.Panel.Layout.flow('horizontal'), {margin: '0 0 4px 0', backgroundColor: '#00000000'});
leftPanel.add(authorPanel);
leftPanel.add(sep());

// 1 - AREA OF INTEREST (AOI)
leftPanel.add(hdr('h1'));
leftPanel.add(lbl('h1_src', '10px', '#000000', true));

var selAoiMode = selBox([
  '1. Database Admin GEE Publik (FAO GAUL 2015)',
  '2. Aset GEE Saya / SHP Proyek'
], '1. Database Admin GEE Publik (FAO GAUL 2015)');
leftPanel.add(selAoiMode);

// Sub-Panel A: FAO GAUL 2015 Public Database
var panelPublicAoi = ui.Panel({ layout: ui.Panel.Layout.flow('vertical'), style: {margin: '3px 0', padding: '0', backgroundColor: '#00000000'} });
var selAdminLevel = selBox([
  'Provinsi (Level 1)', 
  'Kabupaten / Kota (Level 2)', 
  'Negara (Level 0)'
], 'Provinsi (Level 1)');
var inpAdminName = inp('phAdmin', 'Jawa Barat');

function searchAndLoadAdminROI() {
  var query = inpAdminName.getValue();
  if (!query || query.trim() === '') {
    statusBox(LANG === 'EN' ? '⚠ Please enter a region name.' : '⚠ Masukkan nama wilayah.', true);
    return;
  }
  query = query.trim();
  var level = selAdminLevel.getValue();
  
  var assetPath = 'FAO/GAUL/2015/level1';
  var propName = 'ADM1_NAME';
  
  if (level.indexOf('Level 2') > -1 || level.indexOf('Kabupaten') > -1) {
    assetPath = 'FAO/GAUL/2015/level2';
    propName = 'ADM2_NAME';
  } else if (level.indexOf('Level 0') > -1 || level.indexOf('Negara') > -1) {
    assetPath = 'FAO/GAUL/2015/level0';
    propName = 'ADM0_NAME';
  }
  
  statusBox((LANG === 'EN' ? '⏳ Searching FAO GAUL 2015: "' : '⏳ Mencari di FAO GAUL 2015: "') + query + '"...', false);
  
  var fc = ee.FeatureCollection(assetPath);
  var filtered = fc.filter(ee.Filter.stringContains(propName, query));
  
  filtered.size().evaluate(function(sz, err) {
    if (err || sz === 0) {
      statusBox((LANG === 'EN' ? '⚠ Region "' : '⚠ Wilayah "') + query + (LANG === 'EN' ? '" not found in FAO GAUL 2015 (' : '" tidak ditemukan di FAO GAUL 2015 (') + level + ').', true);
      return;
    }
    
    clearOldResults();
    while (drawingTools.layers().length() > 0) { drawingTools.layers().remove(drawingTools.layers().get(0)); }
    drawingTools.layers().add(ui.Map.GeometryLayer({ geometries:[], name:'AOI', color:'#000000' }));

    if (STATE.roiLayer) { 
      mainMap.remove(STATE.roiLayer); 
      STATE.roiLayer = null;
    }
    
    STATE.roi = filtered;
    mainMap.centerObject(filtered);
    STATE.roiLayer = mainMap.addLayer(filtered.style({color: '#e60000', fillColor: '#ff000015', width: 2}), {}, 'AOI [GAUL 2015]: ' + query, true);
    
    statusBox((LANG === 'EN' ? '✔ Loaded [GAUL 2015]: ' : '✔ Berhasil dimuat [GAUL 2015]: ') + query + ' (' + sz + (LANG === 'EN' ? ' features).' : ' wilayah).'), false);
  });
}

var btnSearchAdmin = btn('t19', searchAndLoadAdminROI);
panelPublicAoi.add(lbl('t16', '10px', '#000000'));
panelPublicAoi.add(selAdminLevel);
panelPublicAoi.add(lbl('t18', '10px', '#000000'));
panelPublicAoi.add(inpAdminName);
panelPublicAoi.add(btnSearchAdmin);
leftPanel.add(panelPublicAoi);

// Sub-Panel B: User GEE Asset SHP
var panelAssetAoi = ui.Panel({ layout: ui.Panel.Layout.flow('vertical'), style: {margin: '3px 0', padding: '0', backgroundColor: '#00000000', shown: false} });
var inpRoiFolder = inp('phFolder', 'projects/ee-rdhgstwnn18/assets');
var selRoiAsset = selBox([TXT[LANG]['selEmpty']], TXT[LANG]['selEmpty']);
var btnRefreshRoi = btn('t17', function() { fetchAssetsToDropdown(inpRoiFolder.getValue().trim(), selRoiAsset); });

var btnLoadSelectedAsset = btn('t19_asset', function() {
  var assetId = selRoiAsset.getValue();
  if (!assetId || assetId.indexOf('--') > -1 || assetId.indexOf('⏳') > -1) { 
    statusBox(LANG === 'EN' ? '⚠ Please select a valid asset.' : '⚠ Pilih asset valid.', true); 
    return; 
  }
  statusBox(LANG === 'EN' ? '⏳ Loading asset...' : '⏳ Memuat asset...', false);
  try {
    var asset = ee.FeatureCollection(assetId);
    asset.size().evaluate(function(sz, err) {
      if (err) { statusBox(LANG === 'EN' ? '⚠ Failed to load asset.' : '⚠ Gagal memuat asset.', true); return; }
      
      clearOldResults();
      while (drawingTools.layers().length() > 0) { drawingTools.layers().remove(drawingTools.layers().get(0)); }
      drawingTools.layers().add(ui.Map.GeometryLayer({ geometries:[], name:'AOI', color:'#000000' }));
      
      if (STATE.roiLayer) { mainMap.remove(STATE.roiLayer); STATE.roiLayer = null; }
      
      STATE.roi = asset;
      mainMap.centerObject(asset, 10);
      STATE.roiLayer = mainMap.addLayer(asset.style({color:'#e60000', fillColor:'#ff000015', width:2}), {}, 'ROI: ' + assetId, true);
      statusBox(LANG === 'EN' ? '✔ Asset loaded (' + sz + ' features).' : '✔ Asset dimuat (' + sz + ' fitur).', false);
    });
  } catch(e) { statusBox(LANG === 'EN' ? '⚠ Invalid asset.' : '⚠ Asset tidak valid.', true); }
});

panelAssetAoi.add(lbl('t16_asset', '10px', '#000000'));
panelAssetAoi.add(row2(inpRoiFolder, btnRefreshRoi));
panelAssetAoi.add(lbl('t18_asset', '10px', '#000000'));
panelAssetAoi.add(selRoiAsset);
panelAssetAoi.add(btnLoadSelectedAsset);
leftPanel.add(panelAssetAoi);

// Toggle between Public and Asset Mode
selAoiMode.onChange(function(mode) {
  var isPublic = (mode.indexOf('1') > -1 || mode.indexOf('GAUL') > -1 || mode.indexOf('Publik') > -1);
  panelPublicAoi.style().set('shown', isPublic);
  panelAssetAoi.style().set('shown', !isPublic);
});

// Manual Draw ROI
function clearGeometry() {
  clearOldResults(); 
  STATE.roi = null;
  if (STATE.roiLayer) { mainMap.remove(STATE.roiLayer); STATE.roiLayer = null; }
  while (drawingTools.layers().length() > 0) { drawingTools.layers().remove(drawingTools.layers().get(0)); }
  drawingTools.layers().add(ui.Map.GeometryLayer({ geometries:[], name:'AOI', color:'#000000' }));
  statusBox(LANG === 'EN' ? '✔ Area cleared. Please redraw.' : '✔ Area dibersihkan. Silakan gambar ulang.', false);
}
function drawPolygon()   { clearGeometry(); drawingTools.setShape('polygon');   drawingTools.draw(); statusBox(LANG === 'EN' ? '✏ Drawing Polygon...' : '✏ Mode Gambar Aktif...', false); }
function drawRectangle() { clearGeometry(); drawingTools.setShape('rectangle'); drawingTools.draw(); statusBox(LANG === 'EN' ? '✏ Drawing Rectangle...' : '✏ Mode Kotak Aktif...', false); }

var btnPolyWidget = btn('btnPoly', drawPolygon);
var btnRectWidget = btn('btnRect', drawRectangle);
var btnClearWidget = btn('btnClear', clearGeometry);
leftPanel.add(row2(btnPolyWidget, btnRectWidget));
leftPanel.add(btnClearWidget);

drawingTools.onDraw(ui.util.debounce(function() {
  var layers = drawingTools.layers();
  if (layers.length() > 0 && layers.get(0).geometries().length() > 0) {
    clearOldResults(); 
    var geom = layers.get(0).geometries().get(0);
    STATE.roi = ee.FeatureCollection([ee.Feature(geom)]);
    layers.get(0).setShown(false);
    drawingTools.setShape(null);
    
    if (STATE.roiLayer) mainMap.remove(STATE.roiLayer);
    STATE.roiLayer = ui.Map.Layer(STATE.roi.style({color:'#000000', fillColor:'#00000000', width:2}), {}, 'AOI Boundary');
    mainMap.add(STATE.roiLayer);
    statusBox(LANG === 'EN' ? '✔ AOI successfully created.' : '✔ AOI berhasil dibuat.', false);
  }
}, 500));
leftPanel.add(sep());

// 2 - LULC PARAMETERS
leftPanel.add(hdr('h2'));
var years = [];
for (var y = CONFIG.startYear; y <= CONFIG.endYear; y++) { years.push(y.toString()); }
var selYear = selBox(years, '2023');

leftPanel.add(row2(
  ui.Panel([lbl('lblYear', '10px', '#000000')], ui.Panel.Layout.flow('vertical'), {width:'100px', backgroundColor:'#00000000'}),
  selYear
));

var btnRun = btn('btnProcess', runAnalysis);
leftPanel.add(btnRun);
leftPanel.add(sep());

// 3 - EXPORT OPTIONS
leftPanel.add(hdr('h3'));
var selExportDest = selBox(['Google Drive', 'GEE Asset'], 'Google Drive');
var inpTaskName = inp('lblFile', 'MapBiomas_Export');
var inpExportFolder = inp('lblFolder', 'GEE_Exports');

leftPanel.add(row2(lbl('lblDest', '10px', '#000000'), selExportDest));
leftPanel.add(row2(lbl('lblTask', '10px', '#000000'), inpTaskName));
leftPanel.add(row2(lbl('lblFolder', '10px', '#000000'), inpExportFolder));

var btnExportW = btn('btnExport', submitExportTask);
leftPanel.add(btnExportW);

// RIGHT PANEL SETUP
rightPanel.add(hdr('hStat'));

var statsContainer = ui.Panel({ 
  layout: ui.Panel.Layout.flow('vertical'), 
  style: { padding:'8px', backgroundColor:'#f9f9f9', border:'1px solid #cccccc', minHeight:'60px' } 
});
statsContainer.add(lblD(TXT[LANG].noRender, '11px', '#000000', false));
rightPanel.add(statsContainer);
rightPanel.add(sep());

rightPanel.add(hdr('hLeg'));
var legendPanel = ui.Panel({ layout: ui.Panel.Layout.flow('horizontal', {wrap: true}), style: { padding:'4px', backgroundColor:'#ffffff', border:'1px solid #cccccc' } });
CONFIG.classes.forEach(function(cls) {
  var colorBox = ui.Label('', { backgroundColor: cls.color, padding: '7px', margin: '2px 6px 2px 2px', border:'1px solid #000000' });
  var desc = ui.Label(cls.name.split(' / ')[0], { margin: '2px 10px 2px 0', fontSize: '11px', color:'#000000' });
  langElems.push({ w: desc, type: 'legend', clsName: cls.name });
  legendPanel.add(ui.Panel([colorBox, desc], ui.Panel.Layout.flow('horizontal'), {margin:'0', width:'150px', backgroundColor:'#00000000'}));
});
rightPanel.add(legendPanel);

// MAIN LOGIC FUNCTIONS
function runAnalysis() {
  if (!STATE.roi) { statusBox(LANG === 'EN' ? '⚠ Please define AOI first!' : '⚠ Tentukan AOI terlebih dahulu!', true); return; }
  
  clearOldResults(); 
  
  var year = parseInt(selYear.getValue());
  STATE.selectedYear = year;
  STATE.layerName = 'MapBiomas_' + year;
  statusBox(LANG === 'EN' ? '⏳ Loading MapBiomas ' + year + '...' : '⏳ Memuat MapBiomas tahun ' + year + '...', false);
  
  var mapBiomasImg = ee.Image(CONFIG.collection);
  var bandName = 'classification_' + year; 
  STATE.lulcImage = mapBiomasImg.select(bandName).clip(STATE.roi.geometry());
  
  var fromValues = CONFIG.classes.map(function(c) { return c.value; });
  var toValues = [];
  for (var i = 1; i <= CONFIG.classes.length; i++) { toValues.push(i); }
  
  var remappedImg = STATE.lulcImage.remap(fromValues, toValues);
  var colors = CONFIG.classes.map(function(c) { return c.color; });
  var visParams = { min: 1, max: CONFIG.classes.length, palette: colors };
  
  STATE.lulcLayer = ui.Map.Layer(remappedImg, visParams, STATE.layerName);
  mainMap.add(STATE.lulcLayer);
  
  statusBox(LANG === 'EN' ? '✔ Map ' + year + ' successfully loaded!' : '✔ Peta ' + year + ' berhasil dimuat!', false);
  calculateArea();
}

function calculateArea() {
  if (!STATE.lulcImage || !STATE.roi) return;
  
  statsContainer.clear();
  statsContainer.add(lblD(LANG === 'EN' ? 'Area calculation in progress...' : 'Proses menghitung luas berjalan...', '11px', '#000000'));
  
  var areaImg = ee.Image.pixelArea().addBands(STATE.lulcImage);
  
  var areaCalc = areaImg.reduceRegion({
    reducer: ee.Reducer.sum().group({ groupField: 1, groupName: 'class_value' }),
    geometry: STATE.roi.geometry(), scale: 30, maxPixels: 1e13, tileScale: 16
  });
  
  areaCalc.evaluate(function(result, err) {
    statsContainer.clear();
    if (err) { 
      statsContainer.add(lblD('⚠ Error: ' + err, '11px', '#000000', true)); 
      statusBox(LANG === 'EN' ? '⚠ Calculation failed (Area too complex).' : '⚠ Kalkulasi gagal (Area terlalu kompleks).', true);
      return; 
    }
    
    var groups = result.groups || [];
    var areaDict = {}; 
    groups.forEach(function(g) { areaDict[g.class_value] = g.sum; });
    
    var totalArea = 0;
    
    var dt = {
      cols: [
        {id: 'class', label: 'Class', type: 'string'}, 
        {id: 'area', label: 'Area (Ha)', type: 'number'},
        {id: 'style', role: 'style', type: 'string'}
      ], rows: []
    };
    var pieColors = [];
    
    CONFIG.classes.forEach(function(cls) {
      var areaM2 = areaDict[cls.value] || 0; 
      var areaHa = areaM2 / 10000; 
      totalArea += areaHa;
      
      var parts = cls.name.split(' / ');
      var displayName = LANG === 'EN' ? (parts[1] ? parts[1].trim() : parts[0].trim()) : parts[0].trim();
      
      var row = ui.Panel([
        ui.Label('■', { color: cls.color, margin: '1px 5px 0 0', fontSize: '13px' }),
        ui.Label(displayName + ':', {fontSize:'11px', width:'130px', margin:'2px 0', color: '#000000'}),
        ui.Label(areaHa.toFixed(2) + ' Ha', {fontSize:'11px', fontWeight:'bold', margin:'2px 0', color: '#000000'})
      ], ui.Panel.Layout.flow('horizontal'), {margin:'0', backgroundColor: '#00000000'});
      
      if (areaHa > 0) {
        statsContainer.add(row);
        dt.rows.push({c: [{v: displayName}, {v: areaHa}, {v: cls.color}]});
        pieColors.push(cls.color);
      }
    });
    
    statsContainer.add(sep());
    statsContainer.add(ui.Panel([
      lbl('lblTotal', '11px', '#000000', true),
      lblD(totalArea.toFixed(2) + ' Ha', '11px', '#000000', true)
    ], ui.Panel.Layout.flow('horizontal'), {margin:'0', backgroundColor: '#00000000'}));
    statsContainer.add(sep());
    
    if (totalArea > 0) {
      var chartTitleBar = LANG === 'EN' ? 'Area per Class (Ha)' : 'Luas per Kelas (Ha)';
      var barChart = ui.Chart(dt, 'ColumnChart', {
        title: chartTitleBar, legend: {position: 'none'},
        vAxis: {title: LANG === 'EN' ? 'Hectares' : 'Hektar', textStyle: {color: '#000000'}, titleTextStyle: {color: '#000000'}},
        hAxis: {title: LANG === 'EN' ? 'Class' : 'Kelas', textStyle: {color: '#000000'}, titleTextStyle: {color: '#000000'}},
        backgroundColor: '#f9f9f9', chartArea: {backgroundColor: '#ffffff'}
      });
      barChart.style().set({stretch: 'horizontal', height: '220px', margin: '10px 0'});
      
      var chartTitlePie = LANG === 'EN' ? 'Class Proportion' : 'Proporsi Kelas';
      var pieChart = ui.Chart(dt, 'PieChart', {
        title: chartTitlePie, colors: pieColors, backgroundColor: '#f9f9f9',
        legend: {textStyle: {color: '#000000'}}, pieSliceTextStyle: {color: '#000000'}, chartArea: {backgroundColor: '#ffffff'}
      });
      pieChart.style().set({stretch: 'horizontal', height: '220px', margin: '10px 0'});

      statsContainer.add(barChart);
      statsContainer.add(pieChart);
    }
    
    statusBox(LANG === 'EN' ? '✔ Area calculation & chart complete.' : '✔ Perhitungan luas & grafik selesai.', false);
  });
}

function submitExportTask() {
  if (!STATE.lulcImage || !STATE.roi) { statusBox(LANG === 'EN' ? '⚠ Process LULC map first!' : '⚠ Proses peta LULC terlebih dahulu!', true); return; }

  var tName = (inpTaskName.getValue() || 'MapBiomas_Export').replace(/\s+/g, '_') + '_' + STATE.selectedYear;
  var folder = inpExportFolder.getValue() || 'GEE_Exports';
  var geom = STATE.roi.geometry().bounds();
  
  if (selExportDest.getValue() === 'Google Drive') {
    Export.image.toDrive({
      image: STATE.lulcImage, description: tName, folder: folder,
      fileNamePrefix: tName, region: geom, scale: 30,
      crs: 'EPSG:4326', maxPixels: 1e13
    });
    statusBox(LANG === 'EN' ? '✔ Export Task sent to Tasks tab (Drive).' : '✔ Masuk antrean Drive (Buka Tab Tasks).', false);
  } else {
    var assetPath = folder.replace(/\/$/, '') + '/' + tName;
    Export.image.toAsset({
      image: STATE.lulcImage, description: tName, assetId: assetPath,
      region: geom, scale: 30, crs: 'EPSG:4326', maxPixels: 1e13
    });
    statusBox(LANG === 'EN' ? '✔ Export Task sent to Tasks tab (Asset).' : '✔ Masuk antrean Asset (Buka Tab Tasks).', false);
  }
}

switchLang('EN');