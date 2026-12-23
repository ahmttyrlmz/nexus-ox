"use strict";
const $ = (s, el=document) => el.querySelector(s);
const glass=$("#glass");
const desk = $("#desk");
const menu = $("#menu");
const start = $("#start");
const launcher = $("#launcher");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.max(a, Math.min(v,b));
const programs = {
  modem:"Çevirmeli Ağ", chat:"Nexus Sohbet",
  games:"Oyunlar", pc:"Bilgisayarım", mail:"Gelen Kutusu", web:"Nexus Navigator", files:"Belgelerim", guard:"Nexus Guard", notes:"Not Defteri",
  paint:"Paint", trash:"Çöp Kutusu", dos:"Komut İstemi", help:"Savunma Kılavuzu",
  trophy:"Skor Tablosu", screen:"Görüntü Ayarları"
};
const opened = new Map();
let topLayer = 3, currentWindow, toastTimer;

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem("nexusOX."+key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, val) {
  try {localStorage.setItem("nexusOX."+key, JSON.stringify(val));return true;}
  catch {toast("Bu tarayıcı kayda izin vermiyor.");return false;}
}
function toast(message) {
  const box=$("#toast");
  clearTimeout(toastTimer);
  box.hidden=false;
  box.textContent=message;
  toastTimer=setTimeout(()=>box.hidden=true,2500);
}
function bind(el, actions) {
  for(const [name,callback] of Object.entries(actions)) {
    const b=$('[data-action="'+name+'"]',el);
    if (b) b.onclick=callback;
  }
}
function dismiss() {
  menu.hidden=launcher.hidden=true;
  start.setAttribute("aria-expanded","false");
}
function popup(anchor, items) {
  const wasOpen=!menu.hidden && menu.anchor===anchor;
  dismiss();
  if (wasOpen) return;
  menu.anchor=anchor;
  menu.replaceChildren();
  for (const item of items) {
    if (!item) {menu.append(document.createElement("hr"));continue;}
    const [title,fn] = item;
    const b=document.createElement("button");
    b.textContent=title;
    b.onclick=()=>{dismiss();fn();};
    menu.append(b);
  }
  const rect=anchor.getBoundingClientRect();
  menu.hidden=false;
  const area=glass.getBoundingClientRect();
  menu.style.left=clamp(rect.left-area.left,0,area.width-menu.offsetWidth)+"px";
  menu.style.top=clamp((rect.bottom+menu.offsetHeight>area.bottom?rect.top-menu.offsetHeight:rect.bottom)-area.top,0,area.height-menu.offsetHeight)+"px";
}
function bring(win) {
  if (currentWindow && currentWindow!==win) {
    currentWindow.classList.remove("active");
    currentWindow.task.classList.remove("selected");
  }
  currentWindow=win;
  if(win)win.onActive?.();
  if(!win) return;
  win.hidden=false;
  if(topLayer>780){
    [...opened.values(),...document.querySelectorAll(".phantom")].sort((a,b)=>a.style.zIndex-b.style.zIndex)
      .forEach((el,i)=>el.style.zIndex=i+3);
    topLayer=opened.size+10;
  }
  win.style.zIndex=++topLayer;
  win.classList.add("active");
  win.task.classList.add("selected");
}
function uncover(win) {
  if (win===currentWindow) bring([...opened.values()].filter(w=>!w.hidden).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]);
}
function minimize(win) {
  win.hidden=true;
  uncover(win);
}
function closeWin(id) {
  const win=opened.get(id);
  if(!win) return;
  if(win.beforeClose && !win.beforeClose()) return;
  win.onClose?.();
  win.task.remove();
  win.remove();
  opened.delete(id);
  uncover(win);
  dismiss();
}
function moveToDesk(el,x,y) {
  el.style.left=clamp(x,0,desk.clientWidth-el.offsetWidth)+"px";
  el.style.top=clamp(y,0,desk.clientHeight-el.offsetHeight)+"px";
}
function place(win) {
  const n=win.id==="win-guard"||win.id==="win-games"?0:[...opened.values()].indexOf(win);
  const space=desk.clientWidth-win.offsetWidth;
  const left=win.id==="win-web" && space>=105?Math.max(space/2,Math.min(space-8,118)):space/2;
  moveToDesk(win, left + (n%3)*26,
    (desk.clientHeight-win.offsetHeight)/2 + (n%3)*25);
}
function draggable(handle, el) {
  let drag;
  handle.addEventListener("pointerdown", e=>{
    if(e.button!==0 || !e.isPrimary || el.classList.contains("max") || e.target.closest(".controls")) return;
    handle.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:el.offsetLeft,top:el.offsetTop};
    el.moved=false;
  });
  handle.addEventListener("pointermove",e=>{
    if(!drag || e.pointerId!==drag.id) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!el.moved && Math.hypot(dx,dy)<5) return;
    el.moved=true;
    el.placed=true;
    moveToDesk(el,drag.left+dx,drag.top+dy);
  });
  handle.addEventListener("lostpointercapture",()=>drag=null);
}
function createWindow(id,width) {
  const old=opened.get(id);
  if(old){bring(old);fit(old);return old;}
  const win=document.createElement("section");
  win.className="window raised "+id+"Win";
  win.style.width=width+"px";
  win.id="win-"+id;
  win.setAttribute("aria-label",programs[id]);
  win.innerHTML=`<div class="titlebar">${ico(id)}<strong>${programs[id]}</strong>
    <div class="controls">
      <button data-action="min" aria-label="Simge durumuna küçült"><i></i></button>
      <button data-action="max" aria-label="Ekranı kapla"><i></i></button>
      <button data-action="close" aria-label="Kapat"><i></i></button>
    </div></div><div class="body"></div>`;
  win.body=$(".body",win);
  const task=document.createElement("button");
  task.title=programs[id];
  task.innerHTML=ico(id)+"<span>"+programs[id]+"</span>";
  task.onclick=()=>{

    if(currentWindow===win) minimize(win);
    else {bring(win);fit(win);}
  };
  $("#tasks").append(task);
  win.task=task;
  $("#windows").append(win);
  opened.set(id,win);
  bring(win);
  win.addEventListener("pointerdown",()=>bring(win));
  win.addEventListener("focusin",()=>{if(currentWindow!==win) bring(win);});
  const bar=$(".titlebar",win);
  function maximize(){
    const full=win.classList.toggle("max");
    $('[data-action="max"]',win).setAttribute("aria-label",full?"Önceki boyut":"Ekranı kapla");
    fit(win);
  }
  bind(win,{min:()=>minimize(win),max:maximize,close:()=>closeWin(id)});
  bar.ondblclick=e=>{if(!e.target.closest("button"))maximize();};
  draggable(bar,win);
  return win;
}
function fit(w) {
  if (w.hidden || w.classList.contains("max"))return;
  if(w.placed)moveToDesk(w,w.offsetLeft,w.offsetTop);
  else place(w);
}
// Gecikme yalnızca sanal masaüstündeki normal program açılışlarını etkiler.
function launch(id) {
  dismiss();
  const delay=Number(desk.dataset.wait);
  if(delay && !["guard","help","trophy","screen"].includes(id)){
    const session=game;
    desk.classList.add("waiting");
    setTimeout(()=>{
      if(game!==session)return;
      desk.classList.remove("waiting");
      if(seated&&!game.ended&&!game.paused)openApp(id);
    },delay);
  }else openApp(id);
}
function openApp(id) {

  const win=opened.get(id);
  if(win){bring(win);fit(win);return;}
  if(id==="modem")openModem("web");
  else if((id==="web"||id==="chat")&&!online())openModem(id);
  else if(id==="chat")openChat();
  else if(id==="games") openGames();
  else if(id==="web") openNavigator();
  else if(id==="guard") showGuard();
  else if(id==="mail")openMail();
  else if(id==="trophy") scores();
  else if(id==="help") instructions();
  else openProgram(id);
}
function arrange() {
  const step=clamp((desk.clientHeight-14)/8,$(".shortcut").offsetHeight,98);
  const count=Math.max(1,Math.floor((desk.clientHeight-10)/step));
  Array.from($("#shortcuts").children).forEach((el,i)=>{
    if(i===8&&desk.clientWidth>=600){moveToDesk(el,desk.clientWidth-el.offsetWidth-7,8);return;}
    moveToDesk(el,Math.floor(i/count)*106+(desk.clientWidth<760?2:10),8+(i%count)*step);
  });
}
for(const id of ["pc","web","chat","games","guard","notes","paint","trash","files"]) {
  const b=document.createElement("button");
  b.className="shortcut";
  b.innerHTML=ico(id)+"<span>"+(id==="web"?"İnternet":programs[id])+"</span>";
  b.onclick=e=>{if(!b.moved || e.detail===0)launch(id);};
  draggable(b,b);
  $("#shortcuts").append(b);
}
arrange();
window.addEventListener("resize",()=>{
  dismiss();arrange();opened.forEach(fit);
});

for(const id of ["web","chat","modem","games","mail","guard","files","notes","paint","dos",null,"screen","help","trophy",null,"power"]) {
  if(!id){$("#launchList").append(document.createElement("hr"));continue;}
  const b=document.createElement("button");
  b.innerHTML=ico(id)+(programs[id]||"Yeniden Başlat");
  b.onclick=()=>{
    dismiss();
    if(id!=="power")launch(id);
    else{
      if([...opened.values()].some(w=>w.beforeClose && !w.beforeClose()))return;
      resetDefense();
      for (const w of opened.values()) w.beforeClose=null;
      [...opened.keys()].forEach(closeWin);
      boot();
    }
  };
  $("#launchList").append(b);
}
start.onclick=()=>{
  const open=launcher.hidden;
  dismiss();
  launcher.hidden=!open;
  start.setAttribute("aria-expanded",String(open));
};
document.addEventListener("pointerdown",e=>{
  if(!e.target.closest("#menu,#start,#launcher,.menubar button"))dismiss();
  if(e.target===desk)bring(null);
});
desk.oncontextmenu=e=>{
  if(e.target!==desk)return;
  e.preventDefault();
  const at={getBoundingClientRect:()=>({top:e.clientY,bottom:e.clientY,left:e.clientX})};
  popup(at,[["Simgeleri düzenle",arrange],["Görüntü ayarları",()=>launch("screen")],null,["Nexus Guard",()=>launch("guard")]]);
};
const speaker=$("#sound"),fsButton=$("#fullscreen");
let sound=load("sound",true), mixer;
function tone(hz,ms=80,type="square",delay=0){
  if(!sound || !window.AudioContext || navigator.userActivation?.hasBeenActive===false)return;
  mixer??=new AudioContext();
  if(mixer.state==="suspended")mixer.resume();
  const osc=mixer.createOscillator(),gain=mixer.createGain();
  const t=mixer.currentTime+delay/1000;
  const gainLevel=type==="square"?.031:.05;
  osc.type=type;
  osc.frequency.value=hz;
  gain.gain.setValueAtTime(gainLevel,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+ms/1000);
  osc.connect(gain).connect(mixer.destination);
  osc.start(t);osc.stop(t+ms/1000);
}
function updateSound(){
  speaker.innerHTML=ico(sound?"sound":"mute");
  speaker.title=sound?"Sesi kapat":"Sesi aç";
  speaker.setAttribute("aria-label",speaker.title);
}
speaker.onclick=()=>{sound=!sound;save("sound",sound);updateSound();syncMedia();tone(520,200);};
updateSound();
fsButton.innerHTML=ico("screen");
fsButton.hidden=!document.fullscreenEnabled;
fsButton.onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{toast("Tarayıcı tam ekrana geçemedi.");}
};
document.onfullscreenchange=()=>{
  fsButton.title=document.fullscreenElement?"Tam ekrandan çık":"Tam ekran";
  fsButton.setAttribute("aria-label",fsButton.title);
};
const clock=$("#clock");
function time() {
  const now=new Date();
  clock.textContent=now.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"});
  clock.title="26 Nisan 1999 Pazartesi";
}
time();setInterval(time,5000);
clock.onclick=()=>toast(clock.title);

function setTheme(id) {
  document.body.dataset.theme=id;
  $("#crt").hidden=!load("crt",true);
}
setTheme(load("theme99","teal"));
function boot() {
  resetLine();
  const screen=$("#boot");
  arrange();
  launch("web");
  screen.hidden=false;
  const finish=()=>{
    screen.hidden=true;
    clearTimeout(timer);
    beginDefense();
  };
  const timer=setTimeout(finish,reduceMotion.matches?100:2200);
  screen.onclick=finish;
  tone(980,148,"square",180);
  [330,494,660,784].forEach((n,i)=>tone(n,600,"sine",1300+i*116));
}
