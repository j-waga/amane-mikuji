// 天音の道しるべ：「あなたの今日・今週・来週・今月・今年」。
// 計算は uranai.js（バイオリズム・運気）、meishiki.js（姓名判断・数秘・九星・干支・年の流れ）、kin.js（暦の金運の日）のまま。ここは見せ方だけ。
// 今年の運気は、今月から先を出す同じ計算（yomu の tsuki の先頭）を、1月から12月まで月ごとに呼んで並べたもの。
(function(root){
"use strict";
const NAKA=["体","気持ち","考え"],TAKAI=["体を使う用事は、この日に入れると楽です。","話したい人がいるなら、この日が向いています。","決めごとや調べものは、この日が向いています。"],HIKUI=["体は無理をせず、早めに休んでください。","気持ちのほうは、返事を短くしておけば大丈夫です。","大事な返事は、ひと晩おいてください。"];
const KIKAN=[["hi","今日"],["shu","今週"],["rai","来週"],["tsuki","今月"],["nen","今年"]];
const yb=d=>"日月火水木金土"[d.getDay()],HD=d=>`${d.getMonth()+1}月${d.getDate()}日（${yb(d)}）`,mod=(a,b)=>((a%b)+b)%b;
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e?e[a]=v:e.setAttribute(a,v);e.append(...k.flat().filter(x=>x!=null));return e},P=(t,c)=>el("p",{textContent:t,className:c||""});
const g0=(t,o,c)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",t);for(const k in o)e.setAttribute(k,o[k]);if(c!=null)e.textContent=c;return e};
const yomu=(b,d)=>root.URANAI.yomu(b,d),keta=n=>{while(n>9)n=[...String(n)].reduce((a,c)=>a+ +c,0);return n};
const nenUn=(b,y)=>[...Array(12)].map((_,m)=>({m:m+1,s:yomu(b,new Date(y,m,1)).tsuki[0].s}));
// 今週の一歩を始めるのに向く日。人に話すこと＝気持ち、休むこと・体を使うこと＝体、書く・調べる・決めること＝考え
function mukuHi(b,now,yaru){const i=/(話して|聞いて|伝えて|送って|頼んで|声をかけて|言って|提案して)ください/.test(yaru)?1:/(休んで|歩いて|飲んで|行って作業して|へ行って|過ごして)ください/.test(yaru)?0:2,h=yomu(b,now).hi;return{hi:h[["kara","hana","kime"][i]],na:["体","気持ち","考える力"][i]}}
// p={umare,now,mode0}。姓名判断・数秘・九星・干支は moto.js が出す
function hako(p){
  const{umare:b,now}=p,un=yomu(b,now),day=k=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+k),H=k=>HD(day(k));
  const kara=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
  const w=300,h=164,y=v=>80-v*50;let mode=p.mode0||"hi",zure=0,A=0,B=0,k=0;
  const svg=g0("svg",{viewBox:`0 0 ${w} ${h}`,class:"bio","aria-hidden":"true"}),sl=el("input",{type:"range",step:1,ariaLabel:"見る日を動かす",oninput:()=>{k=+sl.value;kaku()}}),dai=el("span",{}),yomi=el("div",{className:"yomi"}),nami=el("div",{},svg,sl),toshi=el("div",{}),unP=P(un.un),chuiP=P("気をつける日は、"+un.chui+"。");yomi.setAttribute("aria-live","polite");
  const x=q=>8+(q-A)/(B-A)*240,toDay=e=>{const r=svg.getBoundingClientRect();return Math.min(B,Math.max(A,Math.round(A+((e.clientX-r.left)/r.width*w-8)/240*(B-A))))},ugoku=e=>{const q=toDay(e);if(q!==k){k=q;sl.value=k;kaku()}};
  svg.addEventListener("pointerdown",e=>{svg.setPointerCapture(e.pointerId);ugoku(e)});svg.addEventListener("pointermove",e=>{if(e.buttons)ugoku(e)});
  const takasa=(n,q)=>{const v=n.v(q),up=n.v(q+.5)>n.v(q-.5);return(v>.9?"いちばん高いころ":v>.35?"高め":v>-.35?"まんなか":v>-.9?"低め":"いちばん低いころ")+(Math.abs(v)>.9?"":up?"・上り":"・下り")};
  function han(){ // 今日＝前後3日、今週＝今日から7日、来週＝その次の7日、今月＝1日から月末、今年＝月ごとの運気
    nami.hidden=yomi.hidden=mode==="nen";toshi.hidden=mode!=="nen";unP.hidden=!!zure||!["tsuki","nen"].includes(mode);chuiP.hidden=!!zure||mode==="nen"||mode==="rai"; // この先の話は、いまの期間を見ている時だけ添える
    if(mode==="nen"){const Y=now.getFullYear()+zure;dai.textContent=Y+"年";return nenKaku(Y)}
    if(mode==="hi"){k=zure;A=k-3;B=k+3}else if(mode==="shu"||mode==="rai"){A=(zure+(mode==="rai"?1:0))*7;B=A+6;k=A}
    else{A=kara(new Date(now.getFullYear(),now.getMonth()+zure,1));B=kara(new Date(now.getFullYear(),now.getMonth()+zure+1,0));k=zure?A:0}
    const s=day(A);dai.textContent=mode==="hi"?(zure===0?"今日　":zure===1?"明日　":zure===-1?"昨日　":"")+H(zure):mode==="tsuki"?`${s.getFullYear()}年${s.getMonth()+1}月`:`${H(A)}〜${day(A).getMonth()===day(B).getMonth()?H(B).replace(/^\d+月/,""):H(B)}`;
    sl.min=A;sl.max=B;sl.value=k;kaku()}
  function kaku(){
    const t=mode==="tsuki",q0=[g0("line",{x1:8,x2:248,y1:80,y2:80})];
    for(let q=A;q<=B;q++){const d=day(q);if(!t||(d.getDate()-1)%7===0)q0.push(g0("text",{x:x(q),y:158,class:"d","text-anchor":q===A?"start":q===B&&!t?"end":"middle",style:"font-size:12px"},t?d.getDate()+"日":d.getDate()+yb(d)))}
    if(A<=0&&B>=0)q0.push(g0("line",{x1:x(0),x2:x(0),y1:20,y2:142,"stroke-dasharray":"3 3"}),g0("text",{x:Math.min(w-16,Math.max(20,x(0))),y:13,class:"d","text-anchor":"middle"},"今日"));
    q0.push(g0("line",{x1:x(k),x2:x(k),y1:20,y2:142,style:"stroke:var(--sub);stroke-width:2"}));
    const ys=un.nami.map((n,i)=>({i,y:y(n.v(B))})).sort((a,b)=>a.y-b.y);ys.forEach((q,j)=>{if(j&&q.y-ys[j-1].y<17)q.y=ys[j-1].y+17});
    un.nami.forEach((n,i)=>{const c=g0("g",{class:"b"+i});let s="";const dq=(B-A)/60;for(let j=0;j<=60;j++){const q=A+j*dq;s+=(j?"L":"M")+x(q).toFixed(1)+" "+y(n.v(q)).toFixed(1)}c.append(g0("path",{d:s}),g0("circle",{cx:x(k),cy:y(n.v(k)),r:5,class:"t"}),g0("text",{x:252,y:ys.find(q=>q.i===i).y+4,class:"t"},NAKA[i]));q0.push(c)});
    svg.replaceChildren(...q0);
    const v=un.nami.map(n=>n.v(k)),hiI=v.indexOf(Math.max(...v)),loI=v.indexOf(Math.min(...v)),dl=el("dl",{});
    un.nami.forEach((n,i)=>dl.append(el("dt",{className:"b"+i,textContent:NAKA[i]}),el("dd",{textContent:takasa(n,k)})));
    const hito=k<0?"過ぎた日です。この日はどうだったか、思い出してみてください。":[v[hiI]>.35?TAKAI[hiI]:"",v[loI]<-.35?HIKUI[loI]:""].join("")||"どれも大きくは動かない日です。いつもどおりで大丈夫です。";
    yomi.replaceChildren(el("b",{textContent:H(k)+(k===0?"・今日":"")}),dl,P(hito));sl.setAttribute("aria-valuetext",H(k));
    if(mode!=="hi"){const top=n=>{let m=A;for(let q=A;q<=B;q++)if(n.v(q)>n.v(m))m=q;return m};yomi.append(P(`${t?"この月":"この7日"}でいちばん高い日：${un.nami.map((n,i)=>NAKA[i]+" "+H(top(n))).join("、")}`,"small"))}
    if(t&&zure){const m=new Date(now.getFullYear(),now.getMonth()+zure,1),a=yomu(b,m).tsuki,s=a[1].s-a[0].s;yomi.append(P(`${m.getMonth()+1}月の運気は、${s>.25?"来月へ向けて上がっていきます。始めたいことの用意に向く月です。":s<-.25?"来月より高めです。気になっていることに、この月のうちに手をつけると運びやすいです。":"大きく変わらず続きます。いつもの歩幅で大丈夫です。"}`))}
  }
  function nenKaku(Y){ // 年の言葉（数秘の9年の流れ）と、12か月の運気
    const l=nenUn(b,Y),max=Math.max(...l.map(q=>q.s)),n=root.MEI.kantei("","",b,new Date(Y,6,1)).nagare,ko=zure===0;
    toshi.replaceChildren(el("div",{className:"yomi"},el("b",{textContent:`${Y}年は「${n[2].na}」の年`}),P(`${n[2].im}。`)),
      el("ol",{className:"un juni","aria-label":`${Y}年の月ごとの運気`},l.map(q=>el("li",{className:ko&&q.m===now.getMonth()+1?"now":q.s===max?"top":""},el("i",{style:`height:${Math.round(q.s*13)}px`}),String(q.m)))),
      P(hitokoto(l,max,ko?now.getMonth()+1:zure<0?13:0,Y)),
      el("ol",{className:"nen","aria-label":"年の流れ"},n.map((q,i)=>el("li",{className:i===2?"now":""},String(q.y),el("strong",{textContent:q.na})))))}
  // 過ぎた月へ「合わせて用意を」とは言わない。ima＝いまの月（先の年は0、過ぎた年は13）
  function hitokoto(l,max,ima,Y){const na=a=>a.map(q=>q.m+"月").join("・"),yama=l.filter(q=>q.s===max);
    if(ima>12)return`${Y}年は、${na(yama)}の運気がいちばん高い年でした。そのころのことを、一つ思い出してみてください。`;
    if(!ima)return`運気がいちばん高いのは、${na(yama)}です。動きたいことは、そこへ合わせて用意すると運びやすくなります。低い月は、整える月です。`;
    const saki=l.filter(q=>q.m>ima),m2=Math.max(...saki.map(q=>q.s)),r=nenUn(b,Y+1),m3=Math.max(...r.map(q=>q.s));
    if(saki.length)return`これから年末までで運気がいちばん高いのは、${na(saki.filter(q=>q.s===m2))}です。動きたいことは、そこへ合わせて用意すると運びやすくなります。`;
    return`今年いちばん高かったのは、${na(yama)}でした。来年は、${na(r.filter(q=>q.s===m3))}がいちばん高くなります。動きたいことは、そこへ合わせて用意していけます。`}
  const bs=KIKAN.map(([m,na])=>{const e=el("button",{type:"button",textContent:na,onclick:()=>{mode=m;zure=0;osu()}});e.m=m;return e}),osu=()=>{bs.forEach(e=>e.setAttribute("aria-pressed",e.m===mode));han()};
  const ok=(d,s,l)=>el("button",{type:"button",textContent:s,ariaLabel:l,onclick:()=>{zure+=d;han()}});osu();
  return[el("div",{className:"kiri"},...bs),el("div",{className:"okuri"},ok(-1,"‹","前へ"),dai,ok(1,"›","次へ")),nami,yomi,toshi,
    unP,chuiP,
    el("details",{className:"ori"},el("summary",{textContent:"金運のいい日"}),...kinun(un,now))]}
const KIN_I={"天赦日":"天が万物を許す日とされ、何をするにもよいとされます。","一粒万倍日":"一粒のもみが万倍に実るという日。始めることによいとされ、借金は避ける日です。","己巳の日":"60日に一度の、特別な巳の日。弁財天へのお参りによいとされます。","巳の日":"弁財天の使いとされるヘビの日。金運のお参りによいとされます。","寅の日":"虎は千里を行って千里を帰る、という言い伝えから、出したお金が戻る日とされます。"};
function kinun(un,now){ // 点の重みは、公開中のみくじと同じ（考え5・体3・気持ち1）
  const D=k=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+k),l=[];for(let k=0;k<=30;k++){const n=root.KIN.hi(D(k));if(n.length)l.push({k,n})}
  const[a,c,d]=un.nami,ten=k=>d.v(k)*.5+a.v(k)*.3+c.v(k)*.1,best=l.reduce((p,q)=>ten(q.k)>ten(p.k)?q:p),na=[...new Set(l.flatMap(q=>q.n))];
  return[P("昔からの暦で、金運によいとされる日です。これから30日分です。","small"),P(`あなたに合う日は、${HD(D(best.k))}・${best.n.join("と")}。金運の日のうち、あなたのバイオリズムがいちばんよい日です。`),
    el("ul",{className:"kinhi"},l.map(q=>el("li",{},el("span",{textContent:HD(D(q.k))}),q.n.join("・")))),...na.map(n=>P(n+"："+KIN_I[n],"small")),P("もう決めたことの日取りに使ってください。買い物や投資を決める理由にはしないでください。","small")]}
root.UNSEI={hako,mukuHi,nenUn};if(typeof module!=="undefined")module.exports=root.UNSEI;
})(typeof self!=="undefined"?self:globalThis);
