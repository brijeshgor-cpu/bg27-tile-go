// Captures the real screenshots used in the How to play guide (help/*.png, light and dark).
// Run: node tools/help-shots.cjs   (needs Playwright with Chromium)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'help');
const URL='file://'+path.join(ROOT,'index.html')+'?play';
fs.mkdirSync(OUT,{recursive:true});

// tiles: [x, y, player]; players 0 You (pink), 1 Green, 2 Orange, 3 Blue
function state(tiles,o={}){
  const t={},cnt=[0,0,0,0];
  for(const[x,y,p]of tiles){t[x+','+y]=p;cnt[p]++}
  return Object.assign({pl:[0,1,2,3].map(i=>({c:i,ai:i>0,hand:o.hands?o.hands[i]:15-cnt[i]})),tiles:t,turn:0,phase:'place',sel:null,
    last:null,from:null,win:null,res:null,mr:0,note:'',aim:null,log:[],diag:true,moveOn:true,level:'medium'},o.s||{});
}
const L=(c,t,h)=>({c,t,h:!!h});
const MID=[[0,0,0],[1,0,1],[0,1,2],[1,1,3],[2,1,0],[2,0,1],[-1,1,2],[1,2,3],[0,2,0],[2,2,1],[-1,0,2],[1,-1,3],[3,1,0],[0,-1,1],[2,3,2],[-1,2,3]];
const SHOTS={
  players:{s:state([],{s:{match:{target:30,pts:[10,20,0,10],round:5,start:0,over:false}}}),vp:[1100,760],clip:'#players'},
  place:{s:state([[0,0,1],[1,0,0],[1,1,3],[2,1,2],[0,1,0]],{s:{last:'0,1',log:[L(3,'Blue laid a tile')]}}),vp:[900,640],clip:'board'},
  block:{s:state([[0,0,0],[1,0,0],[2,0,0],[-1,0,3],[1,1,1],[2,1,2],[0,1,3],[3,1,1],[1,-1,2]],{s:{last:'-1,0',log:[L(3,'Blue blocked your 3 in a row',1)]}}),vp:[900,640],clip:'board'},
  threat:{s:state([[0,0,1],[1,0,1],[2,0,1],[3,0,1],[-1,0,0],[1,1,0],[2,1,3],[0,1,2],[3,1,0],[2,-1,2],[1,-1,3]],{s:{last:'3,0',log:[L(1,'Green made 4 in a row',1)]}}),vp:[390,700],clip:'top'},
  aim:{s:state(MID,{s:{turn:1,last:'-1,2',log:[L(3,'Blue laid a tile'),L(2,'Orange made 2 in a row'),L(1,'Green blocked your 2 in a row'),L(0,'You laid a tile')]}}),vp:[390,760],clip:'full',aim:true},
  win:{s:state([[0,0,0],[1,0,0],[2,0,0],[3,0,0],[4,0,0],[0,1,1],[1,1,3],[2,1,2],[3,1,1],[1,-1,2],[3,-1,3],[4,1,3],[2,-1,1]],{s:{phase:'over',res:0,win:['4,0','3,0','2,0','1,0','0,0'],last:'4,0'}}),vp:[900,640],clip:'board'},
  move:{s:state(MID,{hands:[0,0,0,0],s:{phase:'move',log:[L(-1,'All tiles are down. Now each turn moves one tile.')]}}),vp:[900,640],clip:'board',select:true},
  buttons:{s:state([]),vp:[900,640],clip:'buttons'},
  settings:{s:state([]),vp:[600,900],clip:'settings'}
};
(async()=>{
  const b=await chromium.launch(),sizes={};
  for(const mode of['light','dark']){
    for(const[name,sh]of Object.entries(SHOTS)){
      const ctx=await b.newContext({viewport:{width:sh.vp[0],height:sh.vp[1]},deviceScaleFactor:2,reducedMotion:sh.aim?'no-preference':'reduce'});
      const p=await ctx.newPage();
      await p.goto(URL);
      await p.evaluate(([s,mode,aim])=>{localStorage.clear();
        localStorage.setItem('bg27cfg',JSON.stringify({help:true,mode,pace:aim?'relaxed':'normal',warn:true}));
        localStorage.setItem('bg27game',JSON.stringify({S:s,hist:[]}))},[sh.s,mode,!!sh.aim]);
      await p.reload();await p.waitForTimeout(700);
      if(sh.select){await p.click('.bt.mv >> nth=2');await p.waitForTimeout(400)}
      if(sh.aim){await p.waitForSelector('.aim');await p.waitForTimeout(500)}
      let clip;
      const r=async sel=>p.$eval(sel,e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,width:r.width,height:r.height}});
      if(sh.clip==='board'){const q=await r('#board');clip={x:q.x-6,y:q.y-6,width:q.width+12,height:q.height+12}}
      else if(sh.clip==='full')clip={x:0,y:0,width:sh.vp[0],height:sh.vp[1]};
      else if(sh.clip==='top'){const q=await r('#board'),s=await r('#stage');clip={x:0,y:0,width:sh.vp[0],height:Math.min(sh.vp[1],Math.max(q.y+q.height,s.y+120)+12)}}
      else if(sh.clip==='buttons'){const a=await r('#menuB'),z=await r('#setB');clip={x:a.x-10,y:a.y-10,width:z.x+z.width-a.x+20,height:a.height+20}}
      else if(sh.clip==='settings'){await p.click('#setB');await p.waitForTimeout(300);const q=await r('#setDlg');clip={x:q.x,y:q.y,width:q.width,height:Math.min(q.height,430)}}
      else{const q=await r(sh.clip);clip={x:q.x-8,y:q.y-8,width:q.width+16,height:q.height+16}}
      for(const k of['x','y','width','height'])clip[k]=Math.round(clip[k]);
      const png=(await p.screenshot({clip})).toString('base64');
      // Re-encode as WebP in the browser (about 5x smaller than PNG).
      const webp=await p.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
        const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);
        return c.toDataURL('image/webp',.88).split(',')[1]},png);
      fs.writeFileSync(path.join(OUT,`${name}-${mode}.webp`),Buffer.from(webp,'base64'));
      sizes[name]=[clip.width,clip.height];
      await ctx.close();
    }
  }
  fs.writeFileSync(path.join(OUT,'sizes.json'),JSON.stringify(sizes));
  console.log(JSON.stringify(sizes));
  await b.close();
})();
