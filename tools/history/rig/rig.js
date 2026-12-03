const wolfRig=(()=>{
  // Beat sheet (ms). Retime the whole performance here.
  const B={aim:350,in1:450,full1:1050,hold1:1170,huff1:1250,rec1:1500,look:1650,in2:1800,crouch2:2000,full2:2350,hold2:2520,puff:2600,impact:2700,react:2950,outcome:3250},T=4300;
  let anims=[];
  const $=id=>document.getElementById(id);
  // frames: [[ms,{css},easing-for-the-segment-that-starts-here?],...]; one animation per part over the whole timeline keeps every part in sync.
  function track(el,frames){
    el=typeof el==='string'?$(el):el; if(!el)return;
    const kf=frames.map(([ms,p,e])=>Object.assign({offset:ms/T,easing:e||'ease-in-out'},p));
    if(kf[0].offset>0)kf.unshift(Object.assign({offset:0},frames[0][1]));
    if(kf[kf.length-1].offset<1)kf.push(Object.assign({offset:1},frames[frames.length-1][1]));
    anims.push(el.animate(kf,{duration:T,fill:'forwards'}));
  }
  const tf=v=>({transform:v}),op=(o,t)=>t===undefined?{opacity:o}:{opacity:o,transform:t};
  const TR=(x,y)=>`translate(${x}px,${y}px)`,SC=(x,y)=>`scale(${x},${y===undefined?x:y})`,R=d=>`rotate(${d}deg)`,HR=(x,y,d)=>`translate(${x}px,${y}px) rotate(${d}deg)`;
  const W=(x,r,k,sx,sy)=>`translate(${x}px,0px) rotate(${r}deg) skewX(${k}deg) scale(${sx},${sy})`,P=(x,y,sx,sy)=>`translate(${x}px,${y}px) scale(${sx},${sy})`;
  function reset(){anims.forEach(a=>a.cancel());anims=[]}
  // safe=true: house stands, wolf runs out of breath. safe=false: house falls, wolf gloats, pig escapes.
  // lite=true (Low Performance Mode): same story beats, decorative secondary motion skipped.
  function play(safe,reduce,lite){
    reset();
    if(!(window.CSS&&CSS.supports&&CSS.supports('transform-box','view-box')))reduce=true; // old engines: show the end pose, never a broken rig
    const gv=$('gameview'),mat=(gv&&gv.dataset.build)||(safe?'bricks':'straw'),full=!lite;
    const ft=(id,f)=>{if(full)track(id,f)};
    // ---- Wolf: anticipation (crouch + glare) → inhale → hold → HUFF → recover → bigger inhale → tremble → PUFF → reaction
    track('w-all',[[0,tf(TR(0,0))],[B.aim,tf(TR(2,0))],[B.in1,tf(TR(2,0))],[B.full1,tf(TR(-4,0))],[B.hold1,tf(TR(-4,0)),'ease-in'],[B.huff1,tf(TR(7,0)),'ease-out'],[B.rec1,tf(TR(0,0))],[B.full2,tf(TR(-6,0))],[2400,tf(TR(-5,0))],[2450,tf(TR(-7,0))],[B.hold2,tf(TR(-6,0)),'ease-in'],[B.puff,tf(TR(11,0)),'ease-out'],[B.react,tf(TR(0,0)),'ease-out'],
      ...(safe?[]:[[3100,tf(TR(0,-12)),'ease-in'],[3250,tf(TR(0,0)),'ease-out'],[3400,tf(TR(0,-6)),'ease-in'],[3550,tf(TR(0,0))]])]);
    track('w-legs',[[0,tf(SC(1,1))],[B.aim,tf(SC(1.02,.94))],[B.in1,tf(SC(1.02,.94))],[B.full1,tf(SC(1,1.03))],[B.hold1,tf(SC(1,1.03))],[B.huff1,tf(SC(1,1))],[B.in2,tf(SC(1,1))],[B.crouch2,tf(SC(1.03,.93))],[B.full2,tf(SC(1,1.04))],[B.hold2,tf(SC(1,1.04))],[B.puff,tf(SC(1,1))],[B.react,tf(SC(1,1))],
      ...(safe?[[3350,tf(SC(1,1)),'ease-in'],[3600,tf(SC(1.12,.6)),'ease-out'],[3700,tf(SC(1.08,.66))]]:[])]);
    track('w-upper',[[0,tf(TR(0,0))],[B.aim,tf(TR(0,4))],[B.in1,tf(TR(0,4))],[B.full1,tf(TR(0,-2))],[B.hold1,tf(TR(0,-2))],[B.huff1,tf(TR(0,0))],[B.in2,tf(TR(0,0))],[B.crouch2,tf(TR(0,4.6))],[B.full2,tf(TR(0,-2.6))],[B.hold2,tf(TR(0,-2.6))],[B.puff,tf(TR(0,0))],[B.react,tf(TR(0,0))],
      ...(safe?[[3350,tf(TR(0,0)),'ease-in'],[3600,tf(TR(0,26)),'ease-out'],[3700,tf(TR(0,22))]]:[])]);
    track('w-torso',[[0,tf(SC(1))],[B.aim,tf(SC(1.02,.98))],[B.in1,tf(SC(1.02,.98))],[B.full1,tf(SC(1.12,1.16))],[B.hold1,tf(SC(1.13,1.17)),'ease-in'],[B.huff1,tf(SC(.92,.94)),'ease-out'],[B.rec1,tf(SC(1))],[B.in2,tf(SC(1))],[B.full2,tf(SC(1.16,1.22))],[B.hold2,tf(SC(1.17,1.23)),'ease-in'],[B.puff,tf(SC(.88,.9)),'ease-out'],[B.react,tf(SC(.97))],
      ...(safe?[[3600,tf(SC(1.03,.92))],[T,tf(SC(1.02,.93))]]:[[3100,tf(SC(1.06))],[T,tf(SC(1.03))]])]);
    track('w-head',[[0,tf(HR(0,0,0))],[B.aim,tf(HR(4,2,5))],[B.in1,tf(HR(4,2,5))],[B.full1,tf(HR(-5,-5,-12))],[B.hold1,tf(HR(-5,-6,-13)),'ease-in'],[B.huff1,tf(HR(8,3,8)),'ease-out'],[B.rec1,tf(HR(0,0,0))],[B.look,tf(HR(1,0,3))],[B.in2,tf(HR(3,2,5))],[B.full2,tf(HR(-7,-7,-16))],[2400,tf(HR(-6,-7,-15))],[2450,tf(HR(-8,-7,-17))],[B.hold2,tf(HR(-7,-8,-16)),'ease-in'],[B.puff,tf(HR(10,4,10)),'ease-out'],[B.react,tf(HR(0,0,2))],
      ...(safe?[[3300,tf(HR(0,4,10))],[3600,tf(HR(0,6,18))],[T,tf(HR(0,6,16))]]:[[3100,tf(HR(-2,-2,-9))],[3250,tf(HR(0,0,2))],[3400,tf(HR(-2,-1,-7))],[3550,tf(HR(0,0,0))],[T,tf(HR(0,0,-3))]])]);
    track('w-cheek',[[0,tf(SC(1))],[B.in1,tf(SC(1))],[B.full1,tf(SC(1.5))],[B.hold1,tf(SC(1.58)),'ease-in'],[B.huff1,tf(SC(.8)),'ease-out'],[B.rec1,tf(SC(1))],[B.in2,tf(SC(1))],[B.full2,tf(SC(1.75))],[B.hold2,tf(SC(1.85)),'ease-in'],[B.puff,tf(SC(.75)),'ease-out'],[B.react,tf(SC(1))]]);
    track('w-lid',[[0,tf('scaleY(0)')],[B.aim,tf('scaleY(.45)')],[B.in1,tf('scaleY(.35)')],[B.full1,tf('scaleY(0)')],[B.hold1,tf('scaleY(0)')],[B.huff1,tf('scaleY(.75)')],[B.rec1,tf('scaleY(.15)')],[B.look,tf('scaleY(.35)')],[B.in2,tf('scaleY(.45)')],[B.full2,tf('scaleY(0)')],[B.hold2,tf('scaleY(0)')],[B.puff,tf('scaleY(.85)')],[B.react,tf('scaleY(.2)')],
      ...(safe?[[3300,tf('scaleY(.5)')],[T,tf('scaleY(.55)')]]:[[3100,tf('scaleY(0)')],[3350,tf('scaleY(.38)')],[T,tf('scaleY(.38)')]])]);
    track('w-brow',[[0,tf(HR(0,0,0))],[B.aim,tf(HR(0,2,9))],[B.in1,tf(HR(0,2,9))],[B.full1,tf(HR(0,-4,-6))],[B.hold1,tf(HR(0,-4,-7))],[B.huff1,tf(HR(0,2,13))],[B.rec1,tf(HR(0,1,5))],[B.look,tf(HR(0,1,9))],[B.in2,tf(HR(0,2,9))],[B.full2,tf(HR(0,-5,-8))],[B.hold2,tf(HR(0,-5,-9))],[B.puff,tf(HR(0,2,15))],[B.react,tf(HR(0,0,6))],
      ...(safe?[[3300,tf(HR(0,-2,-15))],[T,tf(HR(0,-2,-15))]]:[[3100,tf(HR(0,1,11))],[T,tf(HR(0,1,11))]])]);
    track('w-arm',[[0,tf(R(0))],[B.aim,tf(R(-12))],[B.in1,tf(R(-12))],[B.full1,tf(R(28))],[B.hold1,tf(R(30)),'ease-in'],[B.huff1,tf(R(-22)),'ease-out'],[B.rec1,tf(R(0))],[B.in2,tf(R(6))],[B.full2,tf(R(34))],[B.hold2,tf(R(36)),'ease-in'],[B.puff,tf(R(-28)),'ease-out'],[B.react,tf(R(0))],
      ...(safe?[[3600,tf(R(14))],[T,tf(R(14))]]:[[3150,tf(R(-95))],[3300,tf(R(-88))],[3450,tf(R(-97))],[3600,tf(R(-90))],[T,tf(R(-92))]])]);
    ft('w-eye',[[0,tf(SC(1))],[B.full1,tf(SC(1.14))],[B.hold1,tf(SC(1.2))],[B.huff1,tf(SC(1))],[B.full2,tf(SC(1.2))],[B.hold2,tf(SC(1.3))],[B.puff,tf(SC(1))],[B.react,tf(SC(1))],...(safe?[[3400,tf(SC(1.08))]]:[])]);
    ft('w-pupil',[[0,tf(TR(0,0))],[B.aim,tf(TR(2,0))],[B.rec1,tf(TR(2,0))],[B.look,tf(TR(2.5,1.5))],[B.in2,tf(TR(2,0))],[B.react,tf(TR(2,0))],...(safe?[[3400,tf(TR(-1,2.5))]]:[[3150,tf(TR(3,1))]])]);
    ft('w-ears',[[0,tf(R(0))],[B.aim,tf(R(-6))],[B.full1,tf(R(-22))],[B.hold1,tf(R(-24))],[B.huff1,tf(R(10))],[B.rec1,tf(R(0))],[B.full2,tf(R(-26))],[B.hold2,tf(R(-28))],[B.puff,tf(R(12))],[B.react,tf(R(0))],...(safe?[[3600,tf(R(-40))]]:[[3100,tf(R(8))],[T,tf(R(4))]])]);
    ft('w-tail',[[0,tf(R(0))],[B.full1,tf(R(8))],[B.huff1,tf(R(-6))],[B.rec1,tf(R(0))],[B.full2,tf(R(10))],[B.puff,tf(R(-8))],[B.react,tf(R(0))],
      ...(safe?[[3600,tf(R(-30))]]:[[3100,tf(R(18))],[3250,tf(R(-10))],[3400,tf(R(18))],[3550,tf(R(-10))],[3700,tf(R(12))],[3850,tf(R(0))]])]);
    ft('w-scarftail',[[0,tf(R(0))],[B.huff1,tf(R(0))],[1320,tf(R(16))],[1420,tf(R(-8))],[B.rec1,tf(R(0))],[B.puff,tf(R(0))],[2680,tf(R(22))],[2800,tf(R(-10))],[B.react,tf(R(4))],[3100,tf(R(0))]]);
    ft('w-intake',[[0,op(0,TR(12,0))],[B.in1,op(0,TR(12,0))],[B.in1+150,op(1,TR(8,0))],[B.full1-50,op(1,TR(-10,0))],[B.full1,op(0,TR(-12,0))],[B.in2,op(0,TR(12,0))],[B.in2+150,op(1,TR(8,0))],[B.full2-50,op(1,TR(-10,0))],[B.full2,op(0,TR(-12,0))]]);
    // Mouth swaps: closed → "O" on each blow → tongue-out (stands) or grin (falls)
    track('w-m-o',[[0,op(0,SC(.6))],[B.huff1-25,op(0,SC(.6))],[B.huff1,op(1,SC(1))],[B.rec1-40,op(1,SC(1))],[B.rec1,op(0,SC(.6))],[B.puff-25,op(0,SC(.6))],[B.puff,op(1,SC(1.35))],[B.react-40,op(1,SC(1.35))],[B.react,op(0,SC(.6))]]);
    track('w-m-closed',[[0,op(1)],[B.huff1-25,op(1)],[B.huff1,op(0)],[B.rec1-40,op(0)],[B.rec1,op(1)],[B.puff-25,op(1)],[B.puff,op(0)],[T,op(0)]]);
    track(safe?'w-m-tired':'w-m-grin',[[0,op(0)],[B.react-40,op(0)],[B.react,op(1)]]);
    if(safe){track('w-sweat',[[0,op(0,TR(0,0))],[3300,op(0,TR(0,0))],[3400,op(1,TR(0,0))],[T,op(1,TR(0,14))]]);
      ft('w-stars',[[0,op(0,R(0))],[3450,op(0,R(0))],[3600,op(1,R(40)),'linear'],[T,op(1,R(260))]]);}
    // ---- Wind: one gust on the huff, three on the puff
    const g=(o,a)=>({strokeDashoffset:String(o),opacity:a});
    const gust=(id,both)=>track(id,[[0,g(28,0)],...(both?[[B.huff1-10,g(28,0)],[B.huff1,g(28,.8),'ease-out'],[B.huff1+450,g(-100,0)]]:[]),[B.puff-10,g(28,0)],[B.puff,g(28,1),'ease-out'],[B.puff+550,g(-100,0)],[T,g(-100,0)]]);
    gust('g2',true);if(full){gust('g1',false);gust('g3',false)}
    // ---- House: shiver on the huff; on the puff the roof lifts and the walls fold (weak) or the house wobbles and holds (strong)
    const house=$('house'),wall=house&&house.querySelector('.house-wall'),roof=house&&house.querySelector('.roof');
    const W0=W(0,0,0,1,1),shiver=[[0,tf(W0)],[B.huff1+30,tf(W0)],[B.huff1+90,tf(W(3,1,0,1,1))],[B.huff1+160,tf(W(-2,-.8,0,1,1))],[B.huff1+240,tf(W(1,.4,0,1,1))],[B.huff1+320,tf(W0)]];
    if(wall)track(wall,shiver.concat(safe?[[B.puff+60,tf(W0)],[B.puff+160,tf(W(2,1.5,-2,1,1))],[B.puff+280,tf(W(-1,-.8,1,1,1))],[B.puff+400,tf(W0)]]
      :[[B.impact,tf(W0)],[B.impact+100,tf(W(2,4,-4,1,1))],[B.react,tf(W(6,9,-12,1,.9)),'ease-in'],[3250,tf(W(20,12,-24,1.12,.22))]]));
    if(roof)track(roof,safe?[[0,op(1,HR(0,0,180))],[B.puff+80,op(1,HR(0,0,180))],[B.puff+180,op(1,HR(0,-8,183))],[B.puff+320,op(1,HR(0,0,180))]]
      :[[0,op(1,HR(0,0,180))],[B.impact,op(1,HR(0,0,180)),'ease-out'],[B.impact+150,op(1,HR(26,-48,206)),'ease-in'],[3350,op(0,HR(95,120,300))]]);
    if(house&&safe)track(house,[[0,tf(HR(0,0,0))],[B.puff+60,tf(HR(0,0,0))],[B.puff+160,tf(HR(8,0,2))],[B.puff+260,tf(HR(0,0,0))],[B.puff+360,tf(HR(6,0,1.5))],[B.puff+460,tf(HR(0,0,0))],[B.puff+560,tf(HR(3,0,.5))],[B.puff+660,tf(HR(0,0,0))]]);
    if(house&&!safe&&full)house.querySelectorAll('.debris g').forEach((d,i)=>{const k=[[30,40,60,200],[60,60,80,-260],[80,30,70,300],[40,20,40,-180],[90,45,55,240],[50,70,90,-320],[20,25,30,160],[100,20,45,-200]][i%8];
      track(d,[[0,op(0,HR(0,0,0))],[B.impact+60,op(0,HR(0,0,0))],[B.impact+100,op(1,HR(0,0,0)),'ease-out'],[B.react+150,op(1,HR(k[0]*.6,-k[1],k[3]*.5)),'ease-in'],[3700,op(0,HR(k[0],k[2],k[3]))]]);});
    // ---- Pig (the one matching the chosen material): worries, flinches, covers its face, then cheers (brick) or escapes (straw: fast; furze: looks back first)
    const pig=$('p-'+mat);
    if(pig){const q=c=>pig.querySelector(c),cover={straw:148,sticks:151,bricks:143}[mat]||148,R0=B.react;
      track(pig,[[0,tf(P(0,0,1,1))],[B.huff1+40,tf(P(0,0,1,1))],[B.huff1+110,tf(P(3,0,1.05,.9))],[B.rec1,tf(P(0,0,1,1))],[B.puff+40,tf(P(0,0,1,1))],[B.puff+120,tf(P(5,0,1.08,.86))],[R0-100,tf(P(0,0,1,1))],
        ...(safe?[[R0,tf(P(0,0,1,1)),'ease-out'],[R0+150,tf(P(0,-7,1,1.03)),'ease-in'],[R0+300,tf(P(0,0,1.04,.96))],[R0+420,tf(P(0,0,1,1)),'ease-out'],[R0+570,tf(P(0,-5,1,1.02)),'ease-in'],[R0+720,tf(P(0,0,1,1))]]
          :mat==='sticks'?[[R0,tf(P(0,0,-1,1))],[R0+200,tf(P(0,0,-1,1))],[R0+320,tf(P(0,0,1,1))],[R0+520,tf(P(0,0,1,1))],[R0+600,tf(P(0,0,-1,1))],[R0+760,tf(P(40,-6,-1,1))],[R0+920,tf(P(110,0,-1,1))],[R0+1080,tf(P(190,-6,-1,1))],[R0+1240,tf(P(260,0,-1,1))]]
          :[[R0,tf(P(0,0,-1,1))],[R0+120,tf(P(10,-8,-1,1))],[R0+240,tf(P(40,0,-1,1))],[R0+360,tf(P(80,-8,-1,1))],[R0+480,tf(P(130,0,-1,1))],[R0+600,tf(P(190,-8,-1,1))],[R0+720,tf(P(260,0,-1,1))]])]);
      track(q('.pg-arm'),[[0,tf(R(0))],[B.huff1,tf(R(0))],[B.huff1+80,tf(R(cover*.5))],[B.rec1+100,tf(R(0))],[B.puff-60,tf(R(0))],[B.puff+40,tf(R(cover))],[R0-60,tf(R(cover))],
        ...(safe?[[R0+80,tf(R(0))],[R0+250,tf(R(125))],[R0+400,tf(R(155))],[R0+550,tf(R(125))],[R0+700,tf(R(155))],[R0+900,tf(R(20))]]:[[R0+40,tf(R(0))],[R0+300,tf(R(-30))],[R0+450,tf(R(30))],[R0+600,tf(R(-30))],[R0+750,tf(R(30))]])]);
      track(q('.pg-eyes'),[[0,tf('scaleY(1)')],[B.huff1+60,tf('scaleY(1)')],[B.huff1+100,tf('scaleY(.35)')],[B.rec1,tf('scaleY(1)')],[B.puff+40,tf('scaleY(1)')],[B.puff+80,tf('scaleY(.25)')],[R0-60,tf('scaleY(.25)')],[R0+60,tf('scaleY(1)')],...(safe?[[R0+300,tf('scaleY(.6)')]]:[])]);
      track(q('.pg-m-smile'),[[0,op(1)],[B.aim+200,op(1)],[B.aim+300,op(0)]]);
      track(q('.pg-m-o'),[[0,op(0)],[B.aim+200,op(0)],[B.aim+300,op(1)],...(safe?[[R0,op(1)],[R0+80,op(0)]]:[])]);
      if(safe)track(q('.pg-m-cheer'),[[0,op(0)],[R0,op(0)],[R0+80,op(1)]]);
      if(full)track(q('.pg-brow'),[[0,tf(TR(0,0))],[B.aim+300,tf(TR(0,-2))],...(safe?[[R0+100,tf(TR(0,-3))]]:[])]);}
    if(reduce)anims.forEach(a=>a.finish());
    return anims;
  }
  // Static copy of a rig part with prefixed ids (used for the title scene and the prototype lineup).
  function cloneArt(id,prefix){const src=$(id);if(!src)return null;const c=src.cloneNode(true);
    [c].concat([].slice.call(c.querySelectorAll('[id]'))).forEach(n=>{if(n.id)n.id=prefix+n.id});
    [].slice.call(c.querySelectorAll('[clip-path]')).forEach(n=>n.setAttribute('clip-path',n.getAttribute('clip-path').replace('url(#','url(#'+prefix)));
    return c;}
  return {play,reset,cloneArt,T,OUTCOME:B.outcome,beats:B,get anims(){return anims}};
})();
