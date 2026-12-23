"use strict";
// Üç oyunun da saati sanal bilgisayarın saatiyle birlikte durur.
function openGames(){
  const w=createWindow("games",466);
  const titles=["Tuğla Kır","Gece Yolu","Devre Ustası"];
  w.body.innerHTML=`<div class="gameTabs">${titles.map((name,i)=>`<button data-game="${i}">${name}</button>`).join("")}</div>
    <div class="cabinet inset">
      <div class="digits"><span id="roundInfo"></span><span>Puan <b id="points"></b></span><span>Rekor <b id="best"></b></span></div>
      <canvas width="432" height="270" tabindex="0"></canvas>
    </div>
    <div class="pad"><button data-action="left" aria-label="Sol">◀</button><button data-action="play"></button>
      <button data-action="right" aria-label="Sağ">▶</button><button data-action="again" title="Yeni oyun">Yenile</button></div>
    <div class="hint inset"></div>`;
  const canvas=$("canvas",w),ctx=canvas.getContext("2d");
  const go=$('[data-action=play]',w),hint=$(".hint",w);
  const arrows=[$('[data-action=left]',w),$('[data-action=right]',w)];
  let mode,round,pressed=0,best;
  function update(){
    const r=round;
    if(r.points>best){best=r.points;save("best"+mode,best);}
    $("#roundInfo",w).textContent=r.info;
    $("#points",w).textContent=pad(r.points);
    $("#best",w).textContent=pad(best);
    go.textContent=r.end?"Tekrar oyna":mode===2?"Döndür":r.playing?"Duraklat":r.started?"Devam":"Oyna";
    hint.textContent=r.end||r.hint;
  }
  function paint(){
    round.draw();
    const message=round.end||(round.started&&!round.playing&&mode!==2?"Duraklatıldı":"");
    if(message){
      ctx.fillStyle="#030d20e8";ctx.fillRect(0,107,432,56);
      ctx.fillStyle="#ffe792";ctx.font="bold 18px monospace";ctx.textAlign="center";
      ctx.fillText(message,216,142);
    }
  }
  function choose(id){
    pressed=0;mode=id;
    best=load("best"+id,0);
    canvas.setAttribute("aria-label",titles[id]);
    w.querySelectorAll("[data-game]").forEach((b,i)=>b.classList.toggle("selected",i===id));
    for(const b of arrows)b.hidden=id===2;
    round=[bricks,highway,circuit][id](ctx);
    update();paint();fit(w);
  }
  function play(){
    if(round.end){choose(mode);if(mode===2)return;}
    if(mode===2)round.rotate();
    else{round.started=true;round.playing=!round.playing;}
    update();paint();
  }
  function direction(dir){
    if(round.end)return;
    if(mode===2)round.move(dir);
    else{
      if(!round.started)play();
      if(!round.playing)return;
      if(mode===0)round.move(dir*14);
      else round.move(dir);
    }
    paint();
  }
  w.querySelectorAll("[data-game]").forEach((b,i)=>b.onclick=()=>{if(i!==mode)choose(i);});
  bind(w,{play,again:()=>choose(mode)});
  for(const [i,b] of arrows.entries()){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pressed=i?1:-1;direction(pressed);};
    b.onlostpointercapture=()=>pressed=0;
    b.onclick=e=>{if(!e.detail)direction(i?1:-1);};
  }
  function pointer(e,first){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*432/box.width,y=(e.clientY-box.top)*270/box.height;
    if(round.end){if(first)play();return;}
    if(mode===2){if(first)round.tap(x,y);}
    else{
      if(!round.playing&&first)play();
      if(mode===0)round.follow(x);
      if(mode===1&&first)direction(x<216?-1:1);
    }
    update();paint();
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer(e,true);};
  canvas.onpointermove=e=>{if(mode===0&&(e.pointerType==="mouse"||e.buttons))pointer(e,false);};
  function key(e){
    if(e.type==="keyup"){pressed=0;return;}
    if(!game||game.paused||game.ended||!seated||!menu.hidden||!launcher.hidden||currentWindow!==w||w.hidden||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==="Space"){e.preventDefault();if(!e.repeat)play();return;}
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
    if(!dir||Math.abs(dir)>1&&mode!==2)return;
    e.preventDefault();
    if(e.repeat&&mode!==2)return;
    pressed=dir;direction(dir);
  }
  function release(){pressed=0;}
  document.addEventListener("keydown",key);
  document.addEventListener("keyup",key);
  window.addEventListener("blur",release);
  w.onClose=()=>{
    document.removeEventListener("keydown",key);
    document.removeEventListener("keyup",key);
    window.removeEventListener("blur",release);
  };
  w.tick=dt=>{
    if(w.hidden||w!==currentWindow){pressed=0;return;}
    if(!round.playing||round.end)return;
    if(mode===0&&pressed)round.move(pressed*.36*dt);
    const points=round.points,info=round.info;
    // Küçük zaman adımları topun tuğlaların arasından atlamasını engeller.
    for(let n=dt;n>0&&!round.end;n-=8)round.step(Math.min(n,8)/1000);
    if(points!==round.points||round.end||info!==round.info)update();
    paint();
  };
  choose(0);
  place(w);
}
function bricks(ctx){
  let lives=3,x=216,y=222,vx=133,vy=-175,paddle=216;
  const blocks=Array.from({length:45},(_,i)=>({x:10+i%9*46,y:25+Math.floor(i/9)*22,hit:false}));
  const r={points:0,info:"3 top",hint:"Fareyle veya ← → ile raketi hareket ettir.",
    move:n=>r.follow(paddle+n),
    follow:n=>{paddle=clamp(n,45,387);if(!r.started)x=paddle;},
    step(dt){
      const prevX=x,prevY=y;
      x+=vx*dt;y+=vy*dt;
      if(x<=6||x>=426){x=clamp(x,6,426);vx=-vx;}
      if(y<=6){y=6;vy=Math.abs(vy);}
      if(vy>0&&prevY<230&&y>=230&&Math.abs(x-paddle)<=48){
        y=229;vx=205*(x-paddle)/48;vy=-Math.sqrt(238**2-vx**2);tone(275,70,"triangle");
      }
      for(const b of blocks){
        if(b.hit||x<b.x-5||x>b.x+47||y<b.y-5||y>b.y+23)continue;
        b.hit=true;r.points+=10;
        if(prevX<=b.x-5||prevX>=b.x+47)vx*=-1;else vy*=-1;
        tone(440+r.points,85,"triangle");
        if(r.points===450)r.end="Bütün tuğlaları kırdın!";
        break;
      }
      if(y>276){
        r.info=--lives+" top";
        if(!lives)r.end="Toplar bitti";
        x=paddle;y=222;vx=-110;vy=-181;
        tone(135,200,"triangle");
      }
    },
    draw(){
      const g=ctx.createLinearGradient(0,0,0,270);
      g.addColorStop(0,"#090b24");g.addColorStop(1,"#162b58");ctx.fillStyle=g;ctx.fillRect(0,0,432,270);
      for(let j=0;j<130;j++){ctx.fillStyle=j%3?"#717fb5":"#dfefff";ctx.fillRect(j*137%432,j*j*23%269,1,1);}
      for(let i=0;i<blocks.length;i++){
        const b=blocks[i];if(b.hit)continue;
        ctx.fillStyle="#060823";ctx.fillRect(b.x+2,b.y+3,42,18);
        ctx.fillStyle=["#e44d45","#f08734","#e2be31","#2db582","#3b8ada"][Math.floor(i/9)];
        ctx.fillRect(b.x,b.y,42,18);
        ctx.fillStyle="#ffffff88";ctx.fillRect(b.x,b.y,42,2);ctx.fillRect(b.x,b.y,2,16);
        ctx.fillStyle="#0004";ctx.fillRect(b.x,b.y+15,42,3);ctx.fillRect(b.x+39,b.y,3,18);
      }
      ctx.fillStyle="#51cde7";ctx.fillRect(paddle-43,236,86,9);
      ctx.fillStyle="#f3f8f9";ctx.fillRect(paddle-36,236,72,3);
      ctx.fillStyle="#cf533b";ctx.fillRect(paddle-43,236,7,9);ctx.fillRect(paddle+36,236,7,9);
      ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle="white";ctx.fill();
    }
  };
  return r;
}
function highway(ctx){
  let lane=1,time=0,distance=0,next=.85,speed=.36;
  const cars=[];
  function poly(fill,...points){
    ctx.fillStyle=fill;ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();ctx.fill();
  }
  function car(lane,z,color){
    const s=.13+z*.87;
    ctx.save();ctx.translate(216+(lane-1)*(25+101*z),78+159*z);ctx.scale(s,s);
    ctx.fillStyle="#100d1b";ctx.fillRect(-36,-20,72,24);
    ctx.fillStyle="#121b31";ctx.fillRect(-30,-5,12,11);ctx.fillRect(18,-5,12,11);
    poly(color,-35,-23,-23,-39,23,-39,35,-23,35,-4,-35,-4);
    poly("#1b2340",-25,-24,-19,-36,19,-36,25,-24);
    ctx.fillStyle="#ffe3c280";ctx.fillRect(-32,-22,64,2);
    ctx.fillStyle="#ff482f";ctx.fillRect(-30,-17,13,7);ctx.fillRect(17,-17,13,7);
    ctx.fillStyle="#fffad3";ctx.fillRect(-9,-14,18,7);
    ctx.fillStyle="#1e1b25";ctx.fillRect(-35,-5,70,4);ctx.restore();
  }
  const r={points:0,info:"72 km/sa",hint:"← → ile şerit değiştir veya yolun iki yanına dokun.",
    move:n=>lane=clamp(lane+n,0,2),
    step(dt){
      time+=dt;next-=dt;
      speed=Math.min(.82,.36+time*.009);
      distance+=dt*speed;
      r.info=Math.round(speed*200)+" km/sa";
      if(next<=0){cars.push({lane:Math.floor(Math.random()*3),z:0});next=.57/speed;}
      for(const c of cars){
        c.z+=dt*speed;
        if(c.z>.85&&c.z<1.12&&c.lane===lane){r.end="Yolculuk sona erdi";tone(106,300,"triangle");}
        if(!c.passed&&c.z>=1.12){c.passed=true;r.points+=25;tone(430,50,"sine");}
      }
      if(cars[0]?.z>1.5)cars.shift();
    },
    draw(){
      const g=ctx.createLinearGradient(0,0,0,85);
      g.addColorStop(0,"#0e133d");g.addColorStop(.58,"#733c73");g.addColorStop(1,"#ed8953");
      ctx.fillStyle=g;ctx.fillRect(0,0,432,88);
      ctx.fillStyle="#ffe9c1";ctx.beginPath();ctx.arc(316,34,16,0,Math.PI*2);ctx.fill();
      for(let i=0;i<48;i++){
        const height=10+i*i*17%36;
        ctx.fillStyle="#211d3e";ctx.fillRect(i*10,80-height,10,height);
        ctx.fillStyle="#e5a870";for(let j=1;j<height/7;j++)ctx.fillRect(i*10+2+(j%2)*4,78-j*6,2,2);
      }
      ctx.fillStyle="#171d2b";ctx.fillRect(0,78,432,192);
      poly("#41414b",175,78,257,78,451,270,-19,270);
      for(const side of [-1,1]){
        poly("#f6cf78",216+side*37,78,216+side*40,78,216+side*231,270,216+side*224,270);
        for(let i=0;i<9;i++){
          const a=((i/9+distance*.33)%1)**2,b=a+.013+a*.105;
          poly("#e4ddd0",216+side*(12+61*a),78+192*a,216+side*(13+65*a),78+192*a,
            216+side*(13+65*b),78+192*b,216+side*(12+61*b),78+192*b);
          ctx.fillStyle="#ff8655";ctx.fillRect(216+side*(45+221*a)-2,78+192*a,2+5*a,2+4*a);
        }
      }
      for(let i=cars.length-1;i>=0;i--)car(cars[i].lane,cars[i].z,"#5da0c3");
      car(lane,1,"#e44328");
    }
  };
  return r;
}
// Önce bağlı bir devre çizilir. Sadece parçalar döndürüldüğü için her pano çözülebilir.
function circuit(ctx){
  const wire=Array(28).fill(0),dir=[-7,1,7,-1];
  const turn=m=>(m<<1&15)|(m>>3);
  const adjacent=(i,d)=>i+dir[d]>=0&&i+dir[d]<28&&!(d===1&&i%7===6||d===3&&i%7===0);
  let selected=0,moves=0,lit;
  function build(i){
    const choices=[0,1,2,3];
    while(choices.length){
      const d=choices.splice(Math.floor(Math.random()*choices.length),1)[0];
      const j=i+dir[d];
      if(!adjacent(i,d)||wire[j])continue;
      wire[i]|=1<<d;
      wire[j]|=1<<(d^2);
      build(j);
    }
  }
  build(0);
  for(let i=0;i<28;i++){
    const n=i===0?1:Math.floor(Math.random()*4);
    for(let j=0;j<n;j++)wire[i]=turn(wire[i]);
  }
  function check(){
    lit=new Set([0]);
    for(const i of lit)for(let d=0;d<4;d++){
      if((wire[i]&(1<<d))&&adjacent(i,d)&&(wire[i+dir[d]]&(1<<(d^2))))lit.add(i+dir[d]);
    }
    r.info=lit.size+"/28 bağlı";
    if(lit.size===28){
      r.points=Math.max(10,1000-5*moves);
      r.end="Devre tamamlandı!";
      tone(760,200,"sine",120);
    }
  }
  const r={points:0,hint:"Parçalara dokun. Sol üstten tüm devreye akım ver.",
    move:n=>selected=clamp(selected+n,0,27),
    rotate(){
      wire[selected]=turn(wire[selected]);moves++;check();tone(330,60,"triangle");
    },
    tap(x,y){
      const col=Math.floor((x-27)/54),row=Math.floor((y-27)/54);
      if(row<0||row>3||col<0||col>6)return;
      selected=row*7+col;r.rotate();
    },
    draw(){
      ctx.fillStyle="#112f2f";ctx.fillRect(0,0,432,270);
      for(let i=0;i<28;i++){
        const x=54+i%7*54,y=54+Math.floor(i/7)*54;
        const metal=lit.has(i)?"#fff27c":"#83aca0";
        ctx.fillStyle=lit.has(i)?"#1b6545":"#15403b";ctx.fillRect(x-26,y-26,52,52);
        ctx.strokeStyle=metal;ctx.lineWidth=6;ctx.beginPath();
        for(let d=0;d<4;d++)if(wire[i]&(1<<d)){
          ctx.moveTo(x,y);ctx.lineTo(x+[0,27,0,-27][d],y+[-27,0,27,0][d]);
        }
        ctx.stroke();
        ctx.fillStyle=metal;ctx.beginPath();ctx.arc(x,y,i===0?13:8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#173538";ctx.fillRect(x-4,y-4,8,8);
        if(!i){ctx.fillStyle="#183c32";ctx.fillRect(x-8,y-2,16,4);ctx.fillRect(x-2,y-8,4,16);}
        if(i===selected){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(x-25,y-25,50,50);}
      }
      ctx.font="bold 12px monospace";ctx.textAlign="center";ctx.fillStyle="#b9e7b3";
      ctx.fillText("HAMLE  "+moves,216,260);
    }
  };
  check();
  return r;
}
