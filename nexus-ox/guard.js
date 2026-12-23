"use strict";
const arena=$("#arena"),crash=$("#crash");
const server=!!document.body.dataset.server;
const pad=n=>String(n).padStart(5,"0");
const localScores=()=>load("scores",[]);
let game,frame,lastTime;

// Yalnızca oyun verileri. Tarama sırasında gösterilen adlar da kurmacadır.
const areas={
  memory:{title:"Bellek ve başlangıç",files:["OXBOOT.SYS","NEXUS.DLL","BASLAT.INI","KERNEL.OX","MASAUSTU.EXE"]},
  apps:{title:"Programlar",files:["C:\\PROGRAM\\OYUN.EXE","C:\\NEXUS\\PAINT.EXE","C:\\TEMP\\SETUP.EXE"]},
  mail:{title:"Posta ve ekler",files:["Gelen Kutusu","Gönderilmiş Öğeler","Ekler\\Liste.doc","Ekler\\Kutlama.exe"]}
};
function beginDefense(){
  game={wave:1,life:5,score:0,chain:0,kills:0,paused:false,ended:false,elapsed:0,
    delay:52000,active:new Map(),damage:0,scan:null,found:new Map(),log:[],scope:"all",
    report:"Henüz tarama yapılmadı.",progress:0,path:"Taranacak alanı seçin.",count:0};
  arena.hidden=false;
  renderHud();
  syncDefense();
}
function expose(source,kinds){
  if(!game||game.paused||game.ended)return;
  for(const kind of kinds){
    if(game.active.has(kind))continue;
    const info=signatures[kind];
    const area=kind==="melissa"||kind==="happy"?"mail":kind==="cih"?"memory":"apps";
    game.active.set(kind,{kind,title:info.name,source,area,age:0,next:6000+Math.random()*3300,
      windows:[],file:info.file});
  }
}
function showGuard(){
  if(!game)return;
  const w=createWindow("guard",506);
  w.body.innerHTML=`
    <div class="guardHead">${ico("guard")}<div><b>Nexus Guard <i>99</i></b><p>Virüs tarayıcısı</p></div>
      <button data-action="guide" title="Kılavuz">Yardım</button></div>
    <div class="guardTabs"><button data-tab="check">Tarama</button><button data-tab="vault">Karantina</button><button data-tab="about">Virüs bilgisi</button></div>
    <div class="tabPage raised" data-page="check">
      <div class="scanTools">
        <select aria-label="Taranacak alan" id="area"><option value="all">Tam tarama</option>
        ${Object.entries(areas).map(([key,v])=>`<option value="${key}">${v.title}</option>`).join("")}</select>
        <button data-action="scan">Taramayı başlat</button>
      </div>
      <div class="scanLine"><span id="scanFile"></span><b id="percent"></b></div>
      <div class="progress99 inset" role="progressbar" aria-label="Tarama" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <p id="report" aria-live="polite"></p>
      <div id="findings" class="inset"></div>
      <div class="cleanRow"><span id="fileCount"></span><button data-action="clean">Karantinaya al</button></div>
    </div>
    <div class="tabPage raised" data-page="vault" hidden><b>Karantina geçmişi</b><div class="log inset"></div>
      <p>Buradaki kayıtlar sanal bilgisayardan ayrılmıştır.</p><button data-action="records">Skor tablosu</button></div>
    <div class="tabPage raised" data-page="about" hidden>
      <div class="catalog"><select aria-label="Virüs seç">${Object.entries(signatures).map(([key,item])=>`<option value="${key}">${item.name}</option>`).join("")}</select>
      <p></p></div><hr><p>Belirtiler ve tarama yalnızca oyun içinde canlandırılır.</p></div>
    <div class="status"><div><i></i>26.04.1999</div><span id="stats"></span></div>`;
  const catalog=$(".catalog select",w);
  catalog.onchange=()=>$(".catalog p",w).textContent=signatures[catalog.value].history;
  catalog.onchange();
  const area=$("#area",w);
  area.value=game.scope;
  area.onchange=()=>game.scope=area.value;
  w.tab=id=>{
    w.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tab===id));
    w.querySelectorAll("[data-page]").forEach(p=>p.hidden=p.dataset.page!==id);
    w.body.scrollTop=0;
    fit(w);
  };
  w.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>w.tab(b.dataset.tab));
  bind(w,{scan:()=>game.scan?stopScan():startScan(game.scope),clean:quarantine,
    guide:()=>launch("help"),records:()=>launch("trophy")});
  w.tab("check");
  renderHud();
  place(w);
}
function renderHud(){
  if(!game)return;
  $("#lives").innerHTML=ico("guard")+Array.from({length:5},(_,i)=>`<i class="${game.life>i?'':'lost'}"></i>`).join("");
  $("#lives").title="Sistem sağlığı "+game.life+"/5";
  $("#lives").setAttribute("aria-label",$("#lives").title);
  $("#score").textContent=pad(game.score);
  $("#scan").textContent=game.scan?"Taranıyor":game.found.size?"Sonuçlar":"Tara";
  const w=opened.get("guard");
  if(!w)return;
  $("#area",w).disabled=!!game.scan;
  $("[data-action=scan]",w).textContent=game.scan?"Durdur":"Taramayı başlat";
  $("#report",w).textContent=game.report;
  $("#stats",w).textContent=game.kills+" karantinada  •  "+game.score+" puan";
  $(".log",w).textContent=game.log.join("\n")||"Karantina boş.";
  const list=$("#findings",w);
  const unchecked=new Set([...list.querySelectorAll("input:not(:checked)")].map(el=>el.value));
  list.replaceChildren();
  for(const t of game.found.values()){
    const label=document.createElement("label");
    label.innerHTML=`<input type="checkbox" value="${t.kind}" checked><span><b>${t.title}</b> &nbsp; ${t.file}<small>${areas[t.area].title} · ${t.source}</small></span>`;
    $("input",label).checked=!unchecked.has(t.kind);
    list.append(label);
  }
  if(!game.found.size)list.textContent=game.scan?"Dosyalar denetleniyor…":"Listelenecek bulgu yok.";
  const refresh=()=>$("[data-action=clean]",w).disabled=!!game.scan||!$("input:checked",list);
  list.onchange=refresh;
  refresh();
  renderProgress();
}
function renderProgress(){
  const w=opened.get("guard");
  if(!w)return;
  $("#scanFile",w).textContent=game.path;
  $("#percent",w).textContent="%"+game.progress;
  $(".progress99",w).setAttribute("aria-valuenow",game.progress);
  $(".progress99 i",w).style.width=game.progress+"%";
  $("#fileCount",w).textContent=game.count+" öğe tarandı";
}
function startScan(scope){
  if(!game||game.scan||game.paused||game.ended)return;
  const full=scope==="all";
  game.scope=scope;
  game.scan={start:game.elapsed,duration:full?5700:2450,areas:full?Object.keys(areas):[scope]};
  game.report="Tarama sürüyor…";
  game.progress=game.count=0;
  game.path="Hazırlanıyor…";
  $("#area").value=scope;
  renderHud();
}
function stopScan(){
  game.scan=null;
  game.report="Tarama durduruldu.";
  renderHud();
}
function updateScan(){
  const scan=game.scan;
  const value=Math.min(100,Math.floor((game.elapsed-scan.start)*100/scan.duration));
  if(value===game.progress)return;
  game.progress=value;
  game.count=Math.floor(value*scan.areas.length*3.24);
  if(value<100){
    const area=areas[scan.areas[Math.floor(value*scan.areas.length/100)]];
    game.path=area.files[Math.floor(value/4)%area.files.length];
    renderProgress();
    return;
  }
  let n=0;
  for(const [kind,t] of game.active){
    if(!scan.areas.includes(t.area))continue;
    game.found.set(kind,t);
    n++;
  }
  game.scan=null;
  game.path=(game.scope==="all"?"Tam tarama":areas[game.scope].title)+" tamamlandı.";
  game.report=n?n+" tehdit bulundu. Karantinaya alınacakları seçin.":"Taranan alanda tehdit bulunamadı.";
  renderHud();
  tone(n?410:750,145,"sine");
}
function quarantine(){
  if(!game||game.scan||game.paused||game.ended)return;
  let total=0;
  for(const input of document.querySelectorAll("#findings input:checked")){
    const t=game.found.get(input.value);
    if(!t)continue;
    game.found.delete(t.kind);
    game.active.delete(t.kind);
    clearSymptoms(t);
    game.log.unshift(clock.textContent+"   "+t.title+"  ·  "+t.file+"  ·  "+t.source);
    game.log.length=Math.min(32,game.log.length);
    game.chain++;
    game.score+=100*Math.min(4,1+Math.floor((game.chain-1)/5));
    game.kills++;total++;
  }
  if(!total)return;
  game.report=total+" tehdit karantinaya alındı."+(game.found.size?" Listede "+game.found.size+" bulgu kaldı.":"");
  game.wave=Math.min(5,1+Math.floor(game.kills/6));
  if(!game.active.size){
    game.life=Math.min(5,game.life+1);
    game.damage=0;
    game.delay=Math.max(game.delay,32000);
  }
  updateLag();
  renderHud();
  tone(650,145,"sine");
}
function scanShortcut(){
  if(!game||game.paused||game.ended)return;
  launch("guard");
  opened.get("guard").tab("check");
  if(!game.scan&&!game.found.size)startScan("all");
}
function syncDefense(){
  syncMedia();
  cancelAnimationFrame(frame);
  if(!game||game.paused||game.ended||!seated||document.hidden)return;
  lastTime=performance.now();
  frame=requestAnimationFrame(gameLoop);
}
function updateLag(){
  let wait=0;
  for(const t of game.active.values()){
    if(t.age>3200)wait+=260+Math.floor(t.age/13000)*90;
  }
  wait=Math.min(980,wait);
  if(Number(desk.dataset.wait||0)!==wait){
    desk.dataset.wait=wait;
    desk.style.setProperty("--lag",Math.round(wait*.32)+"ms");
    desk.classList.toggle("slow",wait>0);
    if(!wait)desk.classList.remove("waiting");
  }
}
function gameLoop(now){
  const dt=Math.min(150,now-lastTime);
  lastTime=now;
  game.elapsed+=dt;
  tickLine(dt);
  game.delay-=dt;
  if(game.delay<=0){
    const candidates=Object.keys(signatures).filter(k=>!game.active.has(k));
    const kind=candidates[Math.floor(Math.random()*candidates.length)];
    if(kind)expose(signatures[kind].origin,[kind]);
    game.delay=62000+Math.random()*18000-3500*game.wave;
  }
  let oldest=null;
  for(const t of game.active.values()){
    t.age+=dt;
    if(!oldest||t.age>oldest.age)oldest=t;
    if(t.age>=t.next){
      showSymptom(t);
      t.next=t.age+13000+Math.random()*7000;
    }
    animateSymptom(t);
  }
  updateLag();
  if(game.scan)updateScan();
  if(oldest?.age>12000){
    game.damage+=dt*(1+.23*(game.active.size-1));
    if(game.damage>19000){
      game.damage=0;
      game.chain=0;
      game.life--;
      renderHud();
      if(!game.life)return blueScreen(oldest);
    }
  }
  opened.get("games")?.tick(dt);
  frame=requestAnimationFrame(gameLoop);
}
function wipeEffects(){
  $("#symptoms").replaceChildren();
  delete desk.dataset.wait;
  desk.classList.remove("waiting","slow");
  desk.style.removeProperty("--lag");
}
function blueScreen(last){
  game.ended=true;
  closeLine();
  wipeEffects();
  game.active.clear();
  dismiss();
  lockDesktop(true);
  $("#tray").inert=true;
  [330,294,220,110].forEach((n,i)=>tone(n,360,"triangle",i*130));
  const seconds=Math.floor(game.elapsed/1000);
  crash.innerHTML=`<div>
    <h1>NEXUS OX</h1>
    <p>0028:C003A142 adresinde önemli bir 0E hatası oluştu. Sistem durduruldu.</p>
    <p class="stopCode">NEXUS GUARD  •  Son algılanan tehdit<br>
    ${last.title} &nbsp; [${last.source}]</p>
    <p>Süre ${Math.floor(seconds/60)} dk ${seconds%60} sn &nbsp;·&nbsp; ${game.kills} virüs temizlendi<br>
    Seviye ${game.wave} &nbsp;·&nbsp; ${game.score} puan</p>
    <form><label for="player">Oyuncu </label><input type="text" id="player" maxlength="16" autocomplete="off" required>
    <button type="submit">Skoru kaydet</button></form>
    <div id="feedback" role="status"></div>
    <button id="reboot">[ Enter ] Yeniden başlat</button>
  </div>`;
  crash.hidden=false;
  const box=crash;
  const field=$("#player",box);
  field.value=load("player","Oyuncu");
  $("form",box).onsubmit=async e=>{
    e.preventDefault();
    const entry={name:field.value.trim(),wave:game.wave,score:game.score};
    if(!/^[\p{L}0-9 ._-]{1,16}$/u.test(entry.name)){
      $("#feedback").textContent="1–16 harf, rakam, boşluk, nokta veya çizgi kullan.";return;
    }
    save("player",entry.name);
    const sorted=localScores().concat(entry).sort((a,b)=>b.score-a.score).slice(0,10);
    save("scores",sorted);
    field.disabled=true;
    const btn=$("form button",box);
    btn.disabled=true;
    btn.textContent="Kaydedildi";
    $("#reboot").focus({preventScroll:true});
    if(server){
      try{
        const r=await fetch("index.php?scores",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(entry),keepalive:true});
        if(!r.ok)throw Error();
      }catch{$("#feedback",box).textContent="Puan yalnızca bu tarayıcıya kaydedildi.";}
    }
  };
  $("#reboot").onclick=reboot;
  $("#reboot").focus({preventScroll:true});
}
async function scores(){
  const w=createWindow("trophy",450);
  w.body.innerHTML=`<div class="panel"><h2>${ico("trophy")} En iyi 10 skor</h2>
    <table><thead><tr><th>#</th><th>Oyuncu</th><th>Seviye</th><th>Puan</th></tr></thead><tbody></tbody></table>
    <p class="msg">Skorlar yükleniyor…</p>
    <div class="actions"><button data-action="play">Kapat</button></div></div>`;
  bind(w,{play:()=>{closeWin("trophy");}});
  place(w);
  let list=localScores(),shared=false;
  if(server)try{
    const r=await fetch("index.php?scores",{cache:"no-store"});
    if(!r.ok)throw Error();
    list=await r.json();
    shared=true;
  }catch{toast("Yalnızca bu tarayıcının skorları gösteriliyor.");}
  list.forEach((s,i)=>{
    const row=$("tbody",w).insertRow();
    [i+1,s.name,s.wave+"/5",pad(s.score)].forEach(value=>row.insertCell().textContent=value);
  });
  $(".msg",w).textContent=list.length?(shared?"Bu sunucudaki skorlar":"Bu tarayıcıdaki skorlar"):"Henüz skor yok. İlk oyunu sen oyna!";
  fit(w);
}

function lockDesktop(locked){
  for(const el of [$("#hud"),$("#dm"),$("#chatTray"),$("#netTray"),$("#symptoms"),$("#windows"),$("#shortcuts"),start,$("#tasks")])el.inert=locked;
}
function dialogBox(title,html){
  dismiss();
  const overlay=document.createElement("div");
  overlay.className="cover";
  overlay.innerHTML=`<div class="gameDialog raised active" role="dialog" aria-label="${title}"><div class="titlebar">${ico("guard")}<strong>Nexus Guard</strong></div>
    <div class="panel"><h2>${title}</h2>${html}</div></div>`;
  arena.append(overlay);
  lockDesktop(true);
  return overlay;
}
function resume(){
  $(".cover").remove();
  lockDesktop(false);
  game.paused=false;
  syncDefense();
}
function resetDefense(){
  cancelAnimationFrame(frame);
  game=null;
  closeLine();
  arena.hidden=true;
  wipeEffects();
  $(".cover")?.remove();
  crash.hidden=true;
  $("#tray").inert=false;
  lockDesktop(false);
}
function reboot(){
  resetDefense();
  for(const [id,w] of opened){
    if(id==="notes")minimize(w);
    else closeWin(id);
  }
  boot();
}
function pause(){
  if(!game||game.paused||game.ended)return;
  game.paused=true;
  syncDefense();
  const box=dialogBox("Oyun duraklatıldı",`<p>Seviye ${game.wave} · ${game.score} puan</p>
    <div class="actions"><button data-action="go">${ico("play")}Devam Et</button></div>`);
  bind(box,{go:resume});
  $("button",box).focus();
}
$("#pause").onclick=pause;
$("#scan").onclick=scanShortcut;
document.addEventListener("visibilitychange",syncDefense);
document.addEventListener("keydown",e=>{
  if(!seated||moving)return;
  if(!$("#boot").hidden){e.preventDefault();$("#boot").click();return;}
  if(!game||game.ended||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==="Escape"){
    if(!menu.hidden||!launcher.hidden){dismiss();return;}
    game.paused?resume():pause();return;
  }
  if(game.paused||e.target.matches("textarea,input,select")||!launcher.hidden||!menu.hidden)return;
  if(e.key==="F8"){e.preventDefault();scanShortcut();}
});
function instructions(){
  const w=createWindow("help",458);
  w.body.innerHTML=`<div class="panel">
    <h2>Masaüstünü koru</h2>
    <ol>
      <li>Programlar geç açılıyorsa veya kapattığın pencereler geri geliyorsa bilgisayarı kontrol et.</li>
      <li><b>Nexus Guard</b> içinde tam tarama veya belli bir alanı seç. Görev çubuğundaki <b>Tara</b> ve F8 tam taramayı başlatır.</li>
      <li>Sonuçlarda dosyaları seçip <b>Karantinaya al</b>. Belirtiler sürerse diğer alanları da tara.</li>
      <li>Gecikirsen yeşil göstergeler söner. Sonuncusu söndüğünde mavi ekran gelir. Tüm tehditleri kaldırırsan bir gösterge geri gelir.</li>
    </ol>
    <p>Esc ile ara ver. Monitörün güç düğmesiyle odaya dön. Virüsler ve e-postalar oyunun bir parçasıdır.</p>
    <div class="actions"><button data-action="ok">Tamam</button></div></div>`;
  bind(w,{ok:()=>closeWin("help")});
  place(w);
}
