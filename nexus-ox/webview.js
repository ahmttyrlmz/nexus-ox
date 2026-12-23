"use strict";
// Bu köprü yalnızca Nexus OX Windows kabuğunda ve oyun sayfasında bulunur.
// İnternet sayfası, oyundan ayrı ve köprüsü kapalı bir WebView2 içinde çalışır.
const nativeBrowser=new URLSearchParams(location.search).has("desktop")&&location.hostname==="127.0.0.1"&&window.chrome?.webview;
let pageSequence=0;
function webSearch(text){
  return {external:"https://www.google.com/search?q="+encodeURIComponent(text.trim())};
}
function showRealPage(w,page,href,status,onAddress){
  page.replaceChildren();
  w.classList.add("external");
  const site=new URL(href);
  status.textContent=site.hostname+" yükleniyor…";
  if(!nativeBrowser){
    const note=document.createElement("div");
    note.className="embedNotice";
    note.textContent="Site görünmüyorsa yerleştirmeyi engelliyor olabilir. Windows sürümünde yerleşik tarayıcıyı kullanabilirsin.";
    const frame=document.createElement("iframe");
    frame.title="Nexus Navigator • "+site.hostname;
    frame.referrerPolicy="no-referrer";
    frame.setAttribute("sandbox","allow-scripts allow-forms allow-presentation");
    frame.onload=()=>status.textContent="Web • "+site.hostname;
    frame.src=site.href;
    page.append(note,frame);
    return ()=>{frame.onload=null;frame.remove();w.classList.remove("external");};
  }

  const pane=document.createElement("div");
  pane.className="guestPane";pane.textContent=site.hostname;
  page.append(pane);
  const token=++pageSequence;
  const post=data=>nativeBrowser.postMessage({token,...data});
  function receiveStatus(event){
    const reply=event.data;
    if(reply.token!==token)return;
    if(reply.type==="activate"){if(w!==currentWindow)bring(w);return;}
    if(reply.type==="address"){
      onAddress(reply.url);
      status.textContent="Web • "+new URL(reply.url).hostname;
    }else if(reply.type==="error"){
      status.textContent="Adres açılamadı. Bağlantıyı kontrol et.";
    }
  }
  nativeBrowser.addEventListener("message",receiveStatus);
  post({type:"open",url:site.href});
  let raf,previous;
  function position(){
    const r=pane.getBoundingClientRect();
    const visible=!!(seated&&game&&!game.paused&&!game.ended&&!document.hidden&&!w.hidden&&r.width&&r.height);
    let data={type:"layout",visible};
    if(visible){
      const cover=[];
      for(const el of document.querySelectorAll(".window:not([hidden]),.phantom,.marburg .errorIcon,#menu,#launcher,#toast,#dm,#osd")){
        if(el===w||el.hidden||el.classList.contains("window")&&Number(el.style.zIndex)<Number(w.style.zIndex))continue;
        const b=el.getBoundingClientRect();
        if(b.right<=r.left||b.bottom<=r.top||b.left>=r.right||b.top>=r.bottom)continue;
        cover.push([b.x,b.y,b.width,b.height].map(Math.round));
      }
      data={...data,x:r.x,y:r.y,width:r.width,height:r.height,viewport:innerWidth,cover};
    }
    const key=JSON.stringify(data);
    if(previous!==key){post(data);previous=key;}
    raf=requestAnimationFrame(position);
  }
  position();
  return ()=>{
    cancelAnimationFrame(raf);
    nativeBrowser.removeEventListener("message",receiveStatus);
    post({type:"close"});
    w.classList.remove("external");
  };
}
