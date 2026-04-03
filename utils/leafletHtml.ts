export interface Corner { lat: number; lng: number; }

export interface LeafletOptions {
  interactive: boolean;
  corners: Corner[];
  ndviValue: number;
  centerLat: number;
  centerLng: number;
  zoom: number;
}

export function generateLeafletHTML(opts: LeafletOptions): string {
  const { interactive, corners, ndviValue, centerLat, centerLng, zoom } = opts;
  const cornersJson = JSON.stringify(corners);

  return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:100%;height:100%;overflow:hidden;background:#1a2e1a;}
#map{width:100%;height:100%;}
.leaflet-control-attribution{display:none!important;}
.corner-pin{background:#15803D;color:#fff;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;border:3px solid #fff;box-shadow:0 3px 12px rgba(0,0,0,0.45);font-family:-apple-system,sans-serif;}
.corner-pin.first{background:#166534;border-color:#dcfce7;}
.hint-pill{position:fixed;top:14px;left:50%;transform:translateX(-50%);background:rgba(21,128,61,0.92);color:#fff;border-radius:999px;padding:9px 20px;font-size:13px;font-weight:600;z-index:1000;pointer-events:none;white-space:nowrap;box-shadow:0 4px 18px rgba(0,0,0,0.28);font-family:-apple-system,sans-serif;}
.badge-base{position:fixed;background:rgba(255,255,255,0.97);border-radius:16px;padding:10px 16px;z-index:1000;box-shadow:0 6px 20px rgba(0,0,0,0.18);font-family:-apple-system,sans-serif;}
.ndvi-badge{bottom:16px;right:12px;display:flex;align-items:center;gap:10px;}
.ndvi-dot{width:14px;height:14px;border-radius:50%;}
.ndvi-val{font-size:18px;font-weight:700;line-height:1;}
.ndvi-lbl{font-size:11px;color:#6B7280;margin-top:2px;}
.area-badge{bottom:16px;left:12px;}
.area-val{font-size:18px;font-weight:700;color:#15803D;line-height:1;}
.area-lbl{font-size:11px;color:#6B7280;margin-top:2px;}
</style>
</head><body>
<div id="map"></div>
${interactive ? '<div class="hint-pill" id="hint">Tap the map to place farm corners</div>' : ''}
<div class="badge-base ndvi-badge">
  <div class="ndvi-dot" id="ndvi-dot"></div>
  <div><div class="ndvi-val" id="ndvi-val">${ndviValue}</div><div class="ndvi-lbl">NDVI Index</div></div>
</div>
${interactive ? '<div class="badge-base area-badge"><div class="area-val" id="area-val">— ha</div><div class="area-lbl">Farm Area</div></div>' : ''}
<script>
var INTERACTIVE=${interactive ? 'true' : 'false'};
var corners=${cornersJson};
var NDVI=${ndviValue};
function ndviColor(v){return v>=70?'#22C55E':v>=55?'#84CC16':v>=35?'#F59E0B':'#EF4444';}
var color=ndviColor(NDVI);
document.getElementById('ndvi-dot').style.background=color;
document.getElementById('ndvi-val').style.color=color;
var map=L.map('map',{center:[${centerLat},${centerLng}],zoom:${zoom},zoomControl:true,doubleClickZoom:false});
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20}).addTo(map);
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png',{maxZoom:20,opacity:0.7}).addTo(map);
var markers=[],poly=null,pline=null;
function calcArea(pts){
  if(pts.length<3)return 0;
  var a=0;for(var i=0;i<pts.length;i++){var j=(i+1)%pts.length;a+=pts[i].lng*pts[j].lat;a-=pts[j].lng*pts[i].lat;}
  var al=pts.reduce(function(s,p){return s+p.lat;},0)/pts.length;
  return Math.abs(a/2)*111111*111111*Math.cos(al*Math.PI/180)/10000;
}
function mkIcon(i){return L.divIcon({html:'<div class="corner-pin'+(i===0?' first':'')+'">'+( i+1)+'</div>',className:'',iconSize:[32,32],iconAnchor:[16,16]});}
function redraw(){
  markers.forEach(function(m){map.removeLayer(m);});markers=[];
  if(poly){map.removeLayer(poly);poly=null;}if(pline){map.removeLayer(pline);pline=null;}
  corners.forEach(function(c,i){markers.push(L.marker([c.lat,c.lng],{icon:mkIcon(i)}).addTo(map));});
  var ll=corners.map(function(c){return[c.lat,c.lng];});
  if(corners.length>=3){poly=L.polygon(ll,{color:color,fillColor:color,fillOpacity:INTERACTIVE?0.22:0.30,weight:2.5}).addTo(map);}
  else if(corners.length>=2){pline=L.polyline(ll,{color:'#22C55E',weight:2.5,dashArray:'8,5'}).addTo(map);}
  if(INTERACTIVE){
    var area=calcArea(corners);
    var aEl=document.getElementById('area-val');if(aEl)aEl.textContent=corners.length>=3?area.toFixed(2)+' ha':'— ha';
    var h=document.getElementById('hint');if(h){
      h.textContent=corners.length===0?'Tap the map to place farm corners':corners.length<3?'Add '+(3-corners.length)+' more corner(s)':corners.length+' corners · tap to add more';
    }
  }
}
redraw();
if(corners.length>=2){var b=L.latLngBounds(corners.map(function(c){return[c.lat,c.lng];}));map.fitBounds(b,{padding:[40,40]});}
if(INTERACTIVE){
  map.on('click',function(e){
    corners.push({lat:e.latlng.lat,lng:e.latlng.lng});redraw();
    var area=calcArea(corners);
    var msg=JSON.stringify({type:'CORNER_ADDED',corners:corners,area:Math.round(area*100)/100});
    try{window.ReactNativeWebView.postMessage(msg);}catch(er){}
    try{window.parent.postMessage(msg,'*');}catch(er){}
  });
}
function handleCtrl(raw){
  try{var d=JSON.parse(raw);if(d.type==='UNDO'&&corners.length>0){corners.pop();redraw();}if(d.type==='RESET'){corners=[];redraw();}}catch(er){}
}
window.addEventListener('message',function(e){if(e.source!==window)handleCtrl(e.data);});
document.addEventListener('message',function(e){handleCtrl(e.data);});
</script>
</body></html>`;
}
