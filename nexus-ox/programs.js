"use strict";

let documents=load("notes",[
  {name:"Hoş geldin.txt",text:"NEXUS OX  •  Sürüm 4.1\n\nMasaüstüne hoş geldin!\n\nSimgeleri sürükleyerek yerleştir. Programları tek tıkla aç. Pencere başlığına çift tıklayarak ekranı kapla.\n\nÇevirmeli Ağ ile bağlan. Nexus Sohbet’te bir arkadaşına “video” ya da “okul” yaz. Şüpheli bağlantı ve eklere dikkat et. Başlat menüsündeki Komut İstemi’ne yardım yazmayı dene."},
  {name:"İpuçları.txt",text:"NEXUS GUARD\n\nYavaşlama veya kendi kendine açılan pencereler fark edersen Nexus Guard’ı aç. Tam tarama çalıştır ve bulguları karantinaya al.\n\nOyunlar klasöründe üç oyun var. F8 ile istediğin an taramaya geçebilirsin."}
]);
function openProgram(id) {
  const width={pc:466,files:500,notes:490,trash:475,screen:385,dos:550,paint:580}[id];
  const w=createWindow(id,width);
  if(id==="pc"){
    w.body.innerHTML=`<div class="panel system"><img src="logo.svg" alt="">
      <h2>Nexus OX</h2><p>Sürüm 4.1 · 1999</p>
      <fieldset><legend>Sanal bilgisayar</legend>
        <p>İşlemci &nbsp; Pentium II · 266 MHz<br>Bellek &nbsp; 64 MB RAM<br>Görüntü &nbsp; <span id="resolution"></span></p>
      </fieldset>
      <div class="actions"><button data-action="files">${ico("files")} Belgelerim</button><button data-action="dos">${ico("dos")} Komut İstemi</button></div></div>`;
    function resolution(){$("#resolution",w).textContent=glass.clientWidth+" × "+glass.clientHeight;}
    resolution();
    const observer=new ResizeObserver(resolution);
    observer.observe(desk);
    w.beforeClose=()=>{observer.disconnect();return true;};
    bind(w,{files:()=>launch("files"),dos:()=>launch("dos")});
  }
  if(id==="screen"){
    w.body.innerHTML=`<div class="panel">
      <label for="look">Masaüstü arka planı</label>
      <select id="look"><option value="hill">İstanbul Boğazı</option><option value="night">Boğaz • Akşam</option><option value="teal">Klasik Turkuaz</option></select>
      <label><input type="checkbox" id="lines"> Tüplü ekran çizgileri</label>
      <div class="actions"><button data-action="apply">Uygula</button><button data-action="cancel">İptal</button></div></div>`;
    $("#look",w).value=document.body.dataset.theme;
    $("#lines",w).checked=!$("#crt").hidden;
    bind(w,{apply:()=>{
      const theme=$("#look",w).value;
      save("theme99",theme);save("crt",$("#lines",w).checked);
      setTheme(theme);closeWin(id);
    },cancel:()=>closeWin(id)});
  }
  if(id==="files"||id==="trash")renderFiles(w,id);
  if(id==="notes")notepad(w);
  if(id==="dos")terminal(w);
  if(id==="paint")paint(w);
  place(w);
}

function terminal(w) {
  w.body.innerHTML=`<div class="terminal inset"><pre></pre><form>N:\\&gt; <input aria-label="Komut" spellcheck="false" autocomplete="off"></form></div>`;
  const display=$("pre",w),input=$("input",w);
  display.textContent="Nexus OX [Sürüm 4.1]\nKomutları görmek için yardım yaz.\n\n";
  w.body.onclick=()=>input.focus();
  $("form",w).onsubmit=e=>{
    e.preventDefault();
    const cmd=input.value.trim().toLocaleLowerCase("tr-TR");
    display.textContent+="N:\\> "+input.value+"\n";
    input.value="";
    switch(cmd){
      case "cls":display.textContent="";break;
      case "help":case "yardım":case "yardim":
        display.textContent+="dir    Belgeleri listele\nsaat   Saati göster\nguard  Nexus Guard'ı aç\npaint  Paint'i aç\ncls    Ekranı temizle\nexit   Çıkış\n";break;
      case "dir":display.textContent+=documents.filter(n=>!n.bin).map(n=>n.name).join("\n")+"\n";break;
      case "saat":display.textContent+=clock.textContent+"\n";break;
      case "guard":case "paint":launch(cmd);break;
      case "exit":closeWin("dos");break;
      default:display.textContent+="Bilinmeyen komut. yardım yaz.\n";
    }
    $(".terminal",w).scrollTop=display.scrollHeight;
  };
  input.focus();
}
let lastPicture;
function paint(w){
  w.body.innerHTML=`<div class="toolbar">
    <button data-action="undo">Geri Al</button><button data-action="clear">Temizle</button>
    <button data-action="png">PNG İndir</button>
    <select aria-label="Fırça kalınlığı"><option value="2">İnce</option><option selected value="6">Orta</option><option value="16">Kalın</option></select>
    </div><div class="paper inset"><canvas width="800" height="480" aria-label="Çizim alanı"></canvas></div><div id="colors"></div>`;
  const canvas=$("canvas",w),ctx=canvas.getContext("2d"),stack=[];
  let color="#101018",drawing=false;
  const clear=()=>{ctx.fillStyle="#fff";ctx.fillRect(0,0,800,480);};
  const storePicture=()=>lastPicture=ctx.getImageData(0,0,800,480);
  if(lastPicture)ctx.putImageData(lastPicture,0,0);else clear();
  const palette=["#101018","#ffffff","#89929b","#6e3623","#d9192c","#fc7b03","#f8ea0e","#14b960","#00dcd3","#1475ed","#202096","#8631c8","#ff79b7"];
  const labels=["Siyah","Beyaz","Gri","Kahverengi","Kırmızı","Turuncu","Sarı","Yeşil","Turkuaz","Mavi","Lacivert","Mor","Pembe"];
  palette.forEach((c,i)=>{
    const b=document.createElement("button");
    b.style.background=c;
    b.title=labels[i];b.setAttribute("aria-label",b.title);
    b.onclick=()=>{
      $("#colors .chosen")?.classList.remove("chosen");
      b.classList.add("chosen");color=c;
    };
    if(!i)b.classList.add("chosen");
    $("#colors",w).append(b);
  });
  function snapshot(){
    stack.push(ctx.getImageData(0,0,800,480));
    if(stack.length>12)stack.shift();
    $('[data-action="undo"]',w).disabled=false;
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*480/r.height];
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    snapshot();drawing=true;
    ctx.lineCap=ctx.lineJoin="round";
    ctx.strokeStyle=color;
    ctx.lineWidth=Number($("select",w).value);
    ctx.beginPath();
    ctx.moveTo(...point(e));canvas.onpointermove(e);
  };
  canvas.onpointermove=e=>{if(drawing&&e.isPrimary){ctx.lineTo(...point(e));ctx.stroke();}};
  canvas.onlostpointercapture=()=>{drawing=false;storePicture();};
  $('[data-action="undo"]',w).disabled=true;
  bind(w,{
    clear:()=>{snapshot();clear();storePicture();},
    undo:e=>{if(stack.length)ctx.putImageData(stack.pop(),0,0);storePicture();e.currentTarget.disabled=!stack.length;},
    png:()=>{
      const a=document.createElement("a");a.download="Nexus-Paint.png";a.href=canvas.toDataURL();a.click();
    }
  });
}
function renderFiles(w,id) {
  const bin=id==="trash";
  w.body.innerHTML=`<div class="toolbar">${bin?"Çöp Kutusu":'<button data-action="new">Yeni not</button> Belgelerim'}</div><div class="list inset"></div>`;
  const list=$(".list",w);
  bind(w,{new:()=>openNote()});
  documents.forEach(note=>{
    if(!!note.bin!==bin)return;
    const row=document.createElement("div");
    row.className="fileRow";
    row.innerHTML=`<button class="filename">${ico("notes")}<span></span></button><button class="fileAction">${bin?"Geri yükle":"Çöpe taşı"}</button>`;
    $("span",row).textContent=note.name;
    $(".filename",row).onclick=()=>openNote(note);
    $(".fileAction",row).onclick=()=>{
      note.bin=!bin;
      refreshFiles();
      toast(bin?"Belge geri yüklendi.":"Belge çöp kutusuna taşındı.");
    };
    list.append(row);
  });
  if(!list.children.length)list.textContent=bin?"Çöp kutusu boş.":"Henüz belge yok.";
}
function refreshFiles(){
  save("notes",documents);
  for (const id of ["trash","files"]) if(opened.has(id))renderFiles(opened.get(id),id);
}
function openNote(note) {
  launch("notes");
  const w=opened.get("notes");
  if(w.note===note && note)return;
  if(w.beforeClose())w.read(note);
}
function notepad(w){
  w.body.innerHTML=`<div class="toolbar"><button data-action="new">Yeni</button><button data-action="save">Kaydet</button><input aria-label="Belge adı" maxlength="48"></div>
    <textarea class="inset" aria-label="Not metni" placeholder="Buraya yaz…" spellcheck="false"></textarea>`;
  const field=$("textarea",w),name=$("input",w);
  w.read=note=>{
    w.note=note;
    name.value=note?note.name:"Yeni Not.txt";
    field.value=note?note.text:"";
    field.focus();
  };
  w.beforeClose=()=>field.value===(w.note?.text||"")&&name.value===(w.note?.name||"Yeni Not.txt") || confirm("Kaydedilmemiş değişiklikler silinsin mi?");
  function write(){
    if(!name.value.trim())return toast("Önce notuna bir ad ver.");
    if(!w.note){w.note={};documents.push(w.note);}
    Object.assign(w.note,{name:name.value,text:field.value,bin:false});
    refreshFiles();
    toast("Not Belgelerim’e kaydedildi.");
  }
  bind(w,{new:()=>openNote(),save:write});
  w.onkeydown=e=>{if(e.ctrlKey && e.key.toLowerCase()==="s"){e.preventDefault();write();}};
  w.read();
}
