# Round 2 step A: Low Performance Mode + non-art audit fixes. Each target must match exactly once.
import sys
f='/home/macallan/Downloads/sunumsitesi/The_Three_Little_Pigs_Interactive.html'
s=open(f,encoding='utf-8').read()
def rep(old,new):
    global s
    n=s.count(old)
    if n!=1: sys.exit(f'expected 1, found {n}: {old[:90]}')
    s=s.replace(old,new)

# --- top bar: live page label, low-performance + fullscreen toggles, screen-reader announcer
rep('<span style="color:#637c85">/ 01</span></div><div class="navmeta"><span id="chapterName">The invitation</span><button class="tinybtn" id="noteToggle"',
    '<span style="color:#637c85" id="pageNo">/ 01</span></div><div class="navmeta"><span id="chapterName">The invitation</span>'
    '<button class="tinybtn" id="perfToggle" aria-pressed="false" title="Turns off decorative motion, shadows and background effects for slower displays. Story animations and the game keep working.">Low performance: OFF</button>'
    '<button class="tinybtn" id="fsToggle" aria-pressed="false" title="Full screen (F key)">Full screen</button>'
    '<button class="tinybtn" id="noteToggle"')
rep('</header>','</header><div id="announcer" class="sr-only" aria-live="polite"></div>')

# --- jury: undo last vote
rep('<button class="tinybtn" onclick="clearVotes()">↺ Reset votes</button>',
    '<div class="vote-tools"><button class="tinybtn" id="undoVote" onclick="undoVote()" disabled>↶ Undo last vote</button><button class="tinybtn" onclick="clearVotes()">↺ Reset votes</button></div>')
rep("let votes=[0,0,0];function vote(i){votes[i]++;renderVotes()}function clearVotes(){votes=[0,0,0];renderVotes()}function renderVotes(){",
    "let votes=[0,0,0],voteLog=[];function vote(i){votes[i]++;voteLog.push(i);renderVotes()}function undoVote(){if(!voteLog.length)return;votes[voteLog.pop()]--;renderVotes()}function clearVotes(){votes=[0,0,0];voteLog=[];renderVotes()}function renderVotes(){document.getElementById('undoVote').disabled=!voteLog.length;")

# --- house sits on the ground line instead of floating at top:36%; smaller left offset on phones
rep('.house{position:absolute;left:46%;top:36%;','.house{position:absolute;left:46%;bottom:57px;')
rep('.house{top:37%;scale:.86;transform-origin:bottom center}','.house{scale:.86;transform-origin:bottom center}')
rep('.house{left:39%;top:30%;scale:.66}','.house{left:31%;scale:.66}')

# --- navigation: page label, announce chapter, never leave focus inside a hidden page
rep("function go(n){if(n<0||n>=pages.length)return;currentPage=n;",
    "function go(n){if(n<0||n>=pages.length)return;const prev=pages[currentPage],ae=document.activeElement,focusLost=n!==currentPage&&prev&&ae&&prev.contains(ae);currentPage=n;")
rep("window.scrollTo({top:0,behavior:'instant'});}",
    "window.scrollTo({top:0,behavior:'instant'});document.getElementById('pageNo').textContent='/ '+String(n+1).padStart(2,'0');"
    "if(navReady){document.getElementById('announcer').textContent='Chapter '+(n+1)+' of '+pages.length+': '+pages[n].dataset.chapter}"
    "if(focusLost){const h=pages[n].querySelector('h1,h2');h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}")
rep("document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;",
    "document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;"
    "if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){toggleFullscreen()}"
    "if(currentPage===3&&e.key==='Backspace'){e.preventDefault();undoVote()}")

# --- low performance mode + fullscreen (plain ES2017; old smart-board browsers)
rep("let currentPage=0;",
"""let currentPage=0,navReady=false;
const perf={on:false,set(v,save){perf.on=!!v;document.documentElement.classList.toggle('lowperf',perf.on);const b=document.getElementById('perfToggle');b.setAttribute('aria-pressed',String(perf.on));b.textContent='Low performance: '+(perf.on?'ON':'OFF');if(save){try{localStorage.setItem('bft-lowperf',perf.on?'1':'0')}catch(e){}}}};
(function(){let v=false;const q=new URLSearchParams(location.search).get('lowperf');if(q==='1'||q==='0'){v=q==='1'}else{try{v=localStorage.getItem('bft-lowperf')==='1'}catch(e){}}perf.set(v,false);document.getElementById('perfToggle').addEventListener('click',()=>perf.set(!perf.on,true))})();
function fsActive(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function toggleFullscreen(){const d=document,el=d.documentElement;try{if(fsActive()){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const r=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(r&&r.catch)r.catch(()=>{})}}catch(e){}}
(function(){const b=document.getElementById('fsToggle'),sync=()=>{b.textContent=fsActive()?'Exit full screen':'Full screen';b.setAttribute('aria-pressed',String(fsActive()))};if(!(document.fullscreenEnabled||document.webkitFullscreenEnabled)){b.hidden=true}b.addEventListener('click',toggleFullscreen);document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync)})();""")
rep("go(0);\n</script>","go(0);navReady=true;\n</script>")
rep("wolfRig.play(safe,reduce);","wolfRig.play(safe,reduce,perf.on);")

# --- CSS for all of the above (appended last so it wins the cascade)
rep("</style>","""/* Round 2: controls, target sizes, low performance mode */
.sr-only{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
[tabindex="-1"]:focus{outline:none}
.navmeta{flex-wrap:wrap;justify-content:flex-end}.tinybtn[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
.progress{gap:0}.dot{position:relative;width:24px;height:24px;background:transparent;border-radius:6px}.dot::after{content:'';position:absolute;left:50%;top:50%;width:9px;height:9px;border-radius:99px;background:#65737a;transform:translate(-50%,-50%);transition:width .2s,background .2s}.dot.active{width:40px;background:transparent}.dot.active::after{width:32px;background:var(--gold)}.dot:hover::after{background:var(--muted)}.dot.active:hover::after{background:var(--gold)}
.vote-tools{display:flex;gap:8px;flex-wrap:wrap}
@media(max-width:650px){.bottombar{flex-wrap:wrap;gap:10px}.topbar{flex-wrap:wrap}.navmeta{gap:8px}#chapterName{flex-basis:100%;text-align:right}}
html.lowperf #particles,html.lowperf .gameview:before{display:none}
html.lowperf *,html.lowperf *::before,html.lowperf *::after{animation:none!important;transition:none!important}
html.lowperf .gameview .wolf,html.lowperf .gameview .pig,html.lowperf .house,html.lowperf .intro-animals,html.lowperf .woods,html.lowperf .intro-scene{filter:none!important}
html.lowperf .primary,html.lowperf .sun{box-shadow:none}
</style>""")
open(f,'w',encoding='utf-8').write(s)
print('step A ok',len(s.encode()))
