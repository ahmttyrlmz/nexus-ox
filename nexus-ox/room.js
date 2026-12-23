"use strict";
const room=$("#room"), monitor=$("#monitor"), sit=$("#sit");
let seated=false, moving=false, started=false, dragStart=null;
const travelMs=reduceMotion.matches?0:960;

// Fotoğraflardaki monitör camı yatayda 342 × 246, dikeyde 214 × 154 piksel.
function layoutRoom() {
  const w=innerWidth,h=innerHeight;
  const wide=w/h>1.04;
  const portrait=w/h<=.84;
  const cover=portrait?Math.max(w/941,h/1672):Math.max(w/1672,h/941);
  const farX=w/2-(portrait?470:836)*cover;
  const farY=portrait?(h-1672*cover)*.58:(h-941*cover)*(w/h>2?.55:.5);
  room.classList.toggle("portrait",portrait);
  // Yakın planda monitör camı 858 × 648. Dik ekranda kumandaları aynı oranda tut.
  const sw=Math.round(wide?858*Math.min(w/980,h/904):w*.876);
  const scale=sw/342;
  const sh=Math.round(wide?sw*648/858:Math.min(h*.80,h-sw*.36));
  const x=Math.round((w-sw)/2);
  const y=Math.round((h-sh)/2-sw*.046);
  const near=portrait?[w/2-458*sw/214,h/2-747*sw/214,sw/214]:
    [x-634*scale,y+(sh-246*scale)/2-263*scale,scale];
  const pose=seated?near:[farX,farY,cover];
  room.style.transform="translate("+pose[0]+"px,"+pose[1]+"px) scale("+pose[2]+")";
  Object.assign(monitor.style,{left:x+"px",top:y+"px",width:sw+"px",height:sh+"px"});
  if(started){arrange();opened.forEach(fit);document.querySelectorAll(".phantom").forEach(el=>moveToDesk(el,el.offsetLeft,el.offsetTop));}
}
function enterRoom(){
  if(seated||moving)return;
  seated=moving=true;
  sit.inert=true;
  document.body.classList.add("seated","travelling");
  layoutRoom();
  setTimeout(()=>{
    moving=false;
    document.body.classList.remove("travelling");
    monitor.inert=false;
    document.body.classList.add("online");
    if(!started){started=true;boot();}
    else syncDefense();
  },travelMs);
}
function leaveRoom(){
  if(!seated||moving||!$("#boot").hidden)return;
  moving=true;
  seated=false;
  dismiss();
  syncDefense();
  monitor.inert=true;
  document.body.classList.remove("online");
  setTimeout(()=>{
    document.body.classList.remove("seated");
    document.body.classList.add("travelling");
    layoutRoom();
    setTimeout(()=>{moving=false;sit.inert=false;document.body.classList.remove("travelling");},travelMs);
  },reduceMotion.matches?0:190);
}
layoutRoom();
window.addEventListener("resize",layoutRoom);
window.addEventListener("wheel",e=>{
  if(!seated && Math.abs(e.deltaY)>2)enterRoom();
},{passive:true});
sit.onpointerdown=e=>dragStart=e.clientY;
sit.onpointermove=e=>{
  if(dragStart!==null&&Math.abs(e.clientY-dragStart)>20){dragStart=null;enterRoom();}
};
sit.onpointerup=sit.onpointercancel=()=>dragStart=null;
sit.onclick=enterRoom;
$("#leave").onclick=leaveRoom;
document.addEventListener("keydown",e=>{
  if(!seated && ["Enter"," ","ArrowDown"].includes(e.key)){e.preventDefault();enterRoom();}
});

const levels={light:clamp(Number(load("brightness",10)),6,13),contrast:clamp(Number(load("contrast",10)),7,14)};
let osdTimer;
function setTube(){
  glass.style.filter="brightness("+levels.light/10+") contrast("+levels.contrast/10+")";
}
setTube();
for(const b of document.querySelectorAll("[data-adjust]")){
  b.onclick=()=>{
    const k=b.dataset.adjust;
    const brightness=k==="light";
    levels[k]=clamp(levels[k]+Number(b.dataset.by),brightness?6:7,brightness?13:14);
    setTube();
    save(brightness?"brightness":"contrast",levels[k]);
    const osd=$("#osd");
    osd.textContent=(brightness?"PARLAKLIK":"KONTRAST")+"  "+(levels[k]*10)+"%";
    osd.hidden=false;
    clearTimeout(osdTimer);
    osdTimer=setTimeout(()=>osd.hidden=true,1350);
  };
}
if(!reduceMotion.matches){
  glass.addEventListener("pointermove",event=>{
    if(event.pointerType!=="mouse")return;
    const bounds=glass.getBoundingClientRect();
    glass.style.setProperty("--glow-x",Math.round(9*(event.clientX-bounds.x)/bounds.width)+"%");
  },{passive:true});
}
