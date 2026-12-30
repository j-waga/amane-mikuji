// 金運のいい日とされる日（昔からの暦の決まり）。計算だけで出す
// 寅の日・巳の日＝日の干支、己巳の日＝60日に一度、一粒万倍日＝節月ごとの日の十二支、天赦日＝季節ごとの日の干支
(function(root){
"use strict";
const DAY=864e5,mod=(a,b)=>((a%b)+b)%b;
// 太陽の位置（meishiki.js と同じ式）。日本時間のその日の終わりで判定
function sunLon(u){const T=(u*DAY+15*36e5)/DAY,J=(T+2440587.5-2451545)/36525,R=Math.PI/180,M=(357.52911+35999.05029*J)*R;return mod(280.46646+36000.76983*J+(1.914602-.004817*J)*Math.sin(M)+.019993*Math.sin(2*M)-.00569,360)}
const MANBAI=[[1,6],[9,2],[0,3],[3,4],[5,6],[9,6],[0,7],[3,8],[9,6],[9,10],[11,0],[3,0]]; // 節月（立春から）ごとの十二支。子＝0
const SHA=[14,30,44,0]; // 春＝戊寅 夏＝甲午 秋＝戊申 冬＝甲子（六十干支。甲子＝0）
// d: 日付（端末の年月日を使う） → その日の名前の一覧
function hi(d){
  const u=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY,e=mod(u+17,60),s=e%12,g=Math.floor(mod(sunLon(u)-315,360)/30),r=[];
  if(e===SHA[Math.floor(g/3)])r.push("天赦日");
  if(MANBAI[g].includes(s))r.push("一粒万倍日");
  if(e===5)r.push("己巳の日");else if(s===5)r.push("巳の日");
  if(s===2)r.push("寅の日");
  return r;
}
root.KIN={hi};if(typeof module!=="undefined")module.exports=root.KIN;
})(typeof self!=="undefined"?self:globalThis);
