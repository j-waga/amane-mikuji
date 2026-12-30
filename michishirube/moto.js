// 天音の道しるべ：「もともとのあなた」。名前と生年月日から見える持ち前の力を短く出し、六つの答えとつなぐ。
// 計算は meishiki.js のまま。ここは見せ方だけ。画数の吉凶は出さない。
(function(root){
"use strict";
const M=root.MEI||require("./meishiki.js");
const GO5=n=>["水","木","木","火","火","土","土","金","金","水"][n%10]; // meishiki.js と同じ分け方
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e?e[a]=v:e.setAttribute(a,v);e.append(...k.flat().filter(x=>x!=null));return e},P=(t,c)=>el("p",{textContent:t,className:c||""});
// 持ち前の力（一つ目を最初の占いに出す。二つ目は、つながりの文で使う）
const LP={1:["自分で決めて動き出せる","最初の一歩を自分から出せる"],2:["相手の気持ちを、言葉になる前に拾える","人のそばで静かに支えられる"],3:["言葉や表情で、物事を動かせる","思ったことを明るく表せる"],4:["順番を決めて、こつこつ続けられる","約束を大事に守れる"],5:["変わり目に強く、新しい場所で目が覚める","慣れない所にも飛びこめる"],6:["頼られたことを、最後まで引き受けられる","身近な人を大事に守れる"],7:["一人でじっくり考えて、答えを出せる","物事を深く掘り下げられる"],8:["目に見える形になるまで、粘れる","大きな目標へ力を集められる"],9:["全体を見渡して、人を受け入れられる","広い目で物事を見られる"],11:["理由より先に、大事なことを感じとれる","小さな変化に気づける"],22:["遠い目標を、現実の段取りに変えられる","たくさんのことを一つに組み上げられる"],33:["損得をこえて、人を助けられる","人を丸ごと包みこめる"]};
const KY={"一白水星":["相手に合わせて形を変えられる","静かでも流れを止めない"],"二黒土星":["急がず育てて、実らせる","足もとを大事にできる"],"三碧木星":["思い立ったら、先に動ける","新しいことに若い力を出せる"],"四緑木星":["人と人をつないで広げられる","風のように遠くまで届けられる"],"五黄土星":["まわりの中心で支えられる","どっしりと受けとめられる"],"六白金星":["決めたことを、高い基準でやり通せる","まっすぐに筋を通せる"],"七赤金星":["言葉と楽しさで人を集められる","その場を明るくできる"],"八白土星":["区切りをつけて、積み直せる","山のように腰をすえられる"],"九紫火星":["美しいものと、本質を見抜ける","はっきりと照らし出せる"]};
const KI={木:["まっすぐ伸びていける","人に教わり、人を育てられる"],火:["明るさで人を引きつけられる","気持ちをまっすぐ表せる"],土:["人を安心させ、受けとめられる","どんな話も受けとめられる"],金:["筋を通して、静かに線を引ける","磨くほど光っていける"],水:["よく見て、よく察して動ける","形を変えながら進んでいける"]};
const okB=b=>/^\d{4}-\d\d-\d\d$/.test(b||"")&&b>="1920-01-01"&&new Date(b+"T00:00")<=new Date();
// p={sei,na,umare,now}。何も入っていなければ null。名前だけ、生年月日だけでも出す
function moto(p){const b=okB(p.umare),n=!!(p.sei&&p.na);if(!b&&!n)return null;
  const k=b?M.kantei(p.sei,p.na,p.umare,p.now):null,s=n?M.seimei(p.sei,p.na):null;return{k,v:s&&s.v||null,yomenai:!!s&&!s.v,ki:s&&s.v?GO5(s.v.人格):""}}
function gyo(m){const r=[];
  if(m.v)r.push(["姓名判断",`「${m.ki}」の気`,KI[m.ki][0]+"人"]);else if(m.yomenai)r.push(["姓名判断","","画数を数えられない字がありました。ひらがなで入れ直すと占えます"]);
  if(m.k)r.push(["数秘",`「${m.k.lp.na}」`,LP[m.k.lp.n][0]+"人"],["九星",m.k.kyu.na,KY[m.k.kyu.na][0]+"星"],["干支",`${m.k.eto}（${m.k.etoYomi}）`,""]);return r}
// 要点の札。shosai＝結果の画面では、くわしい画数などを押すと開く
function fuda(m,h,shosai,bun){const e=el("section",{className:"box moto deru"},h,el("dl",{},gyo(m).flatMap(([a,b,c])=>[el("dt",{textContent:a}),el("dd",{},b?el("b",{textContent:b}):null,c)])));
  if(bun)e.append(P(bun,"tsuna"));
  if(shosai){const l=[];if(m.v)l.push(P(Object.entries(m.v).map(([a,n])=>`${a}${n}画`).join("・")));
    if(m.k)l.push(...m.k.hanashi.map(x=>P(x)));else if(m.v)l.push(P(`お名前の真ん中の人格は${m.v.人格}画で、「${m.ki}」の気です。`));
    if(l.length)e.append(el("details",{className:"ori"},el("summary",{textContent:m.v?"くわしい画数と、数の読み":"数と星の、くわしい読み"}),...l))}
  return e}
// 六つの答えとのつながり（1文）。Q＝答えが寄った側。soroi＝向きが出た時、yure＝頭と本音がちがう時・割れた時
const ATO={soroi:["「Q」へ進むあなたを、これからも支えてくれます。","「Q」と決めた後も、いちばんの味方になります。","「Q」へ向かう一歩を、後ろから押してくれます。","「Q」という答えにたどり着くまでも、ずっと働いてきました。","「Q」という答えを、毎日の形にしていく時に役立ちます。","「Q」に寄った今日からも、そのまま使っていけます。"],
 yure:["自分の本音に気づく時の、助けになります。","最後に自分で決める時の、支えになります。","気持ちが揺れるいまも、少しも減っていません。","答えを出した後の毎日でも、あなたを支えてくれます。","二つの気持ちを並べて見る時の、落ち着きになります。","一つずつ確かめて進む時に、役立ちます。"]};
// n＝何回目か（0から）。前半は順に回し、後半はまだ出していないものを選ぶ。返す印には、名前や生年月日の手がかりを入れない
function tsunagi(m,q,yure,n,mita,shirushi){if(!m)return null;const l=[],T=x=>x.replace(/、/g,"");
  for(const i of[0,1]){if(m.k)l.push(`「${m.k.lp.na}」の、${T(LP[m.k.lp.n][i])}力は、`);if(m.v)l.push(`お名前にある「${m.ki}」の気の、${T(KI[m.ki][i])}力は、`);if(m.k)l.push(`${m.k.kyu.na}の、${T(KY[m.k.kyu.na][i])}力は、`)}
  if(!l.length)return null;const a=ATO[yure?"yure":"soroi"],t=a.find(x=>!mita.has(shirushi(x)))||a[n%a.length];return{bun:l[n%l.length]+t.replace("Q",q),shirusu:t}}
root.MOTO={moto,fuda,tsunagi,gyo,okB,LP,KY,KI,ATO};if(typeof module!=="undefined")module.exports=root.MOTO;
})(typeof self!=="undefined"?self:globalThis);
