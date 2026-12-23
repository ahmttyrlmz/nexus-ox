"use strict";
// Bu kayıtlar yalnızca oyun içindeki pencere ve çizimlerin metinlerini belirler.
// Eklere karşılık gelen dosyalar yoktur. Posta kutusu herhangi bir ağa bağlanmaz.
const signatures={
  happy:{name:"Happy99",file:"Happy99.exe",origin:"Gelen Kutusu",
    history:"1999’un başında e-posta eklerinde görüldü. Ekranda bir yılbaşı kutlaması ve renkli havai fişekler beliriyordu."},
  melissa:{name:"Melissa",file:"Liste.doc",origin:"Liste.doc",
    history:"Mart 1999’da bir Word belgesiyle yayıldı. Yoğun ileti trafiği bazı posta sunucularını çalışamaz hâle getirdi."},
  marburg:{name:"Marburg",file:"DergiCD.exe",origin:"Dergi CD’si",
    history:"1998’de bazı oyun ve dergi CD’lerinde görüldü. Belirtilerinden biri ekrana yayılan kırmızı hata simgeleriydi."},
  cih:{name:"CIH",file:"Kurulum.sys",origin:"Kurulum disketi",
    history:"Çernobil adıyla da biliniyor. 26 Nisan 1999’da birçok bilgisayarda disklerdeki veriler zarar gördü."}
};
const mailbox=[
  {from:"Selin A.",subject:"İstediğin liste",date:"19.04.99",body:"Selam,\nDün konuştuğumuz listeyi ekte bulabilirsin.",file:"Liste.doc",kind:"melissa"},
  {from:"Kaan",subject:"Yılbaşından kalma",date:"17.04.99",body:"Şu havai fişeklere bir baksana. Benim bilgisayarda da çıktı.",file:"Happy99.exe",kind:"happy"},
  {from:"Pusula",subject:"İnternet aboneliğiniz",date:"01.01.99",body:"Sayın abonemiz,\nPusula’ya hoş geldiniz. Modeminiz bağlandığında telefon hattınız meşgul olacaktır. Rehbere pusula.ox adresinden ulaşabilirsiniz."}
];
function openMail(){
  const w=createWindow("mail",526);
  w.body.innerHTML=`<div class="folderbar">${ico("mail")} Gelen Kutusu</div>
    <div class="mailRows inset"><div><b>Kimden</b><b>Konu</b><b>Tarih</b></div>
    ${mailbox.map(m=>`<button><span>${m.from}</span><span>${m.subject}</span><span>${m.date}</span></button>`).join("")}</div>
    <div class="letter inset"><strong></strong><p></p><button class="attachment"></button></div>
    <div class="status"><div>3 ileti</div><span>Çevrimdışı</span></div>`;
  const buttons=[...w.querySelectorAll(".mailRows button")];
  const attachment=$(".attachment",w);
  buttons.forEach((b,index)=>b.onclick=()=>{
    buttons.forEach(row=>row.classList.toggle("reading",row===b));
    const letter=mailbox[index];
    $(".letter strong",w).textContent=letter.subject+"  —  "+letter.from;
    $(".letter p",w).textContent=letter.body;
    attachment.hidden=!letter.file;
    attachment.textContent=letter.file?"Eki aç  •  "+letter.file:"";
    attachment.onclick=()=>{
      if(!letter.file)return;
      expose("Gelen Kutusu",[letter.kind]);
      attachment.disabled=true;
      attachment.textContent="Ek açılıyor…";
      setTimeout(()=>{
        if(buttons[index].classList.contains("reading")){
          attachment.disabled=false;
          attachment.textContent="Eki aç  •  "+letter.file;
        }
      },1600);
    };
    attachment.disabled=false;
  });
  buttons[0].click();
  place(w);
}

// Belirtiler de oyunun saatiyle ilerler. Odaya dönülünce bütün çizimler donar.
function clearSymptoms(t){
  t.windows.forEach(w=>w.remove());
  t.windows=[];
  t.effect?.remove();
  t.context=null;
}
function showSymptom(t){
  if(t.kind==="marburg"&&!t.effect){
    const marks=document.createElement("div");
    marks.className="marburg";
    for(let n=0;n<9;n++){
      const mark=document.createElement("i");
      mark.className="errorIcon";
      mark.style.left=3+Math.random()*87+"%";
      mark.style.top=4+Math.random()*84+"%";
      mark.hidden=true;
      marks.append(mark);
    }
    $("#symptoms").append(marks);
    t.effect=marks;
  }
  const top=opened.get("guard");
  if(top&&top===currentWindow&&!top.hidden)return;
  if(t.windows.length>=2||document.querySelectorAll(".phantom").length>=3)return;
  const title={happy:"Happy New Year 1999 !!",melissa:"Giden Kutusu",marburg:"Uygulama hatası",cih:"Yerel Disk (C:)"}[t.kind];
  const w=document.createElement("div");
  w.className="phantom raised active "+t.kind;
  w.innerHTML=`<div class="titlebar"><strong>${title}</strong>
    <div class="controls"><button data-action="close" aria-label="Kapat"><i></i></button></div></div><div class="phContent"></div>`;
  $("#symptoms").append(w);
  t.windows.push(w);
  const content=$(".phContent",w);
  if(t.kind==="happy"){
    content.innerHTML='<canvas width="238" height="137"></canvas>';
    t.context=$("canvas",w).getContext("2d");
    t.lastDraw=0;
  }else if(t.kind==="melissa"){
    content.innerHTML=`${ico("mail")} <span></span>`;
    t.count=0;
  }else{
    content.innerHTML='<i class="errorIcon"></i><span>'+(t.kind==="cih"?"C: sürücüsü hazır değil.":"Program yanıt vermiyor.")+'</span>';
  }
  const close=()=>{
    w.remove();
    t.windows=t.windows.filter(el=>el!==w);
    if(t.kind==="happy")t.context=t.windows.at(-1)?.querySelector("canvas").getContext("2d");
  };
  bind(w,{close});
  draggable($(".titlebar",w),w);
  w.style.zIndex=++topLayer;
  w.onpointerdown=()=>w.style.zIndex=++topLayer;
  const ratio=t.windows.length>1?.76:.15;
  moveToDesk(w,(desk.clientWidth-w.offsetWidth)*(ratio+Math.random()*.09),
    (desk.clientHeight-w.offsetHeight)*(.05+Math.random()*.76));
}
function animateSymptom(t){
  const ms=t.age-6000;
  if(t.kind==="melissa"&&t.windows.length){
    const count=Math.min(50,1+Math.floor(ms/590));
    if(count!==t.count)for(const w of t.windows)$(".phContent span",w).textContent=count+" ileti bekliyor";
    t.count=count;
  }
  if(t.kind==="marburg"&&t.effect){
    const count=reduceMotion.matches?5:Math.min(9,1+Math.floor(ms/1700));
    if(t.count===count)return;
    [...t.effect.children].forEach((child,i)=>child.hidden=i>=count);
    t.count=count;
  }
  if(!t.context || ms-t.lastDraw<34 || (reduceMotion.matches&&t.lastDraw))return;
  t.lastDraw=ms;
  for(const w of t.windows){
    const ctx=$("canvas",w).getContext("2d");
    ctx.fillStyle="#010508";
    ctx.fillRect(0,0,238,137);
    for(let k=0;k<3;k++){
      const time=((reduceMotion.matches?480:ms)+k*470)%1540/1000, x=43+76*k;
      ctx.fillStyle=["#ff6652","#ffdb7d","#78ebff"][k];
      if(time<.26){
        ctx.fillRect(x,136-time*315,2,7);
        continue;
      }
      const age=time-.26;
      ctx.globalAlpha=Math.max(0,1-age*.79);
      for(let i=0;i<66;i++){
        const a=i*2.4, speed=(i%9+3)*9;
        ctx.fillRect(x+Math.cos(a)*age*speed,54+Math.sin(a)*age*speed+age*age*56,2,2);
      }
      ctx.globalAlpha=1;
    }
  }
}
