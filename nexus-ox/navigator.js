"use strict";
// Oyun içi bağlantılar yalnızca dizin numarası taşır. Dış siteler Navigator içinde açılır.
const sites=[
  {host:"pusula.ox",name:"Pusula"},
  {host:"oyun.ox",name:"Oyun Deposu",info:"Dergi CD’leri ve demolar",risks:["marburg"]},
  {host:"radyo98.ox",name:"Radyo 98",info:"Canlı yayın ve müzik"},
  {host:"duvar.ox",name:"Duvar Kâğıtları",info:"İstanbul fotoğrafları"},
  {host:"bedava.ox",name:"Bedava İndir",info:"Ücretsiz masaüstü araçları",risks:["cih","happy"]},
  {host:"klip.ox",name:"KlipNet",info:"Video ve müzik klipleri"},
  {host:"sinif.ox",name:"Sınıf Defteri",info:"Arkadaşlar ve paylaşımlar"}
];
function visitLocal(id){
  if(!online()||!Number.isInteger(id)||!sites[id])return;
  openApp("web");
  opened.get("web").go(id);
}
function resolveAddress(value){
  const raw=value.trim();
  const key=raw.toLocaleLowerCase("tr").replaceAll("ı","i");
  const alias={klipnet:5,youtube:5,facebook:6,sinif:6,"sinif defteri":6,"klipnet.ox":5};
  if(Object.hasOwn(alias,key))return alias[key];
  if(!raw)return 0;
  if(/\s/.test(raw)&&!/^https?:\/\//i.test(raw))return webSearch(raw);
  if(!/^[a-z]+:\/\//i.test(raw)&&!raw.includes(".")&&!raw.includes(":")){
    const local=sites.findIndex(s=>s.host===key+".ox");
    return local<0?webSearch(raw):local;
  }
  try{
    const url=new URL(/^https?:\/\//i.test(raw)?raw:"https://"+raw);
    if(!/^https?:$/.test(url.protocol)||url.username||url.password||/^[a-z]+:(?!\/\/)/i.test(raw))return -1;
    const host=url.hostname.replace(/^www\./,"");
    if(host.endsWith(".ox"))return sites.findIndex(s=>s.host===host);
    if(!host.includes(".")&&host!=="localhost"&&!host.startsWith("["))return -1;
    return {external:url.href};
  }catch{return -1;}
}
function directory(page,navigate){
  page.innerHTML=`<div class="mast"><h1>Pusula</h1><b>Türkiye İnternet Rehberi</b></div>
    <div class="dateline"><span>26 Nisan 1999, Pazartesi</span>
      <button data-chat>Sohbet</button><button data-mail>Posta kutum (3)</button></div>
    <form class="search99"><label for="term">Rehberde ara</label><input id="term" placeholder="Site veya konu" maxlength="80" autocomplete="off"><button>Ara</button><button class="searchNet" type="button">Web’de ara</button></form>
    <div class="directory">${[5,6,1,2,3,4].map(i=>`<button data-site="${i}"><u>${sites[i].name}</u><small>${sites[i].info}</small></button>`).join("")}</div>
    <p class="nothing" hidden>Kayıt bulunamadı.</p>`;
  $("[data-chat]",page).onclick=()=>launch("chat");
  $("[data-mail]",page).onclick=()=>launch("mail");
  const links=[...page.querySelectorAll("[data-site]")];
  for(const link of links)link.onclick=()=>navigate(Number(link.dataset.site));
  const clean=s=>s.trim().toLocaleLowerCase("tr").replaceAll("ı","i");
  function filter(){
    const term=clean($("#term",page).value);

    links.forEach(b=>{
      const site=sites[Number(b.dataset.site)];
      const keywords=site.host==="klip.ox"?" youtube film video":site.host==="sinif.ox"?" facebook sosyal profil":"";
      b.hidden=!clean(b.textContent+" "+site.host+keywords).includes(term);
    });
    $(".nothing",page).hidden=links.some(b=>!b.hidden);
  }
  filter();
  $("#term",page).oninput=filter;
  $(".searchNet",page).onclick=()=>navigate(webSearch($("#term",page).value));
  $(".search99",page).onsubmit=e=>{
    e.preventDefault();filter();
    const found=links.filter(b=>!b.hidden);
    if(found.length===1)found[0].click();
    else if(found.length)found[0].focus();
  };
}
function openNavigator(){
  const w=createWindow("web",566);
  w.body.innerHTML=`<div class="navTools">
    <button data-action="back" title="Geri"><b>⬅</b> Geri</button>
    <button data-action="forward" title="İleri"><b>➡</b> İleri</button>
    <button data-action="reload" title="Yenile"><b>⟳</b> Yenile</button>
    <button data-action="home" title="Ana Sayfa"><b>⌂</b> Ana Sayfa</button>
    <button data-action="favorites" title="Sık Kullanılanlar"><b>★</b> Favoriler</button>
    <button data-action="mail" title="Posta">${ico("mail")} Posta</button>
    <img src="logo.svg" alt="">
  </div>
  <form class="address"><label for="url" title="Site adresi veya arama metni">Adres</label><input id="url" title="Bir .ox sitesi, web adresi veya arama metni yaz" type="text" autocomplete="off" spellcheck="false" maxlength="2048">
    <button type="submit">Git</button></form>
  <div class="viewport inset"><div class="site"></div></div>
  <div class="status"><div><i></i><small id="connection">Bağlandı</small></div><span>${ico("web")} 56K</span></div>`;
  const page=$(".site",w),url=$("#url",w),status=$("#connection",w);
  const back=$('[data-action="back"]',w),forward=$('[data-action="forward"]',w);
  let index=-1,history=[],stopPage=()=>{};
  let navigation;
  function navigate(id,add=true){
    clearTimeout(navigation);
    const delay=Number(desk.dataset.wait);
    if(!delay || index<0)return loadSite(id,add);
    status.textContent="Sayfa yükleniyor…";
    navigation=setTimeout(()=>loadSite(id,add),delay);
  }
  function loadSite(id,add){
    stopPage();
    stopPage=()=>{};
    const site=sites[id];
    if(add){
      history.splice(index+1);
      history.push(id);index++;
    }
    back.disabled=index<=0;
    forward.disabled=index>=history.length-1;
    url.value=site?"http://www."+site.host+"/":"";
    status.textContent=site?"Tamamlandı":"Adres bulunamadı";
    page.className="site site"+(id?.external?"External":id);
    page.scrollTop=0;
    if(id?.external){
      url.value=id.external;
      if(!w.classList.contains("max")&&add){
        $('[data-action="max"]',w).click();
        w.autoFull=true;
      }
      stopPage=showRealPage(w,page,id.external,status,change=>{
        if(change!==url.value&&document.activeElement!==url)url.value=change;
        if(change!==history[index]?.external){
          history.splice(index+1);
          history.push({external:change});
          index++;
          back.disabled=false;
          forward.disabled=true;
        }
      });
      return;
    }
    if(w.autoFull){
      if(w.classList.contains("max"))$('[data-action="max"]',w).click();
      w.autoFull=false;
    }
    if(id===0)return directory(page,navigate);
    if(id===5){stopPage=klipNet(page);return;}
    if(id===6){socialPage(page,navigate);return;}
    page.innerHTML=`<div class="subsite"><h2></h2><div class="inside"></div><button data-home>« Pusula’ya dön</button></div>`;
    $("h2",page).textContent=site?.name||"404 • Sayfa bulunamadı";
    const inside=$(".inside",page);
    $("[data-home]",page).onclick=()=>navigate(0);
    if(!site)inside.textContent="Bu adres Pusula rehberinde yok.";
    if(site?.risks)expose(site.host,site.risks);
    if(id===1) {
      inside.innerHTML=`<p><b>CD Arşivi</b> &nbsp; Nisan 1999 / Sayı 24</p>
        <p>Hafıza testi &nbsp; <span>0 / 6 çift</span></p><div class="memory"></div>`;
      const board=$(".memory",inside);
      const deck=["A","B","C","D","E","F","A","B","C","D","E","F"];
      let last=null,pairs=0,busy=false;
      while(deck.length){
        const symbol=deck.splice(Math.floor(Math.random()*deck.length),1)[0];
        const card=document.createElement("button");
        card.textContent="?";
        card.setAttribute("aria-label","Kart "+(1+board.children.length));
        card.onclick=()=>{
          if(busy||last===card)return;
          card.textContent=symbol;
          if(!last){last=card;return;}
          if(last.textContent===symbol){
            card.disabled=last.disabled=true;
            last=null;
            $("span",inside).textContent=++pairs===6?"Tebrikler!":pairs+" / 6 çift";
            tone(560,90);
          }else{
            busy=true;
            setTimeout(()=>{last.textContent=card.textContent="?";last=null;busy=false;},620);
          }
        };
        board.append(card);
      }
    }
    if(id===2){
      inside.innerHTML='<div class="fm">98.0 FM</div><p>Gece Ekspresi • İstanbul</p><button>▶ Dinle</button>';
      const b=$("button",inside);
      let radio=null,tick=0;
      stopPage=()=>{clearInterval(radio);radio=null;b.textContent="▶ Dinle";};
      b.onclick=()=>{
        if(radio!==null){stopPage();return;}
        if(!sound)speaker.click();
        b.textContent="■ Durdur";
        const notes=[262,330,392,494,440,392,330,294,220,262,330,392,330,294,262,196];
        radio=setInterval(()=>{
          if(!game||game.paused||game.ended||document.hidden||!seated)return;
          tone(notes[tick++%notes.length],330,"triangle");
          if(tick%4===1)tone(notes[(tick-1)%notes.length]/2,600,"sine");
        },205);
      };
    }
    if(id===3){
      inside.innerHTML='<p>Masaüstün için bir manzara seç.</p><div class="papers"><button>İstanbul Boğazı</button><button>Boğaz • Akşam</button></div>';
      inside.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{
        const theme=i?"night":"hill";setTheme(theme);save("theme99",theme);toast("Duvar kâğıdı değişti.");
      });
    }
    if(id===4){
      inside.innerHTML='<p>Program Arşivi / Masaüstü</p><h3>Altın İmleç 99</h3><p>Türkçe &nbsp; | &nbsp; 12 KB &nbsp; | &nbsp; Ücretsiz</p><button></button>';
      const b=$("button",inside);
      const label=()=>b.textContent=glass.classList.contains("gold")?"Normal imlece dön":"Altın imleci kullan";
      b.onclick=()=>{glass.classList.toggle("gold");label();};
      label();
    }
  }
  bind(w,{
    back:()=>{clearTimeout(navigation);loadSite(history[--index],false);},
    forward:()=>{clearTimeout(navigation);loadSite(history[++index],false);},
    home:()=>navigate(0),
    reload:()=>navigate(history[index],false),
    mail:()=>launch("mail"),
    favorites:e=>popup(e.currentTarget,sites.map((s,i)=>[s.name,()=>navigate(i)]))
  });
  $(".address",w).onsubmit=e=>{
    e.preventDefault();
    navigate(resolveAddress(url.value));
    url.blur();
  };
  url.onfocus=()=>url.select();
  w.go=navigate;
  w.onClose=()=>{clearTimeout(navigation);stopPage();};
  navigate(0);
  place(w);
}
