// 天音の道しるべ：質問の選び方と、読みの組み立て。画面とは分けてある。
(function(root){
"use strict";
const E0=root.EKISHA||require("./kotoba.js"),T0=root.KATACHO||require("./kata.js"),K6=root.KEKOTOBA||require("./ke.js"),U=root.URANAI||require("./uranai.js"),KO=root.KOTAE||require("./kotae.js");
if(typeof require!=="undefined"&&typeof window==="undefined"){require("./dai-koi.js");require("./dai-shigoto.js")}
// 題材：koi＝恋、shigoto＝仕事、tsuzuke＝続けてきたこと。erabu で切りかえると、下の仕組みが全部その題材の文を使う
const DAI={koi:root.DAI.koi,shigoto:root.DAI.shigoto,tsuzuke:{id:"tsuzuke",g:"自分",na:"続けてきたこと",futatsu:"このまま続けて、大丈夫？",E:E0,T:T0}};
let E=E0,T=T0,ima_="tsuzuke";
const erabu=id=>{const d=DAI[id]||DAI.tsuzuke;ima_=d.id;E=d.E;T=d.T;return d};
const kata=id=>T.KATA.find(k=>k.id===id);
// 5問の答えに近い順。前に選んだ型は後ろへ
function chikai(rec,a){
  const mae={};rec.forEach((r,i)=>{if(r.kata)mae[r.kata]=i+1});
  const all={};rec.forEach(r=>Object.entries(r.a).forEach(([k,v])=>all[k+v]=1));Object.entries(a).forEach(([k,v])=>{delete all[k+(v==="a"?"b":"a")];all[k+v]=1});
  return T.KATA.map((k,i)=>({id:k.id,m:mae[k.id]||0,s:Object.entries(k.au).reduce((t,[x,n])=>t+(all[x]?n:0),0),i})).sort((x,y)=>x.m-y.m||y.s-x.s||x.i-y.i).map(x=>x.id);
}
// 1行の言葉から近い型を探す。見つからなければ空。先に、占わない話かどうかを見る
const naosu=t=>t.normalize("NFKC").toLowerCase().replace(/\s/g,"");
function tomeru(t){const x=naosu(t).replace(/株式会社|薬局|薬剤師|病院(勤|で働|に勤)|忙殺|黙殺|殺到|殺伐|必死/g,"");
  const L=[...Object.entries(T===T0?{}:T.TOMERU),...Object.entries(T0.TOMERU)];return(L.find(([,w])=>w.some(q=>x.includes(q)))||[""])[0]} // 題材ごとの窓口を先に見る
function sagasu(t){const x=naosu(t);return T.KATA.map((k,i)=>({id:k.id,s:k.kw.reduce((n,w)=>n+(x.includes(w)?w.length:0),0),i})).filter(k=>k.s).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,3).map(k=>k.id)}
// 記録1回分：{t:日時, a:{q1:"a",...}, yaru:"文", deki:"dekita"|"mada"（前回のやることの結果）}
const muki=a=>a.q1+a.q5;
const kuichigai=a=>["aa","bb"].includes(muki(a)); // 続けたいのに手放したい／変えたいのに手放せない
// 今回の6問の順番。前の答えで次の質問が変わるので、まだ決まらない所は null。どの道でも6問（2回目からは先頭に「前の今週やること」が付く）
function junban(rec,a={}){
  const ko=([o,x,y])=>[o,a[o]?(a[o]==="a"?x:y):null];
  if(!rec.length)return[...E.MICHI1.flatMap(ko),"q1","q5"];
  const last={};rec.forEach((r,i)=>Object.keys(r.a).forEach(k=>last[k]=i));
  const oya=E.MICHI.filter(m=>!(m[0] in last)).slice(0,2);
  if(oya.length===2)return["mae",...oya.flatMap(ko),"q1","q5"];
  // 親を使い切ったら、まだ聞いていない質問から。それも無くなれば、古いものから
  const nokori=[...E.MICHI1,...E.MICHI].flat().filter(k=>!["q2","q3"].includes(k)).map((k,i)=>({k,o:k in last?last[k]:-1,i})).sort((x,y)=>x.o-y.o||x.i-y.i).slice(0,4).map(x=>x.k);
  return["mae",...nokori,"q1","q5"];
}
const tou=(id,a)=>{const k=E.KAWARI[id];return k&&a[k[0]]?k[1][a[k[0]]]:mon(id).t}; // 前の答えを受けた聞き方
const nokosu=(rec,a)=>Object.fromEntries(junban(rec,a).filter(id=>id&&id!=="mae").map(id=>[id,a[id]])); // 戻って選び直した時に、通らなかった道の答えを捨てる
const mon=id=>E.Q[id]||E.N.find(q=>q.id===id);
// ---- 前に出した文を避ける。mita＝出した文の印（短い数字）の集まり ----
const shirushi=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
const atarashi=(l,mita)=>l.find(x=>x&&!mita.has(shirushi(x)))||"";
// ---- 易：答え6つを下から積む。a＝陽(1) b＝陰(0)。このページ独自の決まり。卦の計算は uranai.js のまま ----
const sen=(rec,a)=>junban(rec,a).filter(id=>id!=="mae").map(id=>a[id]==="a"?1:0);
const HAKKE={乾:"天",兌:"沢",離:"火",震:"雷",巽:"風",坎:"水",艮:"山",坤:"地"};
const ke=l=>{const c=U.castFrom(l);return{n:c.n,l,uchi:HAKKE[c.lower],soto:HAKKE[c.upper],...K6[c.n]}};
// 向かう先：6本のうち1本を、易のくじ（0〜5）で変えた卦。前に「向かう先」の文を出した卦になる線は、できるだけ除く
const kaeru=(l,h)=>l.map((x,i)=>i===h?1-x:x);
// ---- 答えの向き。頭の答え＝q1、本音＝q5。本音をいちばん重く見る ----
// kiri＝向きの出る答えが全部同じ（言い切る）／yori＝頭と本音が同じで、そちらが多い／honne＝頭と本音がちがう（本音の側へ）／ware＝頭と本音は同じでも、ほかの答えが同じ数だけ反対
const muku=(id,v)=>{const m=KO.MUKU[ima_][id];return m?m[v==="a"?0:1]:""};
function kazoe(a){const l=Object.keys(a).map(id=>({id,m:muku(id,a[id])})).filter(x=>x.m),h=muku("q5",a.q5),t=muku("q1",a.q1),n=l.filter(x=>x.m===h).length;
  return{l,m:h,n,c:l.length,k:t!==h?"honne":n===l.length?"zen":n*2>l.length?"yori":"ware"}}
function muke(rec,a){const d=kazoe(a),z=rec.length?kazoe(rec[rec.length-1].a):null,tsuzuki=!!z&&z.m===d.m&&["zen","yori"].includes(z.k);
  return{...d,tsuzuki,k:d.k!=="zen"?d.k:d.c>2||tsuzuki?"kiri":"yori"}} // 向きの出る答えが二つだけの日は、前の回も同じ向きの時だけ言い切る
const awanai=(d,o,n)=>d.k!=="ware"&&KO.AWANAI[o][d.m].includes(n);
// くじ：答えの向きと逆の文になる線と、前に出した卦になる線は、除いて引く
function kuji(rec,a,mita,rand=Math.random){const l=sen(rec,a),d=muke(rec,a),j=[0,1,2,3,4,5].map(i=>[rand(),i]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]),k=h=>ke(kaeru(l,h)),
  au=j.filter(h=>!awanai(d,"saki",k(h).n));return au.find(h=>!mita.has(shirushi(k(h).saki)))??au[0]??j[0]}
const furui=k=>`古い書は、この形を「${k.furu}」と説きます。`;
const KAZU=["","一つ","二つ","三つ","四つ","五つ","六つ"];
// 読み：いちばん上の「一つの答え」と、その理由。hon＝くじが指した線（0〜5）。de＝使った文（次から避ける）
function yomi(rec,a,deki,kid,hon,mita=new Set()){
  const l=sen(rec,a),x=ke(l),y=ke(kaeru(l,hon)),d=muke(rec,a),M=KO.MAYOI[kid],N=KO.NA[ima_],na=N[d.m],hanta=N[d.m==="p"?"n":"p"],de=[],A=(...z)=>{const w=atarashi(z,mita);if(w)de.push(w);return w};
  const narabi=junban(rec,a).filter(z=>z!=="mae").map(id=>({id,q:{...mon(id),t:tou(id,a)},v:a[id],m:N[muku(id,a[id])]||""})),z=id=>narabi.find(q=>q.id===id),kt=id=>z(id).q[z(id).v];
  const X=d.k==="honne"?KO.HONNE[ima_][d.m]:M[d.k==="ware"?2:d.m==="p"?0:1],mata=mita.has(shirushi(X));de.push(X);
  const riyuu={
    kiri:d.c>2?`向きが出る${KAZU[d.c]}の答えが、全部「${na}」でした。「${z("q5").q.t}」にも、「${kt("q5")}」と答えています。`:`前も今日も、答えは「${na}」でした。「${z("q5").q.t}」にも、「${kt("q5")}」と答えています。`,
    yori:d.n<d.c?`向きが出る${KAZU[d.c]}の答えのうち、${KAZU[d.n]}が「${na}」でした。「${z("q5").q.t}」にも、「${kt("q5")}」と答えています。`:`「${z("q1").q.t}」にも、「${z("q5").q.t}」にも、「${na}」の側の答えを選びました。`,
    honne:`「${z("q1").q.t}」には、「${kt("q1")}」。でも、「${z("q5").q.t}」には、「${kt("q5")}」。あとの答えが、あなたの本音です。`,
    ware:`気持ちは「${na}」です。でも、${d.l.filter(q=>q.m!==d.m).map(q=>`「${kt(q.id)}」`).join("と")}という答えは、「${hanta}」を向いています。`}[d.k];
  return{x,y,de,narabi,hon,k:d.k,m:d.m,na,
    mayoi:X,mata,kotae:d.k==="ware"?KO.WARE:KO.KOTAE[ima_][d.k][d.m],riyuu,
    osu:A(...(d.k==="ware"?KO.OSU.ware:[...(d.k==="honne"?KO.OSU[ima_]["h"+d.m]:[]),...KO.OSU[ima_][d.m]])),
    kime:d.k==="ware"?`決めるのは、これだけです。「${M[3]}」`:"",soe:KO.SOE[kid]||"",
    henji:rec.length?A(...E.HENJI[deki]):"",rireki:rec.length?rireki(rec,a):"",
    ima:awanai(d,"ima",x.n)?A(K6.SOTO[x.soto],K6.UCHI[x.uchi])||K6.SOTO[x.soto]:A(x.ima,furui(x),K6.SOTO[x.soto])||x.ima,
    saki:awanai(d,"saki",y.n)?A(K6.SOTO[y.soto],K6.UCHI[y.uchi])||K6.SOTO[y.soto]:A(y.saki,furui(y),K6.SOTO[y.soto])||y.saki};
}
// 直近4回の q1 と q5 が全部同じか
function sorotta(rec,a){const z=[...rec.map(r=>muki(r.a)),muki(a)].slice(-4);return z.length===4&&z.every(x=>x===z[0])}
// その回までに見えたことを渡す。数えた事実だけを言い、先のことは言い切らない
function rireki(rec,a){const z=[...rec.map(r=>kazoe(r.a).m),kazoe(a).m],N=KO.NA[ima_],m=z[z.length-1],kai=z.length,n=z.filter(x=>x===m).length,mae=z[kai-2];
  if(kai===2)return n===2?`前も今日も、本音は「${N[m]}」の側でした。`:`前の本音は「${N[mae]}」、今日の本音は「${N[m]}」の側でした。いま大事にするのは、今日の答えです。`;
  if(n===kai)return`${kai}回とも、本音は「${N[m]}」の側でした。占いが決めたのではなく、あなたが選びつづけてきた答えです。`;
  if(kai>3&&z.slice(-4).every(x=>x===m))return`${kai}回分を並べました。この4回は、ずっと「${N[m]}」の側です。これが、いま続いている向きです。`;
  return`${kai}回のうち${n}回、本音は「${N[m]}」の側でした。今日も、その気持ちを確かめられました。`}
// 今週やること：候補を並べて返す。人に話しかけない形が先、人に聞く形は最後に1つ。答えの向きに合うものだけを出す
function yaru(rec,a,mou,kid,mita=new Set()){
  const d=muke(rec,a),K=kid?kata(kid).yaru:null,ban=K?KO.MAYOI[kid][4].split("/")[d.k==="ware"?2:d.m==="p"?0:1].split("").map(i=>K[i]):[],S=KO.SUSUMU[ima_][d.m],hana=S[S.length-1],su=S.slice(0,-1),tashika=["kiri","yori"].includes(d.k);
  const l=mou?[...E.YARU[mou].slice(0,2),...E.YARU2]:d.k==="ware"?[...ban,...E.YARU[a.q1==="a"?"aa":"bb"].slice(0,2),...E.YARU2]:tashika&&d.m==="n"&&ima_!=="tsuzuke"?[...su,...ban,...E.YARU2]:[...ban,...su,...E.YARU2];
  const sumi=rec.map(r=>r.yaru),deta=x=>sumi.includes(x)||mita.has(shirushi(x)),mada=l.filter(x=>!deta(x)),furui=l.filter(deta).sort((x,y)=>sumi.lastIndexOf(x)-sumi.lastIndexOf(y));
  return[...[...mada,...furui].slice(0,2),mou?E.YARU[mou][2]:tashika&&!(d.m==="p"&&KO.HITO.includes(kid))?hana:K[2]];
}
root.SHIKUMI={DAI,erabu,get E(){return E},get T(){return T},get dai(){return ima_},chikai,sagasu,tomeru,kata,junban,tou,nokosu,mon,yomi,yaru,shirushi,atarashi,sen,ke,kaeru,kuji,muki,kuichigai,sorotta,muke,muku};if(typeof module!=="undefined")module.exports=root.SHIKUMI;
})(typeof self!=="undefined"?self:globalThis);
