'use strict';
// Site reports for drone delivery hubs (docs/sites.html). Numbers only from released studies:
// SITE1 / HUB1 per-hub table and SITE2 per-hub scenarios (lab/hub_locations.json, made by lab/make_hub_locations.js from planned/site1_sites.csv and planned/site2_sites.csv),
// with metro context from INPUTS1 and EVENT1. No new modelling.   node lab/build_sites.js [out]
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '../docs/sites.html');
const H = JSON.parse(fs.readFileSync(path.join(__dirname, 'hub_locations.json'), 'utf8'));
if (H.length !== 197) throw new Error('expected 197 hubs');
// ranks within metro (1 = most homes); ties share the better rank
for (const h of H) { if (!h.s2) throw new Error('missing SITE2 numbers'); h.c12 = h.s2.comm.hu12; h.b12 = h.s2.base.hu12; }
for (const m of ['houston', 'dfw']) for (const [k, rk] of [['c12', 'rankC12'], ['b12', 'rankB12'], ['hu200', 'rank200']]) {
  const L = H.filter(h => h.metro === m).sort((a, b) => b[k] - a[k]); L.forEach((h, i) => { h[rk] = 1 + L.findIndex(x => x[k] === h[k]); h.nMetro = L.length; }); }
const REPO = 'https://github.com/forgottenl5/shared-sky/blob/main/planned/';
const css = `:root{--bg:#03060c;--card:rgba(10,18,32,.78);--ink:#eaf1fb;--ink2:#9fb1c8;--ink3:#6f8299;--line:rgba(140,185,235,.20);--accent:#ffe9a8;--s1:#3987e5;--wing:#3987e5;--zipline:#d95926;--amazon:#199e70;--mono:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;--sans:"Space Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color-scheme:dark}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans)}
body{background:radial-gradient(ellipse 90% 60% at 50% -10%,rgba(57,135,229,.14),transparent 60%),var(--bg)}
main{max-width:1100px;margin:0 auto;padding:40px 16px 56px}
nav{font-family:var(--mono);font-size:13px;margin-bottom:8px}nav a{margin-right:16px;color:var(--s1)}
.kick{font-family:var(--mono);font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent)}
h1{font-size:clamp(28px,5vw,44px);line-height:1.06;margin:10px 0 12px;letter-spacing:-.02em}h2{font-size:22px;margin:0 0 4px}h3{font-size:15px;margin:18px 0 6px;color:var(--ink)}
p,li{color:var(--ink2);font-size:15px;line-height:1.55}b{color:var(--ink)}a{color:var(--s1)}
.cav{border-left:3px solid var(--zipline);padding:2px 0 2px 14px;margin:10px 0}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:18px 0 10px}
.bar button,.bar select,.bar input{font:inherit;font-size:14px;color:var(--ink);background:rgba(140,185,235,.08);border:1px solid var(--line);border-radius:8px;padding:8px 12px}
.bar button[aria-pressed=true]{border-color:var(--accent);background:rgba(255,233,168,.10)}.bar input{flex:1 1 220px;min-width:0}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:16px;align-items:start}
@media (max-width:860px){.grid{grid-template-columns:minmax(0,1fr)}.rep{order:-1}}@media (max-width:600px){.rep table td:last-child{white-space:normal!important}}
.grid>div{min-width:0}.list th{white-space:normal}.panel{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:14px}
.list{max-height:640px;overflow:auto;padding:0}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:left;color:var(--ink2)}th{color:var(--ink);position:sticky;top:0;background:#0b1424;cursor:pointer;white-space:nowrap}
td.n,th.n{text-align:right;font-family:var(--mono)}tr.hub{cursor:pointer}tr.hub:hover td{background:rgba(140,185,235,.06)}tr.sel td{background:rgba(255,233,168,.10)}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}
.map svg{width:100%;height:auto;display:block}.map circle{cursor:pointer}
.tw{overflow-x:auto}.rep table.tri th{position:static;background:none;font-size:12px;white-space:normal;text-align:right;vertical-align:bottom}.rep table.tri th:first-child{text-align:left}.rep table.tri td{text-align:right;font-family:var(--mono);color:var(--ink);white-space:nowrap}.rep table.tri td:first-child{text-align:left;font-family:var(--sans);color:var(--ink2);white-space:normal;min-width:160px}.rep table td:first-child{color:var(--ink2)}.rep table td:last-child{color:var(--ink);font-family:var(--mono);text-align:right;white-space:nowrap}
.tag{display:inline-block;font-family:var(--mono);font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--ink2);margin-right:6px}
.yes{color:#6dffb3}.no{color:#ffb38a}.muted{color:var(--ink3);font-size:13px}.src{font-family:var(--mono);font-size:12px;color:var(--ink3)}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.actions a,.actions button{font:inherit;font-size:13px;color:var(--ink);background:rgba(140,185,235,.08);border:1px solid var(--line);border-radius:8px;padding:7px 12px;text-decoration:none;cursor:pointer}
footer{margin-top:40px;color:var(--ink3);font-size:13px}
@page{margin:16mm}@media print{.yes,.no{color:#000!important;font-weight:700}:root{--ink:#000;--ink2:#222;--ink3:#555;--line:#bbb;color-scheme:light}body,html{background:#fff!important}nav,.bar,.list,.map,.actions,.intro,footer{display:none!important}main{padding:0;max-width:none}.grid{display:block}.panel{border:none;background:#fff;padding:0}.rep table td:last-child{color:#000}a{color:#000}h1{font-size:22px}.printhead{display:block!important}}
.printhead{display:none;font-size:12px;color:#444;margin-bottom:8px}`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Drone hub site reports</title>
<meta name="description" content="One-page reports for 197 drone delivery hubs at real locations in Houston and Dallas–Fort Worth: homes near each hub, overflights within 1 km, and other companies' traffic. Model results from a pre-registered simulation.">
<link rel="stylesheet" href="vendor/fonts/fonts.css">
<style>${css}</style></head><body><main>
<nav><a href="index.html">Shared Sky</a><a href="findings.html">Findings</a><a href="houston.html">Houston</a><a href="dfw.html">Dallas–Fort Worth</a><a href="about.html">About</a></nav>
<div class="intro"><div class="kick">For city staff and residents</div>
<h1>Drone hub site reports</h1>
<p>A one-page report for each of 197 drone delivery hubs at real locations in Houston and Dallas–Fort Worth: who lives next to the hub, who gets the overflights within 1 km, and how much of that traffic comes from other companies, which no single hub's approval covers. Pick a hub from the list or the map, then print or save its report.</p>
<div class="cav"><p><b>Model results, not measurements.</b> Most hubs are at Walmart stores the model chose when building out every company's filed plans; only Houston's 13 operating Wing nests and Amazon's filed sites are known locations. Each report shows overflights at today's published pace and at the companies' filed volumes (with two ways of placing unnamed sites), under direct routes and an assumed lunch peak. Each report states its assumptions and links to the open method. Numbers only: no recommendation on any site or rule.</p></div></div>
<div class="bar" role="group" aria-label="Metro"><button id="mh" aria-pressed="true">Houston</button><button id="md" aria-pressed="false">Dallas–Fort Worth</button>
<select id="co" aria-label="Company"><option value="">All companies</option><option value="wing">Wing</option><option value="zipline">Zipline</option><option value="amazon">Amazon</option></select>
<input id="q" type="search" placeholder="Search store number, city or ZIP" aria-label="Search hubs"></div>
<div class="grid"><div><div class="panel map" id="map"></div><div class="panel list" style="margin-top:16px"><table><thead><tr><th data-k="label">Hub</th><th class="n" data-k="hu200">Homes ≤200 ft</th><th class="n" data-k="c12">Homes 1 km, every 5 min*</th></tr></thead><tbody id="rows"></tbody></table><p class="muted" style="padding:0 10px">* Filed volumes, realistic siting (SITE2). Each report also shows today’s pace and the published siting.</p></div></div>
<div class="panel rep" id="rep"></div></div>
<footer>Shared Sky · data: <a href="${REPO}SITE1_RESULTS_2026-11-29.md">SITE1</a>, <a href="${REPO}HUB1_RESULTS_2026-11-29.md">HUB1</a>, <a href="${REPO}INPUTS1_RESULTS_2026-11-29.md">INPUTS1</a>, <a href="${REPO}EVENT1_RESULTS_2026-11-29.md">EVENT1</a>, <a href="${REPO}SITE2_RESULTS_2026-11-30.md">SITE2</a> · Census 2020 blocks (US Census Bureau) · store locations © OpenStreetMap contributors (ODbL) · <a href="findings.html">All findings</a></footer>
</main>
<script>
const H=${JSON.stringify(H)};const REPO=${JSON.stringify(REPO)};
const CO={wing:'Wing',zipline:'Zipline',amazon:'Amazon'},MET={houston:'Houston',dfw:'Dallas–Fort Worth'};
const PACE={houston:'6 %',dfw:'13 %'},CTX={houston:'Under the siting rule in Zipline’s own filing (commercial land) instead of the model’s random placement of unnamed sites, Houston’s counts rise, so these Houston figures are a lower estimate (INPUTS1).',dfw:'Most DFW sites are already at Walmart stores; realistic siting changes DFW counts little (INPUTS1).'};
let metro='houston',sel=null,sortK='c12',sortD=-1;
const fmt=n=>n===null||n===undefined?'—':Math.round(n).toLocaleString('en-US');
const label=h=>h.company==='amazon'?'Amazon site '+h.site:(h.placement==='cypress'?'Zipline base, Cypress area':(h.name||'Walmart')+' #'+h.site);
const place=h=>[h.city,h.zip].filter(Boolean).join(' ');
const status=h=>h.placement==='operating'?'Operating Wing nest (announced)':h.placement==='amazon'?'Amazon site named in its FAA filing':h.placement==='cypress'?'Zipline’s operating Cypress base; exact pad not public, model point within about 5 km':'Walmart store chosen by the model’s build-out (not an announced hub)';
const col=c=>getComputedStyle(document.documentElement).getPropertyValue('--'+c).trim();
function filtered(){const q=document.getElementById('q').value.trim().toLowerCase(),co=document.getElementById('co').value;return H.filter(h=>h.metro===metro&&(!co||h.company===co)&&(!q||(label(h)+' '+place(h)+' '+CO[h.company]).toLowerCase().includes(q)));}
function drawMap(L){const all=H.filter(h=>h.metro===metro),la=all.map(h=>h.lat),lo=all.map(h=>h.lon),y0=Math.min(...la),y1=Math.max(...la),x0=Math.min(...lo),x1=Math.max(...lo),k=Math.cos((y0+y1)/2*Math.PI/180),W=600,pad=20,sx=(W-2*pad)/((x1-x0)*k),Hh=Math.round((y1-y0)*sx+2*pad);
 const P=h=>[pad+(h.lon-x0)*k*sx,Hh-pad-(h.lat-y0)*sx],ids=new Set(L);
 let s='<svg viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Hub locations in '+MET[metro]+'"><title>Hub locations, '+MET[metro]+'</title>';
 for(const h of all){const [x,y]=P(h),on=ids.has(h),r=h===sel?7:4;s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+col(h.company)+'" fill-opacity="'+(on?.9:.18)+'" stroke="'+(h===sel?'#ffe9a8':'none')+'" stroke-width="2" data-i="'+H.indexOf(h)+'"><title>'+label(h)+(place(h)?', '+place(h):'')+'</title></circle>';}
 const km=10*sx/111.32*1;s+='<line x1="'+pad+'" y1="'+(Hh-8)+'" x2="'+(pad+km)+'" y2="'+(Hh-8)+'" stroke="#9fb1c8"/><text x="'+(pad+km+6)+'" y="'+(Hh-4)+'" fill="#9fb1c8" font-size="11" font-family="monospace">10 km</text>';
 s+='</svg><div class="muted" style="margin-top:6px">'+Object.keys(CO).map(c=>'<span class="dot" style="background:'+col(c)+'"></span>'+CO[c]).join(' &nbsp; ')+' · dots only, no basemap</div>';
 document.getElementById('map').innerHTML=s;document.querySelectorAll('#map circle').forEach(c=>c.onclick=()=>pick(H[+c.dataset.i],1));}
function render(){const L=filtered().sort((a,b)=>sortK==='label'?label(a).localeCompare(label(b))*sortD*-1:(a[sortK]-b[sortK])*sortD);
 document.getElementById('rows').innerHTML=L.map(h=>'<tr class="hub'+(h===sel?' sel':'')+'" data-i="'+H.indexOf(h)+'" tabindex="0"><td><span class="dot" style="background:'+col(h.company)+'"></span>'+label(h)+'<div class="muted">'+(place(h)||CO[h.company])+'</div></td><td class="n">'+fmt(h.hu200)+'</td><td class="n">'+fmt(h.c12)+'</td></tr>').join('')||'<tr><td colspan="3">No hubs match.</td></tr>';
 document.querySelectorAll('tr.hub').forEach(r=>{r.onclick=()=>pick(H[+r.dataset.i],1);r.onkeydown=e=>{if(e.key==='Enter')pick(H[+r.dataset.i],1);};});drawMap(L);}
function report(h){const setback=h.hu200===0,yn=b=>b?'<span class="yes">yes</span>':'<span class="no">no</span>';
 const osm='https://www.openstreetmap.org/?mlat='+h.lat+'&mlon='+h.lon+'#map=16/'+h.lat+'/'+h.lon;
 return '<div class="printhead">Shared Sky · drone hub site report · model results, not measurements · forgottenl5.github.io/shared-sky/sites.html</div>'
 +'<h2>'+CO[h.company]+': '+label(h)+'</h2><div class="muted">'+(place(h)?place(h)+' · ':'')+MET[h.metro]+' · '+h.lat.toFixed(4)+', '+h.lon.toFixed(4)+'</div>'
 +'<p style="margin:8px 0 0"><span class="tag">'+status(h)+'</span></p>'
 +'<h3>Next to the hub</h3><table>'
 +'<tr><td>Homes within 200 ft (a Northglenn-style setback)</td><td>'+fmt(h.hu200)+'</td></tr>'
 +'<tr><td>Would meet a 200 ft setback from housing</td><td>'+yn(setback)+'</td></tr>'
 +'<tr><td>FAA national review: distance to its 65 dB hub contour at this company’s filed volume</td><td>'+(h.own65ft===null?'beyond the review’s table':h.own65ft+' ft')+'</td></tr>'
 +'<tr><td>Homes inside that contour</td><td>'+(h.huOwn65===null?'—':fmt(h.huOwn65))+'</td></tr>'
 +'<tr><td>Homes within 611 ft (the review’s hub noise range)</td><td>'+fmt(h.hu611)+'</td></tr>'
 +'<tr><td>Nearest housing</td><td>about '+fmt(h.nearestFt)+' ft</td></tr></table>'
 +'<h3>Overflights within 1 km, busiest hour (12:00–13:00), all companies</h3><div class="tw"><table class="tri"><tr><th></th><th>Today’s pace<sup>1</sup></th><th>Filed volumes, realistic siting<sup>2</sup></th><th>Filed volumes, model siting<sup>3</sup></th></tr>'
 +tri('Homes with a drone overhead at least every 15 minutes',a=>rng(a.hu4,a.hu4min,a.hu4max))
 +tri('Homes with a drone overhead at least every 5 minutes',a=>rng(a.hu12,a.hu12min,a.hu12max))
 +tri('Busiest spot within 1 km (passes in the hour)',a=>fmt(a.busiest))
 +tri('Share of those passes from other companies (not covered by this hub’s approval)',a=>a.other===null?'—':Math.round(a.other*100)+' %')
 +'</table></div><p class="muted"><sup>1</sup> Wing and Zipline at Walmart’s published pace, about 68 deliveries per store a day (Feb–Apr 2026); Amazon at its filed 1,000 a day (it publishes no volume, so an upper bound). <sup>2</sup> Sites nobody has named placed on commercial land, as Zipline’s filing requires. <sup>3</sup> Sites nobody has named placed at random (the published SITE1 setup). Average of 10 simulated days; range across those days in small type (SITE2).</p>'
 +'<table><tr><td>Rank in '+MET[h.metro]+' by homes under a drone every 5 minutes, filed volumes</td><td>'+h.rankC12+' of '+h.nMetro+' realistic siting; '+h.rankB12+' model siting</td></tr>'
 +'<tr><td>Rank by homes within 200 ft</td><td>'+h.rank200+' of '+h.nMetro+'</td></tr></table>'
 +'<h3>How to read this</h3><ul>'
 +'<li><b>Today vs full build-out.</b> At today’s published pace, frequent overflights near store hubs nearly disappear; what remains is mostly near Amazon sites, whose volume is not published. The filed-volume columns show what the companies’ approvals allow.</li>'
 +'<li><b>Siting.</b> Where the unnamed sites go matters, most in Houston: which hubs rank highest changes between the two sitings (rank correlation 0.57 in Houston, 0.78 in DFW; SITE2).</li>'
 +'<li><b>Loudness.</b> A drone passing overhead peaks at about 53–57 dBA, around conversation level; none reaches 60 dBA at any home. Loud events are deliveries next door: an Amazon delivery averages 70–78 dBA for about 49 seconds within 125 ft, by Amazon’s own table (EVENT1).</li>'
 +'<li><b>Setback and overflights are different measures.</b> Across the store hubs, the number of homes within 200 ft and the number of homes under frequent overflights within 1 km are unrelated (rank correlation 0.01, SITE1).</li></ul>'
 +'<h3>Assumptions and how to check</h3><p class="muted">Homes are Census 2020 housing units at each block’s internal point, so counts close to the hub are approximate; the hub point is the mapped store or site point, not the pad. “Housing within 200 ft” stands in for residentially zoned lots (no zoning data). The 65 dB contour is the FAA review’s conservative national table, not a measurement here. Passes are counted directly overhead (within 50 m); routes are direct with airport detours; the lunch peak (twice the hourly average) is assumed. Every number can be re-run from public code and data: <a href="'+REPO+'SITE1_RESULTS_2026-11-29.md">SITE1</a>, <a href="'+REPO+'HUB1_RESULTS_2026-11-29.md">HUB1</a>, <a href="'+REPO+'INPUTS1_RESULTS_2026-11-29.md">INPUTS1</a>, <a href="'+REPO+'EVENT1_RESULTS_2026-11-29.md">EVENT1</a>, <a href="'+REPO+'SITE2_RESULTS_2026-11-30.md">SITE2</a>. Numbers only: no recommendation on this site or any rule; the FAA’s national review is the subject of a pending court petition. Questions or corrections: <a href="https://github.com/forgottenl5/shared-sky/issues">open an issue</a>.</p>'
 +'<div class="actions"><button onclick="window.print()">Print or save as PDF</button><a href="'+osm+'" rel="noopener">View location on OpenStreetMap</a><a href="#'+h.metro+'-'+h.company+'-'+h.site+'">Link to this report</a></div>';}
function tri(label,f){const h=sel;return '<tr><td>'+label+'</td>'+['pace','comm','base'].map(k=>'<td>'+f(h.s2[k])+'</td>').join('')+'</tr>';}
function rng(m,a,b){return fmt(m)+(a!==b?'<div class="muted" style="font-size:11px">'+fmt(a)+'–'+fmt(b)+'</div>':'');}
function pick(h,scroll){sel=h;document.getElementById('rep').innerHTML=report(h);if(scroll&&window.innerWidth<=860)document.getElementById('rep').scrollIntoView({behavior:'smooth'});if(location.hash!=='#'+h.metro+'-'+h.company+'-'+h.site)history.replaceState(null,'','#'+h.metro+'-'+h.company+'-'+h.site);render();}
function setMetro(m){metro=m;document.getElementById('mh').setAttribute('aria-pressed',m==='houston');document.getElementById('md').setAttribute('aria-pressed',m==='dfw');const L=H.filter(h=>h.metro===m).sort((a,b)=>b.c12-a.c12);pick(L[0]);}
document.getElementById('mh').onclick=()=>setMetro('houston');document.getElementById('md').onclick=()=>setMetro('dfw');
document.getElementById('co').onchange=render;document.getElementById('q').oninput=render;
document.querySelectorAll('th[data-k]').forEach(t=>t.onclick=()=>{const k=t.dataset.k;sortD=sortK===k?-sortD:-1;sortK=k;render();});
const m0=location.hash.slice(1).split('-'),h0=H.find(h=>h.metro===m0[0]&&h.company===m0[1]&&h.site===m0.slice(2).join('-'));
if(h0){metro=h0.metro;document.getElementById('mh').setAttribute('aria-pressed',metro==='houston');document.getElementById('md').setAttribute('aria-pressed',metro==='dfw');pick(h0);}else setMetro('houston');
</script></body></html>`;
fs.writeFileSync(OUT, html);
console.log('wrote', OUT, (html.length / 1024).toFixed(0) + ' KB', 'hubs', H.length);
