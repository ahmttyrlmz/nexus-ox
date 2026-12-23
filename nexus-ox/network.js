"use strict";
// Çevirmeli ağ sadece oyun durumudur. Çevir sesi ve bağlantı gürültüsü burada üretilir.
const dialLength=7900;
const netTray=$("#netTray");
netTray.innerHTML=ico("modem");
netTray.onclick=()=>launch("modem");
let line,dialBuffer,dialPlayer;
function online(){return line?.state==="online";}
function makeDialBuffer(ctx){
  const rate=24000,buffer=ctx.createBuffer(1,Math.ceil(rate*dialLength/1000),rate);
  const samples=buffer.getChannelData(0);
  const digits=[[941,1336],[770,1336],[770,1209],[697,1336],[852,1336],[697,1477],[770,1336]];
  const wave=(f,t)=>Math.sin(2*Math.PI*f*t);
  const ramp=(t,length)=>Math.max(0,Math.min(1,220*t,180*(length-t)));
  let hiss=0,prev=0,phase=0;
  for(let i=0;i<samples.length;i++){
    const t=i/rate;
    const r=2*Math.random()-1;
    const noise=.36*r+.64*hiss-.67*prev;
    prev=hiss;hiss=.4*r+.6*hiss;
    let s=0;
    if(t<.55)s=.32*wave(424,t)*ramp(t,.55);
    else if(t<1.74){
      const d=Math.min(6,Math.floor((t-.55)/.17)),u=t-.55-d*.17;
      s=.26*(wave(digits[d][0],u)+wave(digits[d][1],u))*ramp(u,.112);
    }else if(t<2.68){
      s=.29*(wave(437,t)+wave(465,t))*ramp(t-1.88,.57);
    }else if(t<3.82){
      s=.23*wave(2095,t)*(1+.24*wave(15,t))*ramp(t-2.71,1.11);
      if(t>3.16)s+=.14*wave(Math.floor(t*18)%2?1025:1240,t);
    }else if(t<5.25){
      const u=t-3.82;
      const f=[1130,2270,1830,960,2100,1680,2380,1160][Math.floor(u*14)%8];
      phase+=2*Math.PI*(f+105*wave(7,u))/rate;
      s=(.23*Math.sin(phase)+.13*wave(790+6*wave(3,u),u)+.48*noise)*ramp(u,1.43);
    }else if(t<6){
      s=(.21*wave(1760,t)+.19*wave(1817,t)+.12*noise)*ramp(t-5.31,.62);
    }else{
      s=(.96*noise+.052*wave(1700,t))*(.8+.2*wave(16,t))*ramp(t-6.02,1.78);
      if(t>6.52&&t<6.63)s=0;
    }
    if(t<.016||Math.abs(t-7.82)<.012)s+=noise*.92;
    samples[i]=s*.18;
  }
  return buffer;
}
function stopDial(){
  if(dialPlayer){dialPlayer.stop();dialPlayer.disconnect();dialPlayer=null;}
}
function syncMedia(){
  const canPlay=game&&!game.paused&&!game.ended&&seated&&!document.hidden;
  const video=$("#win-web video");
  if(video){video.muted=!sound;if(!canPlay)video.pause();}
  if(!canPlay||!sound||line?.state!=="dialing")return stopDial();
  if(dialPlayer||!window.AudioContext)return;
  try{
    mixer??=new AudioContext();
    if(mixer.state==="suspended")mixer.resume();
    dialBuffer??=makeDialBuffer(mixer);
    dialPlayer=mixer.createBufferSource();
    dialPlayer.buffer=dialBuffer;
    dialPlayer.connect(mixer.destination);
    dialPlayer.start(0,line.ms/1000);
  }catch{stopDial();}
}
function resetLine(){
  stopDial();
  line={state:"offline",ms:0,time:0,target:"web",step:0,reminder:0,events:[],threads:[],pending:null};
  resetChats();
  updateLine();
}
function closeLine(){
  if(!line)return;
  cancelChats();
  line.state="offline";
  line.ms=0;
  stopDial();
  $("#dm").hidden=true;
  closeWin("web");
  closeWin("chat");
  updateLine();
}
function updateLine(){
  const ready=online(),busy=line.state==="dialing";
  netTray.title=ready?"Pusula • Bağlı • 56K":busy?"Modem bağlanıyor":"Çevirmeli ağ • Bağlı değil";
  netTray.dataset.state=line.state;
  updateChatTray();
  const w=opened.get("modem");
  if(!w)return;
  const p=Math.min(100,Math.floor(100*line.ms/dialLength));
  const stage=line.ms<550?"Çevir sesi bekleniyor…":line.ms<2700?"Numara çevriliyor…":line.ms<5250?"Karşı modem yanıtlıyor…":line.ms<7000?"Bağlantı kuruluyor…":"Ağa kaydolunuyor…";
  $(".dialStage",w).textContent=ready?"Bağlantı kuruldu.":busy?stage:"Bağlanmak için hazır.";
  $(".lineLevel i",w).style.width=(ready?100:p)+"%";
  $(".lineLevel",w).setAttribute("aria-valuenow",ready?100:p);
  $(".dialLights",w).dataset.state=line.state;
  $("[data-action=dial]",w).textContent=ready?"Bağlantıyı kes":busy?"İptal":"Bağlan";
  $("[data-action=offline]",w).textContent=ready?"Kapat":busy?"Beklemeden geç":"Çevrimdışı çalış";
  $(".dialTime",w).textContent=ready?"Bağlantı süresi "+Math.floor(line.time/60000)+" dk "+Math.floor(line.time/1000)%60+" sn":busy?"%"+p:"Hat boş";
}
function finishDial(){
  if(line.state!=="dialing")return;
  line.state="online";line.ms=dialLength;
  stopDial();
  tone(620,110,"sine");tone(824,180,"sine",92);
  closeWin("modem");
  updateLine();
  openApp(line.target);
}
function openModem(target){
  line.target=target;
  const old=opened.get("modem");
  if(old){bring(old);fit(old);return;}
  const w=createWindow("modem",408);
  w.body.innerHTML=`<div class="dialBanner">${ico("web")}<div><b>Pusula</b><span>İnternet Hizmetleri</span></div>
      <div class="dialLights">${["CD","RD","SD","OH"].map(name=>`<span><i></i>${name}</span>`).join("")}</div></div>
    <div class="dialPanel">
      <fieldset><legend>Bağlantı</legend>
        <div><label>Çevrilecek numara</label><b class="inset">0 512 835</b></div>
        <div><label>Modem</label><b class="inset">Nexus 56K • COM2</b></div>
      </fieldset>
      <div class="dialStage" role="status"></div>
      <div class="lineLevel inset" role="progressbar" aria-label="Bağlantı"><i></i></div>
      <div class="dialControls"><button data-action="dial"></button><button data-action="offline"></button></div>
    </div><div class="status"><div class="dialTime"></div><span>TCP/IP</span></div>`;
  function cancel(){
    if(line.state==="dialing"){line.state="offline";line.ms=0;stopDial();updateLine();}
  }
  w.onClose=cancel;
  bind(w,{
    dial:()=>{
      if(online())return closeLine();
      if(line.state==="dialing")return cancel();
      line.state="dialing";line.ms=0;syncMedia();updateLine();
    },
    offline:()=>line.state==="dialing"?finishDial():closeWin("modem")
  });
  updateLine();place(w);
}
function tickLine(dt){
  if(line.state==="dialing"){
    const old=Math.floor(line.ms/65);
    line.ms+=dt;
    if(line.ms>=dialLength)finishDial();
    else if(old!==Math.floor(line.ms/65))updateLine();
  }else if(online()){
    const sec=Math.floor(line.time/1000);
    line.time+=dt;
    if(opened.has("modem")&&sec!==Math.floor(line.time/1000))updateLine();
    tickChats();
  }
}
