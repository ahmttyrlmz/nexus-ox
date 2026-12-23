"use strict";
// Katılım bilgileri yalnızca bu tarayıcıda tutulur.
function responses(root,id,base){
  const key="forum99."+id;
  const data=load(key,{liked:false,notes:[]});
  root.innerHTML=`<div class="feedback">
    <button class="vote"></button><button class="commentToggle"></button></div>
    <div class="comments" hidden><div></div><form><input maxlength="150" autocomplete="off" aria-label="Yorum" placeholder="Yorum yaz…" required><button>Gönder</button></form></div>`;
  const toggle=$(".commentToggle",root),vote=$(".vote",root),box=$(".comments",root);
  function draw(){
    vote.textContent=(data.liked?"Beğendin":"Beğen")+" ("+(base+Number(data.liked))+")";
    vote.setAttribute("aria-pressed",data.liked);
    toggle.textContent="Yorum ("+data.notes.length+")";
    const list=$("div",box);
    list.replaceChildren();
    data.notes.forEach(note=>{
      const p=document.createElement("p");
      p.textContent="Sen • "+note;list.append(p);
    });
  }
  vote.onclick=()=>{data.liked=!data.liked;save(key,data);draw();};
  toggle.onclick=()=>{
    box.hidden=!box.hidden;
    if(!box.hidden)$("input",box).focus();
  };
  $("form",box).onsubmit=e=>{
    e.preventDefault();
    const field=$("input",box);
    if(!field.value.trim())return;
    data.notes.push(field.value.trim());data.notes=data.notes.slice(-30);
    save(key,data);field.value="";draw();
  };
  draw();
}
const clips=[
  {file:"vapur",title:"İstanbul • Son vapur",author:"Selin",likes:28},
  {file:"yol",title:"Gece Yolu • Yarış demosu",author:"Kaan",likes:16},
  {file:"dalga",title:"Radyo 98 • Dalga",author:"Deniz",likes:34}
];
function klipNet(page){
  page.innerHTML=`<div class="filmBar"><b>Klip<span>Net</span></b><small>Video arşivi</small><input type="search" aria-label="Klip ara" placeholder="Klip ara" maxlength="40"></div>
    <div class="filmGrid">
      <section><div class="oldPlayer raised">
        <video playsinline preload="metadata" aria-label="Klip oynatıcı"></video>
        <div class="videoTools">
          <button class="playVideo" aria-label="Oynat">▶</button><button class="stopVideo" aria-label="Başa dön" title="Başa dön">■</button>
          <input class="seekVideo" type="range" min="0" max="12" value="0" step="0.05" aria-label="Klipte ilerle">
          <output>0:00</output>
          <button class="speakerVideo" aria-label="Ses"></button><button class="largeVideo" title="Geniş görünüm" aria-label="Geniş görünüm">▣</button>
        </div></div>
        <h3></h3><div class="author"></div><div class="engage"></div>
      </section>
      <div class="episodes"><b>Günün klipleri</b>
        ${clips.map((v,i)=>`<button data-clip="${i}"><img src="${v.file}.jpg" alt=""><span>${v.title}<small>${v.author} • 0:12</small></span></button>`).join("")}
        <p hidden>Klip bulunamadı.</p>
      </div>
    </div>`;
  const player=$("video",page),buttons=[...page.querySelectorAll("[data-clip]")];
  player.volume=.65;
  const play=$(".playVideo",page),seek=$(".seekVideo",page),display=$(".videoTools output",page);
  const audio=$(".speakerVideo",page);
  function syncControls(){
    const stopped=player.paused||player.ended;
    play.textContent=stopped?"▶":"Ⅱ";
    play.title=stopped?"Oynat":"Duraklat";
    play.setAttribute("aria-label",play.title);
    audio.innerHTML=ico(player.muted?"mute":"sound");
    audio.title=player.muted?"Sesi aç":"Sesi kapat";
    audio.setAttribute("aria-label",audio.title);
  }
  function showTime(){
    seek.max=Number.isFinite(player.duration)?player.duration:12;
    seek.value=player.currentTime;
    display.textContent="0:"+String(Math.floor(player.currentTime)).padStart(2,"0");
  }
  player.onplay=player.onpause=player.onended=player.onvolumechange=syncControls;
  player.ontimeupdate=player.onloadedmetadata=showTime;
  seek.oninput=()=>{if(player.readyState>=1)player.currentTime=Number(seek.value);};
  player.onclick=play.onclick=()=>{
    if(player.paused)player.play().catch(()=>toast("Klip açılamadı."));
    else player.pause();
  };
  $(".stopVideo",page).onclick=()=>{player.pause();player.currentTime=0;};
  audio.onclick=()=>speaker.click();
  $(".largeVideo",page).onclick=e=>{
    const wide=$(".filmGrid",page).classList.toggle("cinema");
    e.currentTarget.title=wide?"Listeye dön":"Geniş görünüm";
    e.currentTarget.setAttribute("aria-label",e.currentTarget.title);
    page.scrollTop=0;
  };
  function loadClip(i,play){
    const v=clips[i];
    player.pause();
    player.src=v.file+".webm";
    player.poster=v.file+".jpg";
    player.muted=!sound;
    syncControls();showTime();
    $("h3",page).textContent=v.title;
    $(".author",page).textContent=v.author+" • Nisan 1999";
    buttons.forEach((b,k)=>b.classList.toggle("watching",i===k));
    responses($(".engage",page),"video."+i,v.likes);
    page.scrollTop=0;
    if(play)player.play().catch(()=>{});
  }
  $(".filmBar input",page).oninput=e=>{
    const search=e.target.value.toLocaleLowerCase("tr").trim();
    buttons.forEach(b=>b.hidden=!b.textContent.toLocaleLowerCase("tr").includes(search));
    $(".episodes p",page).hidden=buttons.some(b=>!b.hidden);
  };
  buttons.forEach((b,i)=>b.onclick=()=>loadClip(i,true));
  loadClip(0,false);
  return ()=>{player.pause();player.removeAttribute("src");player.load();};
}
function socialPage(page,navigate){
  const seed=[
    {id:"vapur",person:1,text:"Vapurdan son ışıkları yakaladım. Görüntü biraz çizgili ama ses yerinde :)",pic:"vapur",link:5,label:"KlipNet’te izle",likes:8},
    {id:"mezun",person:2,text:"Cumartesi saat üçte okul bahçesindeyiz. Yıllığa fotoğraf getirmeyi unutmayın!",likes:11},
    {id:"disc",person:0,text:"Derginin yeni CD’si geldi! Bir hafıza oyunu var, 12 kartı kaç denemede açarsınız?",link:1,label:"Oyun Deposu",likes:5}
  ];
  const posts=load("yearbook99",[]);
  page.innerHTML=`<div class="yearBar"><b>Sınıf Defteri</b><small>1999 mezunları</small></div>
    <div class="yearGrid"><div class="yearMenu">
      <button data-wall="-1">Ana sayfa</button><button data-wall="3">Profilim</button>
      <strong>Arkadaşlar</strong>${people.map((p,i)=>`<button data-wall="${i}">${p.name}</button>`).join("")}
    </div>
    <section><div id="profileCard"></div>
      <form class="postInput"><input maxlength="220" required autocomplete="off" aria-label="Paylaşım" placeholder="Sınıfa bir şey yaz…"><button>Paylaş</button></form>
      <div class="posts"></div></section>
    </div>`;
  const profile=$("#profileCard",page),form=$(".postInput",page),wall=$(".posts",page);
  const links=[...page.querySelectorAll("[data-wall]")];
  let filter=-1;
  function paintWall(id){
    filter=id;
    page.scrollTop=0;
    links.forEach(b=>b.classList.toggle("current",Number(b.dataset.wall)===id));
    const buddy=people[id];
    profile.hidden=id===-1;
    form.hidden=!!buddy;
    if(buddy){
      profile.innerHTML=`<b>${buddy.name}</b> <button>İleti yaz</button><small>${buddy.note}</small>`;
      $("button",profile).onclick=()=>conversation(id);
    }else profile.textContent="Benim sayfam";
    wall.replaceChildren();
    for(const p of [...posts,...seed]){
      if(id!==-1&&id!==p.person)continue;
      const article=document.createElement("article");
      const owner=people[p.person];
      const avatar=owner?owner.name[0]:"S";
      article.innerHTML=`<div class="initial">${avatar}</div>
        <div class="postBody"><button class="owner">${owner?.name||"Sen"}</button>
        <small>26 Nisan</small><p></p><div class="engage"></div></div>`;
      $(".owner",article).onclick=()=>paintWall(p.person);
      $("p",article).textContent=p.text;
      if(seed.includes(p)&&p.link){
        const link=document.createElement("button");
        link.className="postLink";
        link.innerHTML=(p.pic?`<img src="${p.pic}.jpg" alt="">`:"")+p.label;
        link.onclick=()=>navigate(p.link);
        $("p",article).after(link);
      }
      responses($(".engage",article),"post."+p.id,p.likes);
      if(!owner){
        const remove=document.createElement("button");
        remove.textContent="Sil";
        remove.onclick=()=>{
          posts.splice(posts.indexOf(p),1);
          save("yearbook99",posts);
          save("forum99.post."+p.id,null);
          paintWall(filter);
        };
        $(".feedback",article).append(remove);
      }
      wall.append(article);
    }
    if(!wall.children.length)wall.textContent="Henüz paylaşım yok.";
  }
  form.onsubmit=e=>{
    e.preventDefault();
    const field=$("input",form);
    if(!field.value.trim())return;
    posts.unshift({id:Date.now(),person:3,text:field.value.trim(),likes:0});
    if(posts.length>40)posts.pop();
    save("yearbook99",posts);
    field.value="";paintWall(filter);
  };
  links.forEach(b=>b.onclick=()=>paintWall(Number(b.dataset.wall)));
  paintWall(-1);
}
