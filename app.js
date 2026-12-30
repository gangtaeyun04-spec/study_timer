const KEY='studyTimer1',$=s=>document.querySelector(s);
const colors=['#fb923c','#f472b6','#a78bfa','#fbbf24','#fb7185','#22d3ee','#34d399','#60a5fa'];
let D={goal:5,subs:['국어','수학','영어','전자기와 양자','통합과학','통합사회'].map((n,i)=>({id:'s'+i,n,c:colors[i]})),logs:[],exams:[],run:null};
try{D=JSON.parse(localStorage.getItem(KEY))||D}catch(e){}
let tab='timer',mode='day',cur=new Date(),month=new Date(),avg=7;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){alert('저장에 실패했어요. 메뉴에서 백업해 주세요.')}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hm=t=>new Date(t).toTimeString().slice(0,5);
const dur=ms=>{const m=Math.floor(ms/60000);return m<60?m+'분':Math.floor(m/60)+'시간 '+m%60+'분'};
const sub=id=>D.subs.find(s=>s.id===id)||D.old?.find(s=>s.id===id)||{n:'삭제한 과목',c:'#64748b'};
const all=()=>D.run?[...D.logs,{...D.run,e:Date.now(),live:1}]:D.logs;
// 기간에 걸친 부분만 잘라냄 (자정을 넘긴 공부 대비)
const clip=(a,b)=>all().map(l=>({...l,cs:Math.max(l.s,+a),ce:Math.min(l.e,+b)})).filter(l=>l.ce>l.cs).sort((x,y)=>x.cs-y.cs);
const sum=ls=>ls.reduce((t,l)=>t+l.ce-l.cs,0);
function bars(ls,div=1){const m={};ls.forEach(l=>m[l.sid]=(m[l.sid]||0)+(l.ce-l.cs)/div);const a=Object.entries(m).sort((x,y)=>y[1]-x[1]);
return a.map(([id,v])=>`<div class="row"><span class="grow">${esc(sub(id).n)}</span><span class="sub">${dur(v)}</span></div><div class="bar"><i style="width:${v/a[0][1]*100}%;background:${sub(id).c}"></i></div>`).join('')||'<p class="sub">타이머에서 과목을 눌러 공부를 시작해 보세요.</p>'}
function sheet(h){$('#box').innerHTML=h;$('#sheet').style.display='flex'}
const close=()=>{$('#sheet').style.display='none';render()};

function timer(){const t=day0(new Date()),ls=clip(t,add(t,1)),tot=sum(ls),p=Math.round(tot/(D.goal*36e5)*100),r=D.run;
return `<h1>오늘의 공부</h1><div class="big" id="t1">${clock(tot)}</div><p class="sub" style="text-align:center">목표 ${D.goal}시간 중 ${p}% 달성</p><div class="bar"><i style="width:${Math.min(p,100)}%;background:var(--b)"></i></div>
${r?`<div class="card" style="text-align:center;border-color:${sub(r.sid).c}"><b>${esc(sub(r.sid).n)} 공부 중</b><div class="big" id="t2">${clock(Date.now()-r.s)}</div><button class="pri" onclick="stop()">공부 종료</button></div>`:''}
<div class="card">${D.subs.map(s=>`<div class="item row" onclick="start('${s.id}')"><i class="dot" style="background:${s.c}"></i><b class="grow">${esc(s.n)}</b><span class="sub">${dur(sum(ls.filter(l=>l.sid===s.id)))}</span><span>${r?.sid===s.id?'⏸':'▶'}</span></div>`).join('')}</div>
<button style="width:100%" onclick="subjects()">✏️ 과목 편집</button>`}
const clock=ms=>[ms/36e5,ms/6e4%60,ms/1e3%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':');
function start(id){if(D.run?.sid===id)return stop();const prev=finish();D.run={id:Date.now(),sid:id,s:Date.now()};save();render();if(prev)memo(prev.id)}
function finish(){if(!D.run)return;const l={...D.run,e:Date.now(),memo:''};D.run=null;D.logs.push(l);save();return l}
function stop(){const l=finish();render();if(l)memo(l.id)}
function memo(id){const l=D.logs.find(x=>x.id===id);sheet(`<h2>${esc(sub(l.sid).n)} 메모</h2><p class="sub">${hm(l.s)}–${hm(l.e)}, ${dur(l.e-l.s)}</p><textarea id="m" rows="5" placeholder="예: 수학의 정석 32~47쪽&#10;3단원 / 강의 5강">${esc(l.memo)}</textarea><div class="row"><button class="grow" onclick="close_()">닫기</button><button class="pri grow" onclick="saveMemo(${id})">메모 저장</button></div>`)}
const close_=close;
function saveMemo(id){D.logs.find(x=>x.id===id).memo=$('#m').value.trim();save();close()}

const icon=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const ib=(label,d,fn,color='#94a3b8')=>`<button aria-label="${label}" style="background:none;padding:0;width:30px;height:36px;display:grid;place-items:center;flex:none;color:${color}" onclick="${fn}">${icon(d)}</button>`;
function subjects(){sheet(`<h2>과목 관리</h2><div class="row"><input id="n" placeholder="새로운 과목 이름 입력"><button class="pri" style="white-space:nowrap" onclick="addSub()">추가</button></div><p class="sub">색 동그라미를 누르면 색상을 바꿀 수 있어요.</p>${D.subs.map(s=>`<div class="item row" style="gap:4px;cursor:default"><button aria-label="색상 변경" onclick="pickColor('${s.id}')" style="width:26px;height:26px;padding:0;border-radius:50%;flex:none;margin-right:8px;background:${s.c}"></button><span class="grow">${esc(s.n)}</span>${ib('위로','M7 14l5-5 5 5',`orderSub('${s.id}',-1)`)}${ib('아래로','M7 10l5 5 5-5',`orderSub('${s.id}',1)`)}${ib('이름 수정','M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',`renameSub('${s.id}')`)}${ib('삭제','M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M10 11v5M14 11v5',`delSub('${s.id}')`,'#f87171')}</div>`).join('')}<button style="width:100%;margin-top:10px" onclick="close_()">완료</button>`)}
function pickColor(id){const s=sub(id),list=[...colors,'#ef4444','#a3e635','#2dd4bf','#818cf8','#e879f9','#a8a29e'];
sheet(`<h2>${esc(s.n)} 색상</h2><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">${list.map(c=>`<button aria-label="${c}" onclick="setColor('${id}','${c}')" style="aspect-ratio:1;padding:0;border-radius:50%;background:${c};${c===s.c?'outline:3px solid #fff;outline-offset:2px':''}"></button>`).join('')}</div><p class="sub">원하는 색 직접 고르기</p><input type="color" value="${s.c}" style="height:48px;padding:4px" onchange="setColor('${id}',this.value)"><button style="width:100%" onclick="subjects()">뒤로</button>`)}
function setColor(id,c){sub(id).c=c;save();subjects()}
function orderSub(id,n){const i=D.subs.findIndex(s=>s.id===id),j=i+n;if(j<0||j>=D.subs.length)return;[D.subs[i],D.subs[j]]=[D.subs[j],D.subs[i]];save();subjects()}
function addSub(){const n=$('#n').value.trim();if(!n)return;D.subs.push({id:'s'+Date.now(),n,c:colors[D.subs.length%8]});save();subjects()}
function renameSub(id){const s=sub(id),n=prompt('과목 이름',s.n)?.trim();if(n){s.n=n;save();subjects()}}
function delSub(id){if(D.run?.sid===id)return alert('공부 중인 과목은 종료 후 삭제해 주세요.');if(confirm('과목을 삭제할까요? 공부 기록은 남아요.')){(D.old||=[]).push(sub(id));D.subs=D.subs.filter(s=>s.id!==id);save();subjects()}}

function range(){let a=day0(cur),b;if(mode==='day')b=add(a,1);else if(mode==='week'){a=add(a,-((a.getDay()+6)%7));b=add(a,7)}else{a=new Date(a.getFullYear(),a.getMonth(),1);b=new Date(a.getFullYear(),a.getMonth()+1,1)}return[a,b]}
function move(n){cur=mode==='month'?new Date(cur.getFullYear(),cur.getMonth()+n,1):add(cur,n*(mode==='week'?7:1));render()}
function dial(ls,a){const pt=(t,r=100)=>{const g=(t-a)/864e5*2*Math.PI;return[130+r*Math.sin(g),130-r*Math.cos(g)]};
return `<svg viewBox="0 0 260 260" width="100%"><circle cx="130" cy="130" r="100" fill="#17233a" stroke="#334155" stroke-width="3"/>${ls.map(l=>`<path d="M130 130L${pt(l.cs)}A100 100 0 ${l.ce-l.cs>432e5?1:0} 1 ${pt(Math.min(l.ce,l.cs+86399e3))}Z" fill="${sub(l.sid).c}"/>`).join('')}${[...Array(24).keys()].map(h=>{const[x,y]=pt(+a+h*36e5,h%6?111:116);return h%3?'':`<text x="${x}" y="${y+4}" fill="#94a3b8" font-size="12" text-anchor="middle">${String(h).padStart(2,'0')}</text>`}).join('')}</svg>`}
// 주간·월간 통계
const css=document.createElement('style');
css.textContent='.cols{display:flex;align-items:flex-end;gap:8px;height:170px;text-align:center}.cols div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%}.cols i{display:block;margin:4px auto;width:70%;border-radius:8px;background:linear-gradient(#34d399,#059669)}.cols small{color:#94a3b8;font-size:11px}.heat{display:grid;grid-template-columns:52px repeat(7,1fr);gap:3px;font-size:12px;text-align:center;color:#94a3b8}.heat i{height:20px;border-radius:4px}.grass{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center;font-size:11px;color:#94a3b8}.grass i{display:block;aspect-ratio:1;border-radius:8px}';
document.head.append(css);
const shade=['#222c44','#1c3d2c','#14532d','#059669','#34d399'];
const hours=ms=>(ms/36e5).toFixed(1)+'시간';
const dayAvg=(a,b)=>{let n=0,t=0;for(let d=a;d<b;d=add(d,1)){const v=sum(clip(d,add(d,1)));if(v){n++;t+=v}}return n?t/n:0};
const cols=list=>{const max=Math.max(1,...list.map(x=>x[1]));return `<div class="cols">${list.map(([n,v])=>`<div><small>${v?(v/36e5).toFixed(1):''}</small><i style="height:${v/max*120}px"></i><small>${n}</small></div>`).join('')}</div>`};
function period(a,b){const week=mode==='week',pa=week?add(a,-7):new Date(a.getFullYear(),a.getMonth()-1,1),days=[];
for(let d=a;d<b;d=add(d,1))days.push({d,v:sum(clip(d,add(d,1)))});
const top=`<div class="tri">${[['총 시간',hours(sum(clip(a,b)))],[week?'일평균':'이번 달 일평균',hours(dayAvg(a,b))],[week?'지난주 일평균':'지난달 일평균',hours(dayAvg(pa,a))]].map(x=>`<div class="card"><span class="sub">${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`;
if(week){const heat=[...Array(8).keys()].map(i=>`<span>${i*3}~${i*3+3}시</span>`+days.map(({d})=>{const at=h=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),h),v=sum(clip(at(i*3),at(i*3+3)))/36e5;return `<i style="background:${shade[!v?0:v<1?2:v<2?3:4]}"></i>`}).join('')).join('');
return top+`<div class="card"><h2>주간 통계</h2>${cols(days.map(x=>['일월화수목금토'[x.d.getDay()],x.v]))}</div><div class="card"><h2>공부한 시간대</h2><div class="heat"><span></span>${[...'월화수목금토일'].map(w=>`<span>${w}</span>`).join('')}${heat}</div><p class="sub">색이 밝을수록 오래 공부한 시간대예요.</p></div>`}
const off=(a.getDay()+6)%7,weeks=Array(Math.ceil((off+days.length)/7)).fill(0);
days.forEach((x,i)=>weeks[Math.floor((off+i)/7)]+=x.v);
return top+`<div class="card"><h2>주차별 총 공부량</h2>${cols(weeks.map((v,i)=>[i+1+'주차',v]))}</div><div class="card"><h2>일별 공부 달력</h2><p class="sub">${['0h','~3h','~6h','~9h','9h+'].map((n,i)=>`<span style="color:${shade[i]}">■</span> ${n}`).join('&nbsp; ')}</p><div class="grass">${[...'일월화수목금토'].map(w=>`<span>${w}</span>`).join('')}${'<span></span>'.repeat(a.getDay())}${days.map(x=>`<span><i style="background:${shade[x.v?Math.min(4,Math.ceil(x.v/108e5)):0]}"></i>${x.d.getDate()}</span>`).join('')}</div></div>`}
function label(a){if(mode==='day')return ymd(a)+' ('+'일월화수목금토'[a.getDay()]+')';if(mode==='month')return a.getFullYear()+'년 '+(a.getMonth()+1)+'월';const t=add(a,3);return t.getFullYear()+'년 '+(t.getMonth()+1)+'월 '+Math.ceil(t.getDate()/7)+'주차'}

function stats(){const[a,b]=range(),ls=clip(a,b),len=b-a,pa=mode==='month'?new Date(a.getFullYear(),a.getMonth()-1,1):new Date(a-len);
const rest=ls.slice(1).map((l,i)=>l.cs-ls[i].ce).filter(g=>g>=6e4);
return `<div class="row tabs">${[['day','일간'],['week','주간'],['month','월간']].map(([k,n])=>`<button class="${mode===k?'on':''}" onclick="mode='${k}';render()">${n}</button>`).join('')}</div>
<div class="row tabs"><button onclick="move(-1)">‹</button><b>${label(a)}</b><button onclick="move(1)">›</button></div>
${mode!=='day'?period(a,b):`<div class="tri">${[['총 시간',dur(sum(ls))],['공부 횟수',ls.length+'회'],['전날',dur(sum(clip(pa,a)))]].map(x=>`<div class="card"><span class="sub">${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`}
<div class="card"><h2>과목별 공부 시간</h2>${bars(ls)}</div>
${mode==='day'?`<div class="card"><h2>하루 공부 시간표</h2>${dial(ls,a)}</div><div class="card"><h2>공부 기록</h2><p class="sub">휴식 ${rest.length}회, ${dur(rest.reduce((x,y)=>x+y,0))}</p>${ls.map(l=>`<div class="item" onclick="${l.live?'':`memo(${l.id})`}"><div class="row"><i class="dot" style="background:${sub(l.sid).c}"></i><div class="grow"><b>${esc(sub(l.sid).n)}</b><div class="sub">${hm(l.s)}–${l.live?'공부 중':hm(l.e)}</div></div><span>${dur(l.ce-l.cs)}</span>${l.live?'':`<button onclick="event.stopPropagation();editLog(${l.id})">수정</button>`}</div>${l.live?'':`<div class="memo">${esc(l.memo)||'+ 공부한 내용 메모하기'}</div>`}</div>`).join('')}<button style="width:100%" onclick="editLog()">+ 누락된 기록 추가</button></div>`:''}`}
function editLog(id){const l=D.logs.find(x=>x.id===id),base=day0(cur);
sheet(`<h2>${l?'기록 수정':'기록 추가'}</h2><select id="ls">${D.subs.map(s=>`<option value="${s.id}" ${l?.sid===s.id?'selected':''}>${esc(s.n)}</option>`).join('')}</select><input id="ld" type="date" value="${ymd(l?new Date(l.s):base)}"><input id="la" type="time" value="${l?hm(l.s):''}"><input id="lb" type="time" value="${l?hm(l.e):''}"><div class="row"><button class="grow" onclick="close_()">취소</button>${l?`<button onclick="delLog(${id})">삭제</button>`:''}<button class="pri grow" onclick="putLog(${id||0})">저장</button></div>`)}
function putLog(id){const d=$('#ld').value,a=$('#la').value,b=$('#lb').value;if(!d||!a||!b||!$('#ls').value||a===b)return alert('과목, 날짜, 시작·종료 시간을 확인해 주세요.');
let s=+new Date(d+'T'+a),e=+new Date(d+'T'+b);if(e<s)e+=864e5;if(e>Date.now())return alert('아직 지나지 않은 시간이에요.');
let l=D.logs.find(x=>x.id===id);if(!l)D.logs.push(l={id:Date.now(),memo:''});Object.assign(l,{sid:$('#ls').value,s,e});save();close()}
function delLog(id){if(confirm('이 기록을 삭제할까요?')){D.logs=D.logs.filter(x=>x.id!==id);save();close()}}

const TIERS=[[0,'책상 위의 먼지 한 톨|연필 뚜껑 여는 중|첫 페이지 앞에서'],[3,'책상에 뿌린 씨앗|작심삼일 돌파|의자와 친해지는 중'],[6,'싹트는 씨앗|흙을 뚫고 나온 싹|시동이 걸렸어요'],[9,'꾸준한 새싹|물 먹은 새싹|하루하루 초록초록'],[12,'푸른 잎사귀|햇살 받는 잎사귀|두 번째 잎이 났어요'],[15,'어린 나무|보름을 채운 나무|뿌리 내리는 중'],[18,'쑥쑥 크는 나무|키가 한 뼘 자랐어요|가지를 뻗는 중'],[21,'단단한 나무|습관이 싹튼 3주|바람에도 거뜬'],[24,'흔들림 없는 루틴|알람보다 정확한 사람|오늘도 그 자리에'],[27,'습관의 완성|한 달이 코앞|몸이 먼저 책상으로'],[30,'책상의 주인|한 달을 해낸 사람|의자가 알아보는 사람|필통의 지휘관|문제집 정복자'],[35,'끈기의 아이콘|지칠 줄 모르는 연필|꾸준함이 무기|오답노트의 친구|포기를 모르는 사람'],[40,'몰입의 고수|시간을 잊은 사람|집중력 충전 완료|고요한 열정|페이지를 넘기는 바람'],[45,'도서관의 수호자|책장의 파수꾼|밑줄의 장인|지식 수집가|새벽별의 친구'],[50,'책상의 전설|오십일의 기적|살아있는 루틴|기록을 쓰는 사람|끝까지 해낸 사람'],[60,'전설의 두 번째 장|두 달째 빛나는 전설|전설은 계속된다|손끝에 밴 습관|깊어지는 실력'],[70,'전설 속의 집중력|소음도 비켜 가는 전설|한 우물의 깊이|빈틈없는 흐름|눈빛이 달라진 사람'],[80,'흔들리지 않는 전설|태풍에도 책상 앞|단단해진 마음|여든 날의 무게|꾸준함의 증인'],[90,'신화를 앞둔 전설|백일이 보여요|마지막 고개|정상 바로 아래|거의 다 왔어요'],[100,'책상의 신화|백일의 주인공|전설을 넘은 사람|백 번의 약속|이름이 곧 꾸준함']];
const IDLE=[[11,'처음부터 다시여도 괜찮아요|책이 당신을 기억해요|오늘 10분이면 새 출발|돌아올 자리는 그대로|첫 장부터 가볍게|다시 온 것만으로 충분해요|새 마음으로 한 페이지'],[4,'책상에 먼지가 쌓여요|연필이 잠들었어요|의자가 외로워해요|새싹이 물을 기다려요|한 문제만 풀어볼까요|책갈피가 길을 잃겠어요|타이머가 기다리다 졸아요'],[1,'잠깐 쉬는 중인가요?|책갈피가 그대로예요|타이머가 심심해해요|다시 켤 시간이에요|5분만 앉아볼까요|충전은 다 됐나요?|오늘은 살짝 펼쳐볼까요']];
// 날짜마다 다음 문구로 넘어감. 하루 이상 통째로 쉬면 휴식 문구(오늘은 제외하고 셈)
function phrase(best,keys){const t=day0(new Date()),n=Math.round((t-new Date(2026,0,1))/864e5),last=[...keys].sort().pop(),gap=last?Math.round((t-new Date(last+'T00:00'))/864e5):0;
const list=(gap>1?IDLE.find(x=>gap-1>=x[0]):[...TIERS].reverse().find(x=>best>=x[0]))[1].split('|');return list[Math.abs(n)%list.length]}

function report(){const ls=all(),days={},slot=Array(8).fill(0);
ls.forEach(l=>{for(let t=l.s;t<l.e;){const d=new Date(t),next=Math.min(l.e,+new Date(d.getFullYear(),d.getMonth(),d.getDate(),(Math.floor(d.getHours()/3)+1)*3));days[ymd(d)]=(days[ymd(d)]||0)+next-t;slot[Math.floor(d.getHours()/3)]+=next-t;t=next}});
let best=0,run=0,prev;Object.keys(days).sort().forEach(k=>{const d=new Date(k+'T00:00');run=prev&&ymd(add(prev,1))===k?run+1:1;prev=d;best=Math.max(best,run)});
const top=Object.entries(days).sort((a,b)=>b[1]-a[1])[0],i=slot.indexOf(Math.max(...slot)),total=ls.reduce((t,l)=>t+l.e-l.s,0);
const periods=new Set(Object.keys(days).map(k=>{const d=new Date(k+'T00:00');return avg===7?ymd(add(d,-((d.getDay()+6)%7))):k.slice(0,7)})).size||1;
const title=phrase(best,Object.keys(days));
return `<h1>종합 리포트</h1><div class="card"><span class="sub">전체 누적 공부시간</span><div class="big on">${dur(total)}</div></div>
<div class="card">🔥 최장 공부기간 <h2>${best}일 연속</h2><span class="sub">${title}</span></div>
<div class="card">🕒 주 공부시간대<h2>${total?String(i*3).padStart(2,'0')+':00 - '+String(i*3+3).padStart(2,'0')+':00':'기록 없음'}</h2>⭐ 최대 공부 (1일)<h2>${top?dur(top[1]):'0분'}</h2><span class="sub">${top?top[0]:''}</span></div>
<div class="card"><h2>과목별 평균 공부시간</h2><div class="row tabs"><button class="${avg===7?'on':''}" onclick="avg=7;render()">주별</button><button class="${avg===30?'on':''}" onclick="avg=30;render()">월별</button></div>${bars(ls.map(l=>({...l,cs:l.s,ce:l.e})),periods)}</div>`}

function calendar(){const y=month.getFullYear(),m=month.getMonth(),n=new Date(y,m+1,0).getDate();
return `<div class="row tabs"><button onclick="month=new Date(${y},${m-1});render()">‹</button><h2 style="margin:0">${y}년 ${m+1}월</h2><button onclick="month=new Date(${y},${m+1});render()">›</button></div><p class="sub">날짜를 눌러 시험 일정과 성적을 등록해 보세요.</p>
<div class="card cal">${[...'일월화수목금토'].map(w=>`<span class="sub">${w}</span>`).join('')}${'<span></span>'.repeat(new Date(y,m,1).getDay())}${[...Array(n).keys()].map(i=>{const k=ymd(new Date(y,m,i+1));return `<button class="${k===ymd(new Date())?'today':''}" onclick="exam('${k}')">${i+1}<br>${D.exams.some(e=>e.d===k)?'📌':'&nbsp;'}</button>`}).join('')}</div>
${D.exams.filter(e=>e.d.startsWith(ymd(month).slice(0,7))).sort((a,b)=>a.d.localeCompare(b.d)).map(e=>`<div class="card row" onclick="exam('${e.d}',${e.id})"><span class="grow">${esc(e.n)}<br><span class="sub">${e.d}</span></span><b>${esc(e.score)}</b></div>`).join('')}`}
function exam(d,id){const e=D.exams.find(x=>x.id===id)||{};sheet(`<h2>${d} 시험</h2><input id="en" placeholder="시험 이름" value="${esc(e.n)}"><input id="es" placeholder="점수 또는 등급 (시험 후 입력)" value="${esc(e.score)}"><div class="row"><button class="grow" onclick="close_()">닫기</button>${id?`<button onclick="D.exams=D.exams.filter(x=>x.id!==${id});save();close_()">삭제</button>`:''}<button class="pri grow" onclick="putExam('${d}',${id||0})">저장</button></div>`)}
function putExam(d,id){const n=$('#en').value.trim();if(!n)return;let e=D.exams.find(x=>x.id===id);if(!e)D.exams.push(e={id:Date.now(),d});e.n=n;e.score=$('#es').value;save();close()}

function menu(){sheet(`<h2>설정</h2><label>하루 목표 (시간)<input id="g" type="number" min="1" max="24" value="${D.goal}"></label><button class="pri" onclick="D.goal=Math.max(1,+$('#g').value||5);save();close_()">목표 저장</button><h2 style="margin-top:20px">기록 백업</h2><button onclick="backup()">파일로 내보내기</button><p class="sub">백업 파일 불러오기</p><input type="file" accept=".json" onchange="restore(this.files[0])"><button onclick="close_()">닫기</button>`)}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)]));a.download='study-backup-'+ymd(new Date())+'.json';a.click()}
async function restore(f){try{const x=JSON.parse(await f.text());if(!Array.isArray(x.logs)||!Array.isArray(x.subs))throw 0;if(confirm('지금 기록을 백업 내용으로 바꿀까요?')){D=x;save();close()}}catch(e){alert('백업 파일을 읽을 수 없어요.')}}

function render(){$('#app').innerHTML=`<button id="menu" onclick="menu()">☰</button>`+{timer,stats,report,calendar}[tab]();
$('#nav').innerHTML=[['timer','⏱<br>타이머'],['stats','📊<br>통계'],['report','📄<br>리포트'],['calendar','📅<br>캘린더']].map(([k,n])=>`<button class="${tab===k?'on':''}" onclick="tab='${k}';render()">${n}</button>`).join('')}
render();
setInterval(()=>{if(D.run&&tab==='timer'&&$('#t2')){const t=day0(new Date());$('#t1').textContent=clock(sum(clip(t,add(t,1))));$('#t2').textContent=clock(Date.now()-D.run.s)}},1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
