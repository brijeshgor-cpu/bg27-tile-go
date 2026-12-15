// Builds the app icons (icons/*.png, icons/icon.svg) from one SVG design.
// Run: node tools/make-icons.cjs   (needs Playwright with Chromium)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const OUT=path.join(__dirname,'..','icons');
fs.mkdirSync(OUT,{recursive:true});

const COLS=['#ff5fae','#5bd35a','#ffa62b','#3d9df5'];
// scale: size of the 2x2 tile block as a share of the icon (smaller for maskable icons, which Android crops to a circle)
function svg(scale=1,round=false){
  const block=320*scale,t=150*scale,g=block-2*t,o=(512-block)/2,r=t*.24;
  const tiles=COLS.map((c,i)=>{
    const x=o+(i%2)*(t+g),y=o+Math.floor(i/2)*(t+g),cx=x+t/2,cy=y+t/2;
    return`<rect x="${x}" y="${y+t*.07}" width="${t}" height="${t}" rx="${r}" fill="#000" opacity=".35"/>
<rect x="${x}" y="${y}" width="${t}" height="${t}" rx="${r}" fill="${c}"/>
<rect x="${x}" y="${y}" width="${t}" height="${t*.5}" rx="${r}" fill="url(#hl)"/>
<rect x="${x+t*.13}" y="${y+t*.13}" width="${t*.74}" height="${t*.74}" rx="${r*.8}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="${t*.04}"/>
<circle cx="${cx}" cy="${cy}" r="${t*.13}" fill="#121423"/>
<circle cx="${cx}" cy="${cy+t*.02}" r="${t*.13}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="${t*.015}"/>`}).join('\n');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23263b"/><stop offset="1" stop-color="#0d0f17"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>
<rect width="512" height="512" ${round?'rx="112"':''} fill="url(#bg)"/>
<rect width="512" height="512" ${round?'rx="112"':''} fill="url(#glow)"/>
${tiles}
</svg>`;
}
const JOBS=[
  ['apple-touch-icon.png',180,svg(1)],   // iOS rounds the corners itself
  ['icon-192.png',192,svg(1)],
  ['icon-512.png',512,svg(1)],
  ['icon-maskable-512.png',512,svg(.78)],
  ['favicon-32.png',32,svg(1.12,true)]
];
(async()=>{
  fs.writeFileSync(path.join(OUT,'icon.svg'),svg(1.12,true));
  const b=await chromium.launch();
  for(const[name,size,s]of JOBS){
    const p=await b.newPage({viewport:{width:size,height:size}});
    await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${s}`);
    await p.screenshot({path:path.join(OUT,name),omitBackground:true});
    await p.close();
  }
  await b.close();
  console.log('icons written to',OUT);
})();
