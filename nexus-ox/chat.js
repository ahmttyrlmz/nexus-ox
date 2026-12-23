"use strict";
// Açılış iletileri senaryodan gelir. Cevaplar her kişi için ayrı bir yerel geçmişle üretilir.
const people=[
  {name:"Kaan",note:"CD arşivimi düzenliyorum",color:"#008142",links:[1,4,2]},
  {name:"Selin",note:"Vapurda çektiğim görüntüler",color:"#5b43a4",links:[5,6,3]},
  {name:"Deniz",note:"Mezuniyet gecesi yaklaşıyor",color:"#105f92",links:[6,4,5]}
];
const incoming=[
  [3200,0,"Selam! Derginin oyun CD’sini buldum. Şu hafıza oyununa baksana :)",1],
  [14200,1,"Bugün vapurdan çektiğim kısa filmi yükledim. Sende açılıyor mu?",5],
  [29500,2,"Sınıf sayfasına bir şeyler yazdık. Sen de bir iz bırak!",6],
  [63000,0,"Şurada imleci altın rengine çeviren bir program var. Denedin mi?",4],
  [104000,1,"Radyo 98’de Gece Ekspresi başlamış, dinliyor musun?",2],
  [165000,2,"Eski fotoğrafları duvar kâğıdı yapmışlar, bak.",3]
];
let selectedBuddy=0;
const chatTray=$("#chatTray");
function resetChats(){
  selectedBuddy=0;
  line.threads=people.map(()=>({messages:[],unread:0,draft:"",replies:0,mode:server?"Yerel sohbet":"Hazır yanıtlar",pending:null}));
  line.noticeUntil=0;
}
function updateChatTray(){
  const n=line.threads.reduce((sum,t)=>sum+t.unread,0);
  chatTray.innerHTML=ico("chat")+(n?`<small>${n}</small>`:"");
  chatTray.title=online()?"Nexus Sohbet • "+n+" okunmamış ileti":"Nexus Sohbet • Çevrimdışı";
  chatTray.classList.toggle("connected",online());
}
function conversation(index){
  selectedBuddy=index;
  openApp("chat");
  opened.get("chat")?.select(index);
}
chatTray.onclick=()=>{
  const first=line.threads.findIndex(t=>t.unread);
  if(first>=0)conversation(first);else launch("chat");
};
$("#dismissDM").onclick=()=>$("#dm").hidden=true;
function receive(index,message,site){
  const t=line.threads[index],w=opened.get("chat");
  t.messages.push({message,site,time:clock.textContent});
  if(w===currentWindow&&w&&!w.hidden&&selectedBuddy===index){
    w.refresh();
  }else{
    t.unread++;
    w?.refresh();
    const notice=$("#dm"),b=$("#readDM");
    b.innerHTML=`${ico("chat")}<span><b>${people[index].name} ileti gönderdi</b><small></small></span>`;
    $("small",b).textContent=message;
    b.onclick=()=>{notice.hidden=true;conversation(index);};
    notice.hidden=false;
    notice.dataset.index=index;
    line.noticeUntil=line.time+8500;
  }
  updateChatTray();
  tone(784,170,"sine");tone(1175,210,"sine",90);tone(988,175,"sine",180);
}
function tickChats(){
  const event=incoming[line.step];
  if(event&&line.time>=event[0]){
    line.step++;
    if(!line.threads[event[1]].messages.some(m=>m.mine))receive(...event.slice(1));
  }
  if(line.time>line.noticeUntil)$("#dm").hidden=true;
  while(line.events.length&&line.events[0].at<=line.time){
    const e=line.events.shift();
    const thread=line.threads[e.index];
    if(e.request!==thread.pending)continue;
    thread.pending=null;
    thread.mode=e.mode;
    receive(e.index,e.message,e.site);
  }
}
function cancelChats(){
  for(const t of line.threads){t.pending?.abort();t.pending=null;}
  line.events=[];
}
async function reply(index,text){
  const session=line;
  const thread=line.threads[index];
  thread.pending?.abort();
  const request=thread.pending=new AbortController();
  const at=session.time+650;
  opened.get("chat")?.refresh();
  const history=thread.messages.slice(-14).map(m=>({mine:!!m.mine,text:m.message}));
  let answer=null;
  if(server){
    const timer=setTimeout(()=>request.abort(),65000);
    try{
      const response=await fetch("sohbet.php",{
        method:"POST",headers:{"Content-Type":"application/json","X-Nexus-Chat":"1"},
        signal:request.signal,body:JSON.stringify({person:index,history})
      });
      if(response.ok){
        const json=await response.json();
        if(typeof json.text==="string"&&json.text.trim()){
          const lower=text.toLocaleLowerCase("tr");
          const ask=/link|adres|yolla|gönder|atabilir|nereden|nerden|açayım|izleyebil|oynayabil/.test(lower);
          const site=!ask?null:/video|klip|film/.test(lower)?5:/okul|sınıf|sinif/.test(lower)?6:
            /oyun|cd/.test(lower)?1:/radyo|müzik/.test(lower)?2:null;
          answer={message:json.text,site,mode:"Yerel yapay zekâ"};
        }
      }
    }catch{}finally{clearTimeout(timer);}
  }
  if(line!==session||!online()||thread.pending!==request)return;
  session.events.push({at,index,request,...(answer||scriptedReply(index,text))});
  session.events.sort((a,b)=>a.at-b.at);
}
function scriptedReply(index,text){
  const t=line.threads[index];
  const lower=text.toLocaleLowerCase("tr");
  let site=people[index].links[t.replies++%3],message;
  if(/video|klip|vapur|film/.test(lower))site=5;
  else if(/okul|sınıf|sinif|arkadaş/.test(lower))site=6;
  else if(/oyun|cd/.test(lower))site=1;
  else if(/radyo|müzik/.test(lower))site=2;
  else if(/virüs|virus|güven/.test(lower)){
    message="Haklısın, bazı linkler sorunlu. Bilgisayar yavaşlarsa Nexus Guard ile tara.";
    site=null;
  }else if(/selam|merhaba|naber/.test(lower))message="Selam! Ben de yeni bağlandım. Şuna bir baksana.";
  const suggestions=["","Oyun CD’sini şu sayfaya koymuşlar.","En sevdiğim radyo burada.","Boğaz manzarasını dene.","Bedava programlar burada, bir bak.","KlipNet’teki vapur videosu çok güzel!","Sınıf Defteri’ne yeni mesaj geldi."];
  return {site,message:message||suggestions[site],mode:"Hazır yanıt • model çevrimdışı"};
}
function openChat(){
  const w=createWindow("chat",495);
  w.body.innerHTML=`<div class="chatTop">${ico("chat")}<div><b>Nexus <i>Sohbet</i></b><small>Çevrimiçi &nbsp; • &nbsp; 3 kişi</small></div>
      <button data-action="profile">Sınıf Defteri</button></div>
    <div class="chatPane">
      <div class="friends inset">${people.map((p,i)=>`<button data-person="${i}">${ico("chat")} <span>${p.name}</span><em></em></button>`).join("")}</div>
      <div class="conversation">
        <div class="buddyNote"></div>
        <div class="chatLog inset" role="log" aria-live="polite"></div>
        <form class="sendChat"><input aria-label="İleti" autocomplete="off" maxlength="300" placeholder="İleti yaz…" required><button>Gönder</button></form>
      </div>
    </div>
    <div class="status"><div><i></i>Bağlı</div><span class="replyMode"></span></div>`;
  const input=$(".sendChat input",w),log=$(".chatLog",w);
  const friends=[...w.querySelectorAll("[data-person]")];
  w.refresh=()=>{
    const t=line.threads[selectedBuddy],p=people[selectedBuddy];
    friends.forEach((b,i)=>{
      b.classList.toggle("chosen",i===selectedBuddy);
      $("em",b).textContent=line.threads[i].unread||"";
    });
    $(".replyMode",w).textContent=t.pending?"Yazıyor…":t.mode;
    $(".buddyNote",w).textContent=p.name+" • "+p.note;
    log.replaceChildren();
    if(!t.messages.length)log.textContent="Sohbeti başlatmak için bir ileti yaz.";
    for(const m of t.messages){
      const row=document.createElement("div");
      const author=document.createElement("b");
      author.textContent=(m.mine?"Sen":p.name)+"  ";
      author.style.color=m.mine?"#14246b":p.color;
      const timestamp=document.createElement("small");timestamp.textContent=m.time;
      row.append(author,timestamp,document.createElement("br"),document.createTextNode(m.message));
      if(m.site){
        const link=document.createElement("button");
        link.className="messageLink";
        link.textContent="http://www."+sites[m.site].host+"/";
        link.onclick=()=>visitLocal(m.site);
        row.append(link);
      }
      log.append(row);
    }
    if(t.pending){
      const state=document.createElement("em");
      state.className="typing";
      state.textContent=p.name+" yazıyor…";
      log.append(state);
    }
    log.scrollTop=log.scrollHeight;
  };
  w.select=i=>{
    selectedBuddy=i;
    const t=line.threads[i];t.unread=0;
    input.value=t.draft;
    if(Number($("#dm").dataset.index)===i)$("#dm").hidden=true;
    w.refresh();updateChatTray();
  };
  w.onActive=()=>{
    if(line.threads[selectedBuddy].unread)w.select(selectedBuddy);
  };
  friends.forEach((b,i)=>b.onclick=()=>w.select(i));
  input.oninput=()=>line.threads[selectedBuddy].draft=input.value;
  $(".sendChat",w).onsubmit=e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(!text)return;
    const t=line.threads[selectedBuddy];
    t.messages.push({message:text,mine:true,time:clock.textContent});
    if(t.messages.length>160)t.messages.splice(0,t.messages.length-160);
    input.value=t.draft="";
    reply(selectedBuddy,text);input.focus();
  };
  bind(w,{profile:()=>visitLocal(6)});
  w.select(selectedBuddy);
  place(w);
}
