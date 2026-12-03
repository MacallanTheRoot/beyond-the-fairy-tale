# V7 content + contrast fixes: learning goal, evidence key, closing question, quiz answer review; paper contrast.
# New sentences are labelled as goals/keys/questions; no new claims about the texts. Exact-match patching.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html'
s=open(f,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count}, found {n}: {old[:100]}')
    s=s.replace(old,new)
rep('<p class="lede">Is this really just a story about hard work — or does the way we tell it change what children learn?</p>',
    '<p class="lede">Is this really just a story about hard work — or does the way we tell it change what children learn?</p>'
    '<p class="learning-goal"><b>Learning goal</b><br>Explain how a storyteller\'s choices about danger, punishment and rescue change the moral a reader takes from the tale, and tell what a text says apart from how we interpret it.</p>')
rep('<details class="detailbox">','<p class="evidence-key" aria-label="How to read this page"><span class="k-text">Printed page: what each version says</span><span class="k-note">Pencil note: our interpretation</span></p><details class="detailbox">')
rep('<p class="micro" style="margin-top:15px">Offline-ready · Static HTML and local assets · No runtime downloads.</p>',
    '<div class="insight closing-note"><b>Closing question:</b> Which version would you read to a young child, and what would you want them to learn from it?</div>'
    '<p class="micro" style="margin-top:15px">Offline-ready · Static HTML and local assets · No runtime downloads.</p>')
rep('<button class="primary" id="qNext" onclick="nextQuestion()" style="display:none">Next question →</button>',
    '<button class="primary" id="qNext" onclick="nextQuestion()" style="display:none">Next question →</button><div class="quiz-review" id="quizReview" hidden></div>')
# answer review after the fifth answer (built from the existing questions/explanations)
rep("function answer(i){if(answered)return;answered=true;",
    "function renderQuizReview(show){const r=document.getElementById('quizReview');if(!r)return;r.hidden=!show;if(!show){r.textContent='';return}"
    "r.innerHTML='<h4>Answer review</h4><ol>'+questions.map(q=>'<li>'+q.q+' <b>'+q.choices[q.correct]+'</b> '+q.why+'</li>').join('')+'</ol>'}\n"
    "function answer(i){if(answered)return;answered=true;")
rep("document.getElementById('qNext').style.display='inline-flex'","document.getElementById('qNext').style.display='inline-flex';if(qi===questions.length-1)renderQuizReview(true)")
rep("function resetQuiz(){qi=0;team=0;scores=[0,0];answered=false;","function resetQuiz(){qi=0;team=0;scores=[0,0];answered=false;renderQuizReview(false);")
# contrast fixes found by tests/contrast-audit.cjs
rep('/* === end V7 STORYBOOK LAYER === */',
    '.game-panel .status,.game-panel .micro,.jury-results .jury-prompt,.quiz-card .small-tag,#qCounter{color:var(--sb-ink2)}\n'
    '.material small{color:var(--sb-ink2)}\n'
    '.logo #pageNo,#chapterName{color:#aab4b7!important}\n'
    '/* === end V7 STORYBOOK LAYER === */')
open(f,'w',encoding='utf-8').write(s)
print('V7 content applied',len(s.encode()))
