# V7 release fix: the quiz answer review must not push content under the fixed bottom bar at 1280x720.
# It now replaces the question area on demand ("Show answer review") inside the same card.
import sys
f='/home/macallan/Downloads/sunumsitesi/index.html';s=open(f,encoding='utf-8').read()
def rep(o,n,c=1):
    global s
    if s.count(o)!=c: sys.exit(f'expected {c}, found {s.count(o)}: {o[:90]}')
    s=s.replace(o,n)
rep('<button class="primary" id="qNext" onclick="nextQuestion()" style="display:none">Next question →</button><div class="quiz-review" id="quizReview" hidden></div>',
    '<div class="quiz-review" id="quizReview" hidden></div><button class="primary" id="qNext" onclick="nextQuestion()" style="display:none">Next question →</button><button class="outline" id="qReviewBtn" onclick="toggleQuizReview()" hidden>Show answer review</button>')
rep("function renderQuizReview(show){const r=document.getElementById('quizReview');if(!r)return;r.hidden=!show;if(!show){r.textContent='';return}",
    "function quizReviewMode(on){['qTitle','qOptions','qFeedback'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display=on?'none':''});const r=document.getElementById('quizReview'),b=document.getElementById('qReviewBtn');if(r)r.hidden=!on;if(b)b.textContent=on?'Hide answer review':'Show answer review'}\n"
    "function toggleQuizReview(){const r=document.getElementById('quizReview');quizReviewMode(!!(r&&r.hidden))}\n"
    "function renderQuizReview(show){const r=document.getElementById('quizReview'),b=document.getElementById('qReviewBtn');if(!r)return;quizReviewMode(false);if(b)b.hidden=!show;if(!show){r.textContent='';return}")
rep('/* === end V7 STORYBOOK LAYER === */','.quiz-review{margin-top:4px}.quiz-review ol{max-height:300px;overflow:auto;padding-right:8px}#qReviewBtn{margin-left:10px}\n/* === end V7 STORYBOOK LAYER === */')
open(f,'w',encoding='utf-8').write(s);print('quiz review fix applied',len(s.encode()))
