/* 유니박스 직접 해 보기. 외부 요청과 저장 없이 브라우저 안에서만 동작합니다. */
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- 고칠 일이 있으면 여기부터: 상태 이름, 색, 뜻 (이름과 dot 색은 실제 유니박스 기준) ---------- */
const STATUS={
  lead:{t:'잠재 고객',dot:'#c4b5fd',bg:'#f1f3f5',fg:'#444',d:'아직 반응 전'},
  hot:{t:'관심 있음',dot:'#93c5fd',bg:'#fff3cf',fg:'#8a4b00',d:'먼저 답장할 바이어'},
  meet:{t:'미팅',dot:'#3b82f6',bg:'#fff8d6',fg:'#7a5200',d:'미팅 일정을 잡아 가는 중'},
  nego:{t:'협상',dot:'#1d4ed8',bg:'#e0f1ff',fg:'#0b558f',d:'조건을 조율하는 중'},
  won:{t:'성사',dot:'#10b981',bg:'#dcf8e6',fg:'#0b6b37',d:'거래가 이루어짐'},
  check:{t:'확인 필요',dot:'#94a3b8',bg:'#e9edf2',fg:'#3d4a5c',d:'직접 열어 내용을 확인할 대화'}
};
const CAMPAIGNS=['[261201] OO기업 A','[261201] OO기업 B','[261201] OO기업 C'];
const LINKS={app:'https://app.deepsales.com/app/unibox',help:'https://help.deepsales.com/#c06'};

/* ---------- 예시 대화 (모두 가상) ----------
   SEQ: 캠페인 A, B, C가 차례로 보내는 메일 [제목, 본문]. 회사와 내용은 지어낸 것입니다.
   {n}은 바이어 이름, [[ ]]는 링크 모양으로만 보입니다. */
const SEQ=[
  [['{n}, stackable storage for small kitchens',`OO Company is a Korean maker of stackable kitchen storage for small homes.

If your shoppers want to fit more into one cabinet, this line is built for that.
All 12 sizes share the same lid and stack in any order, so the display stays tidy as items sell.
Each piece is BPA-free and dishwasher safe, and comes in retail-ready packaging.
If this could fit your stores, just reply and I'll send the wholesale line sheet.`],
   ['{n}, mixed sizes in one carton',`A new line is easier to test when you don't have to fill a shelf with one size.

You can mix sizes and colors in the same carton, and every piece carries its own barcode.
The packs fit a standard 12-inch shelf, so there is no need for a special display.
Private label sleeves are also available if you'd rather sell under your own name.
Preview before we talk? [[Take a closer look at the full lineup here]]`],
   ['{n}, already on shelves in 12 countries',`One thing I left out: our storage line is sold in 12 countries, including Japan and Australia.

Retail partners can use our product photos and short videos for free.
Open to a 15-minute call next week?`]],
  [['{n}, storage your retailers can reorder by size',`OO Company is a Korean maker of stackable kitchen storage for wholesale and retail.

A line is easier to carry when your retailers can reorder one size instead of a full set.
All 12 sizes are packed individually and share one lid, so a broken set doesn't sit in your warehouse.
The full range is tested for food contact use in the EU.
If this could suit your accounts, just reply and I'll send the catalog and wholesale price list.`]],
  [['{n}, a 6-piece set in one small box',`OO Company is a Korean maker of stackable kitchen storage for online home stores.

Shipping size often decides whether a storage item is worth listing.
Our pieces nest inside each other, so a 6-piece set ships in one small box.
Product photos, size charts and short videos are ready for your product pages.
If this could fit your store, just reply and I'll send the line sheet with box sizes.`],
   ['{n}, fewer returns over the wrong size',`Returns on kitchen storage often come down to size.

Our size chart shows what fits in each container, from a bag of rice to a box of pasta.
Replacement lids are sold separately, so one broken lid doesn't mean a full return.
Want to see the sets first? [[See all sets and box sizes here]]`],
   ['{n}, your logo on the sleeve',`One more detail: we can print your logo on the box sleeve.

Your customers would see your brand first when they open the box.
Open to a 15-minute call next week?`]]
];
const SIGN='\n\nBest,\nGildong Hong\nOO Company';
/* 캠페인 c의 메일을 보낸 날짜 순서대로 만듭니다 */
const seq=(c,n,...w)=>w.map((when,i)=>({out:1,when,s:SEQ[c][i][0].replace('{n}',n),b:`Dear ${n},\n\n${SEQ[c][i][1]}${SIGN}`}));
const people=()=>[
  {id:'emma',name:'Emma Carter',mail:'emma@example.com',camp:0,st:'hot',unread:true,when:'12월 15일',msgs:[
    ...seq(0,'Emma','12월 9일 오전 10:07','12월 11일 오전 9:11','12월 14일 오전 9:32'),
    {when:'12월 15일 오후 2:33',b:`Hi Gildong,

Thanks for the details. The stackable line looks like a good fit for our stores.
What is your MOQ, and what is the lead time for a first order?
Could you also send us a sample before we decide?

Best regards,
Emma Carter`}]},
  {id:'noah',name:'Noah Fischer',mail:'noah@example.com',camp:1,st:'hot',unread:true,when:'12월 14일',msgs:[
    ...seq(1,'Noah','12월 11일 오전 9:30'),
    {when:'12월 14일 오후 5:20',b:`Hi Gildong,

This looks interesting. Several of our retailers have been asking for stackable storage.
Could you send your catalog and wholesale price list?

Kind regards,
Noah Fischer`}]},
  {id:'liam',name:'Liam Novak',mail:'liam@example.com',camp:2,st:'meet',unread:true,when:'12월 14일',msgs:[
    ...seq(2,'Liam','12월 7일 오전 9:00','12월 9일 오전 9:04','12월 11일 오전 9:02'),
    {when:'12월 14일 오전 11:02',b:`Hi Gildong,

Tuesday works for us. Morning is better on our side.
Please send an invite, and include the box sizes if you can.

Thanks,
Liam Novak`}]},
  {id:'oliver',name:'Oliver Grant',mail:'oliver@example.com',camp:0,st:'nego',when:'12월 11일',msgs:[
    ...seq(0,'Oliver','12월 4일 오전 10:12'),
    {when:'12월 7일 오후 4:26',b:`Hi Gildong,

We would like to try this in a few stores.
Please send your terms for a first order.

Oliver Grant`},
    {out:1,when:'12월 10일 오후 3:15',s:'Terms for the first order',b:`Dear Oliver,

Thank you for your interest. Here are our terms for a first order.

MOQ: 300 units, sizes can be mixed
Lead time: 4 weeks after the deposit
Price basis: FOB Busan
Payment: 30% deposit, balance before shipment

If anything needs to change on your side, please let me know.${SIGN}`},
    {when:'12월 11일 오전 8:40',b:`Hi Gildong,

Thanks for sending these over.
We are reviewing the terms with our finance team and will get back to you this week.

Oliver Grant`}]},
  {id:'sofia',name:'Sofia Marin',mail:'sofia@example.com',camp:1,st:'lead',when:'12월 11일',msgs:seq(1,'Sofia','12월 11일 오전 9:00')},
  {id:'ava',name:'Ava Bennett',mail:'ava@example.com',camp:0,st:'lead',when:'12월 11일',msgs:seq(0,'Ava','12월 9일 오전 9:10','12월 11일 오전 9:14')},
  {id:'lucas',name:'Lucas Meyer',mail:'lucas@example.com',camp:2,st:'lead',when:'12월 11일',msgs:seq(2,'Lucas','12월 7일 오전 9:05','12월 9일 오전 9:08','12월 11일 오전 9:05')},
  {id:'mia',name:'Mia Laurent',mail:'mia@example.com',camp:1,st:'check',unread:true,when:'12월 10일',msgs:[
    ...seq(1,'Mia','12월 9일 오전 9:30'),
    {when:'12월 10일 오후 1:12',b:`Hello,

Thank you for your email. I no longer handle this category.
I have passed your message to my colleague.

Mia Laurent`}]}
].map(p=>{let s='';p.msgs.forEach(m=>{if(m.s)s=m.s;else m.s='Re: '+s});p.sub=p.msgs.at(-1).s;return p});   // 바이어 답장의 제목은 바로 앞 메일 제목에 Re:를 붙입니다
const TONES={
  '전문적':'Dear Emma,<br><br>Thank you for your reply and your interest in our stackable line.<br>For a first order, our MOQ is <mark data-m="moq">500 units</mark> and the lead time is <mark data-m="lead">4 weeks</mark>.<br><br>Could you let me know which sizes would suit your stores best?<br>I will prepare a mixed carton proposal based on your answer.<br><br>Best regards,<br>Gildong Hong',
  '친근함':'Hi Emma,<br><br>Great to hear from you, and I am glad the stackable line caught your eye!<br>We can start with <mark data-m="moq">500 units</mark>, and a first order usually takes about <mark data-m="lead">4 weeks</mark>.<br><br>Which sizes do you think would work best in your stores?<br>I would be happy to put together a mixed carton for you.<br><br>Warm regards,<br>Gildong Hong',
  '직접적':'Hi Emma,<br><br>MOQ: <mark data-m="moq">500 units</mark>.<br>Lead time: <mark data-m="lead">4 weeks</mark>.<br><br>Which sizes do you need? I will send a mixed carton proposal.<br><br>Gildong Hong'
};
/* 자유 연습: 바이어마다 답장에 담아 볼 내용과 AI 초안 [보통, 직접적] */
const TOPIC={
  emma:['최소 주문 수량','첫 주문 납기','샘플 발송'],noah:['카탈로그','가격표'],liam:['화요일 미팅 시간','미팅 초대'],
  oliver:['조건에 대해 궁금한 점이 있는지','다음에 연락할 때'],mia:['담당자 연락처','담당자에게 전할 자료'],
  ava:['어떤 제품인지 한 줄 소개','보내 줄 수 있는 자료'],lucas:['온라인 매장에 좋은 점','보내 줄 수 있는 자료'],sofia:['어떤 제품인지 한 줄 소개','도매 고객에게 좋은 점']
};
const DRAFT={
  noah:['Thank you for your interest in our storage line.<br>I will send our catalog and wholesale price list. Prices start at <mark>USD 4.20 per unit</mark>.<br><br>Which sizes do your retailers ask for most? I can mark the best matches in the catalog.','Catalog and price list to follow. Prices start at <mark>USD 4.20 per unit</mark>.<br><br>Which sizes do your retailers ask for most?'],
  liam:['Thank you for getting back to me. Tuesday morning works well for us too.<br>Would <mark>10:00 a.m. your time</mark> suit you?<br><br>I will send an invite once you confirm, along with the box sizes for each set.','Tuesday at <mark>10:00 a.m. your time</mark>?<br><br>I will send an invite and the box sizes once you confirm.'],
  oliver:['Thank you for the update.<br>If your finance team has any questions about the terms, I am happy to answer them.<br><br>I will check in again <mark>next Monday</mark>.','Thanks for the update. Any questions on the terms?<br><br>I will check in <mark>next Monday</mark>.'],
  mia:['Thank you for passing this on.<br>Could you share your colleague\'s name and email address?<br><br>I would be happy to send our catalog to them directly.','Thanks for passing this on.<br><br>Could you share your colleague\'s name and email address?']
};
const SAMPLE='We can also send you a sample before you order.';

/* ---------- 유니박스 번호 1~9 (간편가이드 2쪽) ---------- */
const NUM=[
  ['왼쪽 메뉴 유니박스','누르면 이 화면이 열립니다.'],
  ['캠페인 목록','캠페인을 누르면 그 캠페인의 대화만 보입니다. 숫자는 대화 수입니다.'],
  ['연락처 검색','바이어 이름이나 이메일 일부만 넣어도 찾아집니다.'],
  ['전체, 승인, 읽지 않음','읽지 않음을 누르면 아직 안 읽은 답장만 보입니다.'],
  ['대화 목록과 상태 표시','바이어마다 상태가 붙습니다. 셀리가 답장을 읽고 자동으로 붙입니다.'],
  ['상태, 정렬, 정리 버튼','오래된 순과 최신 순으로 메일 순서를 바꾸고, 별표, 읽지 않음 표시, 보관, 삭제를 할 수 있습니다.'],
  ['주고받은 메일','발신은 우리가 보낸 메일, 수신은 바이어 답장입니다. 화살표를 누르면 펼쳐집니다.'],
  ['답장 버튼','팔로업 메일 작성하기, 답장, 전체 답장, 전달이 있습니다. 바이어 답장이 아직 없는 대화에서는 답장과 AI 답장 생성이 눌리지 않습니다.'],
  ['AI 답장 생성','답장이 어려울 때 셀리가 쓴 초안을 참고할 수 있습니다. 말투는 전문적, 친근함, 직접적 중에서 고릅니다.']
];

/* ---------- 연습 화면의 현재 값 ---------- */
let S;
const fresh=o=>({page:'box',camp:-1,box:'Mail',cat:'',q:'',tab:'전체',open:'',exp:{},newest:false,star:{},col:{},ed:null,draft:'',tone:'',menu:false,chk:{},nums:false,num:0,seen:{},pane:'list',P:people(),...o});
const P=id=>S.P.find(p=>p.id===id);
const read=id=>{P(id).unread=false};
const emma=o=>{S=fresh({open:'emma',pane:'conv',exp:{'emma-3':1},...o});read('emma')};

/* ---------- 따라 하기 ----------
   init: 바로 이 연습으로 올 때의 화면. keep: 앞 연습에서 이어서 진행. ok: 완료 조건. no: 다른 것을 눌렀을 때 안내 */
const CH=['답장 확인하고 답하기','유니박스 화면 익히기','매일 하는 순서, 혼자 해 보기'];
const M=[
 {c:0,t:'알림 메일을 엽니다',d:'<b>[딥세일즈]</b>로 시작하는 메일을 누르세요.',
  r:'바이어가 답장하면 가입한 이메일로 알림이 옵니다.',
  init(){S=fresh({page:'inbox'})},hl:'[data-a="mail:emma"]',ok:(a,v)=>a==='mail'&&v==='emma',
  no:(a,v)=>a==='mail'&&(v==='liam'?'이것도 알림 메일입니다. 이번에는 관심을 보인 바이어의 메일을 열어 보세요.':'알림 메일이 아닙니다. 제목이 [딥세일즈]로 시작하는 메일을 찾아보세요.')},
 {c:0,keep:1,t:'[답장 확인하기]를 누릅니다',d:'메일 안의 <b>검은 버튼</b>을 누르세요.',
  r:'그 바이어와의 대화가 바로 열렸습니다.',
  init(){S=fresh({page:'notice'})},hl:'[data-a="goto"]',ok:a=>a==='goto'},
 {c:0,keep:1,t:'주고받은 메일을 봅니다',d:'접혀 있는 <b>발신</b> 메일을 눌러 펼치세요.',
  r:'발신은 우리가 보낸 메일, 수신은 바이어 답장입니다.',
  init(){emma()},hl:'[data-a="exp:emma-0"]',ok:(a,v)=>a==='exp'&&v!=='emma-3'},
 {c:0,keep:1,t:'[답장]을 누릅니다',d:'대화 아래쪽의 <b>[답장]</b>을 누르세요.',
  r:'이 칸에 답장을 직접 씁니다.',
  init(){emma()},hl:'[data-a="reply:답장"]',ok:(a,v)=>a==='reply'&&v==='답장',
  no:a=>a==='reply'&&'이번에는 [답장]을 눌러 보세요.'},
 {c:0,keep:1,t:'어려우면 AI 초안을 봅니다',d:'<b>[AI 답장 생성]</b>을 누르고 말투를 고르세요.',
  r:'초안은 참고용입니다. 그대로 보내지 마세요.',
  init(){emma({ed:'답장'})},hl:()=>S.menu?'.tones':'[data-a="ai"]',ok:a=>a==='tone'},
 {c:0,keep:1,t:'숫자와 빠진 답을 확인합니다',d:'<b>노란 부분</b>을 누르거나 직접 고쳐 쓰세요.',
  r:'초안이 우리 기준에 맞게 고쳐졌습니다.',
  init(){emma({ed:'답장',tone:'전문적',draft:TONES['전문적']})},hl:'.ed',ok:a=>a==='chk'&&S.chk.moq&&S.chk.lead&&S.chk.sample,checks:1},
 {c:0,keep:1,t:'[Send]로 보냅니다',d:'<b>[Send]</b>를 누르세요. 실제로 발송되지 않습니다.',
  r:'보낸 답장이 대화 맨 아래에 쌓였습니다.',
  init(){emma({ed:'답장',tone:'전문적',draft:TONES['전문적'],chk:{moq:1,lead:1,sample:1}});fixDraft('moq');fixDraft('sample')},hl:'[data-a="send"]',ok:a=>a==='send'},

 {c:1,n:1,t:'메뉴에서 유니박스를 엽니다',d:'왼쪽 메뉴에서 <b>유니박스</b>를 누르세요.',
  r:'알림 메일 없이도 여기서 답장을 볼 수 있습니다.',
  init(){S=fresh({page:'home',pane:'nav'})},hl:'[data-a="nav:유니박스"]',ok:(a,v)=>a==='nav'&&v==='유니박스'},
 {c:1,n:2,t:'캠페인별로 봅니다',d:`<b>${CAMPAIGNS[1]}</b>를 누르세요.`,
  r:'그 캠페인의 대화만 남았습니다.',
  init(){S=fresh({pane:'camp'})},hl:'[data-a="camp:1"]',ok:(a,v)=>a==='camp'&&v==='1',no:a=>a==='camp'&&`이번에는 ${CAMPAIGNS[1]}를 눌러 보세요.`},
 {c:1,n:3,t:'바이어를 검색합니다',d:'검색 칸에 <b>liam</b>을 입력하세요.',
  r:'이름이나 이메일 일부만 넣어도 찾아집니다.',
  init(){S=fresh()},hl:'#q',ok:a=>a==='search'&&S.q.trim().length>1&&rows().length>0&&rows().length<S.P.length},
 {c:1,n:4,t:'안 읽은 답장만 봅니다',d:'<b>읽지 않음</b>을 누르세요.',
  r:'아직 안 읽은 답장만 남았습니다.',
  init(){S=fresh()},hl:'[data-a="tab:읽지 않음"]',ok:(a,v)=>a==='tab'&&v==='읽지 않음',no:a=>a==='tab'&&'이번에는 읽지 않음을 눌러 보세요.'},
 {c:1,n:5,t:'상태를 보고 고릅니다',d:'<b>관심 있음</b>인 대화를 여세요.',
  r:'관심 있음 바이어에게 먼저 답장하세요.',
  init(){S=fresh()},hl:'[data-a="open:emma"]',ok:(a,v)=>a==='open'&&P(v).st==='hot',no:(a,v)=>a==='open'&&`이 대화는 ${STATUS[P(v).st].t} 상태입니다. 관심 있음을 찾아보세요.`},
 {c:1,n:6,t:'메일 순서를 바꿉니다',d:'<b>최신 순</b>을 누르세요.',
  r:'최근 메일이 맨 위로 왔습니다.',
  init(){emma()},hl:'[data-a="sort:new"]',ok:(a,v)=>a==='sort'&&v==='new'},
 {c:1,n:0,t:'번호 7, 8, 9를 확인합니다',d:'밝게 보이는 번호를 누르세요.',
  r:'유니박스 화면을 모두 익혔습니다.',
  init(){emma({nums:true})},hl:()=>`[data-a="num:${[7,8,9].find(n=>!S.seen[n])}"]`,ok:a=>a==='num'&&S.seen[7]&&S.seen[8]&&S.seen[9]},

 {c:2,solo:1,t:'새 답장만 모아 봅니다',d:'무엇을 눌러야 할까요?',
  h:'대화 목록 위의 읽지 않음입니다.',r:'안 읽은 답장만 남았습니다.',
  init(){S=fresh();read('emma')},hl:'[data-a="tab:읽지 않음"]',ok:(a,v)=>a==='tab'&&v==='읽지 않음'},
 {c:2,solo:1,keep:1,t:'먼저 답장할 바이어를 엽니다',d:'누구에게 먼저 답장해야 할까요?',
  h:'상태가 관심 있음인 바이어를 찾으세요.',r:'관심 있음 바이어부터 답장합니다.',
  init(){S=fresh({tab:'읽지 않음'});read('emma')},hl:'[data-a="open:noah"]',ok:(a,v)=>a==='open'&&P(v).st==='hot',no:(a,v)=>a==='open'&&`${P(v).name}님은 ${STATUS[P(v).st].t} 상태입니다. 먼저 답장할 상태는 따로 있습니다.`},
 {c:2,solo:1,keep:1,t:'답장을 시작합니다',d:'무엇을 눌러야 할까요?',
  h:'대화 아래쪽의 [답장]입니다.',r:'직접 쓰고, 어려우면 AI 초안을 참고하세요.',
  init(){S=fresh({tab:'읽지 않음',open:'noah',pane:'conv',exp:{'noah-1':1}});read('emma');read('noah')},hl:'[data-a="reply:답장"]',ok:(a,v)=>a==='reply'&&v==='답장',no:a=>a==='reply'&&'이 바이어에게만 답하는 버튼을 찾아보세요.'}
];

/* ---------- 진행 ---------- */
let cur=-1,stay=false,moved=false,done=false,hint=false,toc=false,passed=new Set(),timer;   // cur: -1 시작, M.length 마침, M.length+1 자유 연습
const END=M.length,FREE=END+1;
function go(i,keep){
  if(moved||(i>2&&i<7&&S?.open!=='emma'))keep=false;   // 다른 화면을 둘러봤으면 처음 상태로 엽니다
  arm();cur=i;done=false;stay=false;moved=false;hint=false;toc=false;
  if(M[i]){if(!keep||!M[i].keep)M[i].init();else if(!S)M[i].init()}
  else S=i===FREE?fresh():fresh({page:i===END?'end':'start'});
  prep();
  history.replaceState(null,'',i<0?location.pathname+location.search:'#'+(i===END?'end':i===FREE?'free':i+1));
  say('');render();if(!keep||!M[i]?.keep){const l=$('.list');if(l)l.scrollTop=0}reveal();
  if(i>=0)$('#coach h2')?.focus({preventScroll:true});
}
function act(a,v){
  const m=M[cur];
  if(m&&done&&!stay&&M[cur+1]?.keep&&M[cur+1].ok(a,v)){cur++;arm();done=false;moved=false;prep();hint=false;history.replaceState(null,'','#'+(cur+1))}
  else if(m&&done&&!['tone','exp','sort','star','num'].includes(a))moved=true;
  const n=M[cur];
  if(n&&!done){
    if(n.ok(a,v)){done=true;arm(true);passed.add(cur);say('')}
    else{const w=n.no&&n.no(a,v);if(w)say(w)}
  }
  render();if(done)reveal();
}
function say(t){const e=$('#toast');clearTimeout(timer);e.textContent=t;e.classList.toggle('on',!!t);if(t)timer=setTimeout(()=>e.classList.remove('on'),5000)}
function reveal(){
  const l=$('.tl'),c=l&&$('[aria-current]',l);if(c)l.scrollTop=c.offsetTop-l.offsetTop-l.clientHeight/2;
  compose();const h=$('.hl');if(h)h.scrollIntoView({block:'nearest',inline:'nearest'});spot()}
/* 연습을 마치면 결과를 0.5초 보여 준 뒤 가운데에 카드를 띄웁니다 */
let pop=false,popT;
function arm(on,ms=500){clearTimeout(popT);pop=false;if(on)popT=setTimeout(()=>{pop=true;card()},ms)}
function card(){
  const e=$('#nx'),m=M[cur],on=!!(m&&done&&pop&&!stay);
  if(on)e.innerHTML=`<p><b>${ic('check')}잘하셨습니다</b>${m.r}</p><div><button class="b k" data-a="next">${cur===M.length-1?'마무리 보기':'다음으로 넘어가기'}</button><button class="b" data-a="stay">이 화면 계속 둘러보기</button></div>`;
  e.hidden=!on}
/* 지금 눌러야 할 곳만 밝게 두고 나머지를 어둡게 합니다. 누르는 동작은 막지 않습니다 */
function spot(){
  const e=$('#spot'),h=$('.hl'),t=h&&(h.closest('.se')||h);e.hidden=!t;if(!t)return;
  const r=t.getBoundingClientRect(),o=e.parentElement.getBoundingClientRect(),g=5;
  e.style.cssText=`left:${r.left-o.left-g}px;top:${r.top-o.top-g}px;width:${r.width+g*2}px;height:${r.height+g*2}px`}
/* 작성 칸이 열려 있으면 바이어의 마지막 메일과 작성 칸이 함께 보이게 합니다 */
function compose(){if(!S.ed)return;const t=$('.thread');if(t)t.scrollTop=t.scrollHeight;$('.ed')?.scrollIntoView({block:'nearest'})}

/* ---------- 동작 ---------- */
const A={
  start(){go(0)},next(){go(cur+1,true)},
  stay(){stay=true;render()},skip(){go(cur+1)},again(){go(cur)},jump(v){go(+v)},
  hint(){hint=true;render();reveal()},toc(){toc=!toc;render()},free(){go(FREE)},nums(){S.nums=!S.nums;S.num=0;render()},
  pane(v){S.pane=v;render()},
  mail(v){if(v==='emma')S.page='notice';act('mail',v)},
  gmre(){say('이 메일은 알림용입니다. 바이어에게 답하려면 [답장 확인하기]를 누르세요.')},
  back(){S.page='inbox';render()},
  goto(){const n=S;emma();S.star=n.star;act('goto')},
  nav(v){if(v==='유니박스'){if(S.page==='home'){S.page='box'}S.pane='list';act('nav',v)}else say(`${v} 메뉴입니다. 이 연습에서는 유니박스만 다룹니다.`)},
  camp(v){S.camp=+v;S.cat='';S.box='Mail';S.pane='list';act('camp',v)},
  box(v){S.box=v;S.cat='';S.camp=-1;S.pane='list';act('box',v)},
  cat(v){S.cat=S.cat===v?'':v;S.pane='list';act('cat',v)},
  tab(v){S.tab=v;act('tab',v)},
  refresh(){say('목록을 새로 불러오는 버튼입니다.')},
  open(v){
    const m=M[cur],bad=m&&!done&&m.no&&!m.ok('open',v)&&m.no('open',v);if(bad)return say(bad);
    const p=P(v);S.open=v;S.num=0;S.sent=0;S.pane='conv';S.ed=null;S.draft='';S.tone='';S.menu=false;S.keepRow=v;p.unread=false;S.exp={[v+'-'+(p.msgs.length-1)]:1};act('open',v)},
  exp(v){S.exp[v]=!S.exp[v];act('exp',v)},
  sort(v){S.newest=v==='new';act('sort',v)},
  star(){S.star[S.open]=!S.star[S.open];act('star');say(S.star[S.open]?'별표를 붙였습니다. 왼쪽의 중요 표시에서 모아 봅니다.':'별표를 뗐습니다.')},
  tidy(v){say(`${v} 버튼입니다. 연습 화면에서는 실제로 바뀌지 않습니다.`)},
  acct(v){say(v==='all'?'연결된 모든 이메일 계정의 대화를 봅니다.':'이 이메일 계정으로 주고받은 대화만 보는 버튼입니다.')},
  grp(v){S.col[v]=!S.col[v];render()},
  reply(v){if(v.includes('답장')&&!got())return say(NOREPLY);const m=M[cur];if(m&&!done&&m.no&&!m.ok('reply',v)&&m.no('reply',v))return say(m.no('reply',v));S.ed=v;S.menu=false;act('reply',v);compose()},
  ai(){if(!got())return say(NOREPLY);S.menu=!S.menu;render();reveal()},
  tone(v){
    if(!S.ed)S.ed='답장';S.menu=false;S.tone=v;S.chk={};
    const n=P(S.open).name.split(' ')[0],d=DRAFT[S.open];
    S.draft=d?`${v==='전문적'?'Dear':'Hi'} ${n},<br><br>${d[v==='직접적'?1:0]}<br><br>${{'전문적':'Best regards,<br>','친근함':'Warm regards,<br>','직접적':''}[v]}Gildong Hong`:TONES[v];
    act('tone',v);compose()},
  chk(v){if(S.chk[v])return;S.chk[v]=1;fixDraft(v);act('chk',v);if(!done)say({moq:'우리 기준인 300개로 고쳤습니다.',lead:'납기 4주는 우리 기준과 같습니다.',sample:'샘플 답변을 추가했습니다.'}[v]);$(`.ta [data-m="${v}"]`)?.scrollIntoView({block:'nearest'})},
  discard(){S.ed=null;S.draft='';S.tone='';S.menu=false;act('discard')},
  send(){
    const t=$('.ta')?.innerText.trim();if(!t)return say('내용을 먼저 써 주세요.');
    if(M[cur]&&!stay&&M[cur].c===0&&!M[cur].ok('send')&&!(done&&M[cur+1]?.ok('send')))return say('보내기 전에 노란 부분을 먼저 확인해 주세요.');
    const p=P(S.open);p.msgs.push({out:1,when:'방금 전',s:S.ed==='전달'?'Fwd: '+p.sub.replace(/^Re: /,''):p.sub,b:t});S.exp[S.open+'-'+(p.msgs.length-1)]=1;S.ed=null;S.draft='';S.tone='';act('send');
    if(cur===FREE){S.sent=1;render();say('연습이라 실제로 발송되지 않았습니다.')}$('.thread')?.lastElementChild?.scrollIntoView({block:'nearest'})},
  num(v){S.num=+v;S.seen[v]=1;act('num',v);reveal()}
};
const got=()=>P(S.open).msgs.some(m=>!m.out),NOREPLY='아직 바이어 답장이 없는 대화라 눌리지 않습니다. 수신 메일이 있는 대화에서 답장할 수 있습니다.';
/* 샘플 답변이 들어갈 자리를 납기 문장 뒤에 만듭니다 */
function putSample(d){
  const e=document.createElement('mark'),at=d.querySelector('[data-m="lead"]')?.nextSibling;e.dataset.m='sample';
  if(at)at.after(' ',e);else d.append(' ',e);return e}
/* 숫자 확인 연습: 이미 지우거나 고쳐 쓴 곳은 확인한 것으로 봅니다 */
const DEF={moq:'500 units',lead:'4 weeks',sample:'+ 샘플 답변 추가'};
const edited=(d,k)=>d.querySelector(`[data-m="${k}"]`)?.textContent.trim()!==DEF[k];
function prep(){
  if(!M[cur]?.checks)return;
  const d=document.createElement('div');d.innerHTML=S.draft;S.chk={};
  ['moq','lead'].forEach(k=>{if(edited(d,k)){S.chk[k]=1;const m=d.querySelector(`[data-m="${k}"]`);if(m)m.className='ok'}});
  if(!d.querySelector('[data-m="sample"]')){const e=putSample(d);e.textContent=DEF.sample;e.contentEditable='false'}
  S.draft=d.innerHTML}
/* 직접 쓰는 동안에는 작성 칸을 다시 그리지 않아 커서가 그대로 남습니다 */
function typed(ta){
  if(!M[cur]?.checks||done)return;
  const n=Object.keys(S.chk).length;
  for(const k in DEF)if(!S.chk[k]&&edited(ta,k)){S.chk[k]=1;const m=ta.querySelector(`[data-m="${k}"]`);if(m)m.className='ok'}
  if(Object.keys(S.chk).length===n)return;
  if(S.chk.moq&&S.chk.lead&&S.chk.sample){done=true;passed.add(cur);arm(true,1500);$('.hl')?.classList.remove('hl');spot();$('#app').classList.remove('mk')}
  $('#coach').innerHTML=coach()}
function fixDraft(k){
  const d=document.createElement('div');d.innerHTML=S.draft;
  const m=d.querySelector(`[data-m="${k}"]`);
  if(k==='moq'&&m){m.textContent='300 units';m.className='ok'}
  if(k==='lead'&&m)m.className='ok';
  if(k==='sample'){const e=m||putSample(d);e.textContent=SAMPLE;e.className='ok';e.removeAttribute('contenteditable')}
  S.draft=d.innerHTML;
}

/* ---------- 그리기 ---------- */
const ic=(n,l)=>`<svg class="i" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}><use href="#${n}"/></svg>`;
const pill=k=>`<span class="pill" style="background:${STATUS[k].bg};color:${STATUS[k].fg}">${STATUS[k].t}</span>`;
const nb=n=>{const m=M[cur],on=S.nums?(cur===FREE||n>6):m&&m.n===n;return on?(S.nums?`<button class="nb${S.num===n?' on':''}${S.seen[n]?' seen':''}" data-n="${n}" data-a="num:${n}" aria-label="${n}번 ${NUM[n-1][0]}">${n}</button>`:`<span class="nb on" data-n="${n}">${n}</span>`):''};
function rows(){const q=S.q.trim().toLowerCase();return S.P.filter(p=>
  (S.box==='Mail'||(S.box==='중요 표시'&&S.star[p.id]))&&(S.camp<0||p.camp===S.camp)&&(!S.cat||p.st===S.cat)&&
  (S.tab==='전체'||(S.tab==='읽지 않음'&&(p.unread||S.keepRow===p.id)))&&(!q||(p.name+' '+p.mail).toLowerCase().includes(q)))}

/* 고객의 메일함 예시 (Gmail과 비슷한 배치, 로고는 쓰지 않음) */
const MAILS=[
  {id:'shop',from:'쇼핑몰',sub:'12월 할인 안내',pre:'이번 주까지 전 상품 할인',at:'오후 3:10'},
  {id:'emma',un:1,from:'Selly',sub:'[딥세일즈] Emma Carter님이 관심을 보이고 있습니다.',pre:'긍정적인 답장을 보냈습니다',at:'오후 2:35'},
  {id:'bank',from:'거래 은행',sub:'12월 외화 입금 내역 안내',pre:'입금 내역을 확인해 주세요',at:'오후 1:20'},
  {id:'liam',un:1,from:'Selly',sub:'[딥세일즈] Liam Novak님으로부터 새로운 답장이 도착했습니다.',pre:'새로운 답장을 확인해 보세요',at:'오전 11:04'},
  {id:'ship',from:'물류 담당자',sub:'선적 일정 회신드립니다',pre:'다음 주 화요일 선적 예정입니다',at:'오전 10:12'},
  {id:'office',from:'총무팀',sub:'연말 휴무 일정 공유',pre:'휴무 기간을 확인해 주세요',at:'오전 9:20'}
];
const gm=body=>`<div class="gm"><div class="gh1"><span class="gl">${ic('menu')}${ic('mail')}<b>메일</b></span><span class="gq">${ic('search')}메일 검색</span><span class="gav me1">나</span></div>
  <div class="gn" aria-hidden="true"><span class="gc">${ic('pen')}편지쓰기</span>${[['inbox','받은편지함','2'],['star','별표편지함',''],['send','보낸편지함',''],['file','임시보관함','']].map((x,i)=>`<span class="${i?'':'on'}">${ic(x[0])}${x[1]}<i>${x[2]}</i></span>`).join('')}</div>
  <div class="gp">${body}</div></div>`;
const where=()=>({inbox:['내 회사 메일함',1],notice:['내 회사 메일함',1],home:['딥세일즈'],box:['딥세일즈 유니박스']})[S.page];
const dlb=()=>`<a class="dlb" href="files/unibox-guide.pdf" download="DeepSales_유니박스_가이드.pdf">${ic('dl')}유니박스 가이드 다운로드<small>PDF</small></a>`;
const V={
start:()=>`<div class="cover"><div><h1>DeepSales<br>유니박스 샌드박스</h1>
  <p class="ld">바이어와 나누는 수출 메일, 자유롭게 연습해 보세요</p>
  <p>해외 바이어와 수출을 논의하는 메일을 연습 화면에서 써 볼 수 있습니다. 실제 유니박스를 본떠 만들었고, 무엇을 보내도 실제로 발송되지 않습니다.</p>
  <div class="go"><button class="b k lg" data-a="start">따라 하며 연습하기</button><button class="b lg" data-a="free">자유롭게 써 보기</button></div>
  <ol>${CH.map((c,i)=>{const f=M.findIndex(m=>m.c===i);return`<li><button data-a="jump:${f}"><span class="num">${i+1}</span><span><b>${c}</b><small>연습 ${M.filter(m=>m.c===i).length}개</small></span></button></li>`}).join('')}</ol>${dlb()}</div>
  <img src="assets/selly.png" alt="딥세일즈의 AI 영업 담당 셀리"></div>`,
inbox:()=>gm(`<div class="gt"><span class="on">${ic('inbox')}기본</span><span>${ic('tag')}프로모션</span><span>${ic('user')}소셜</span></div>
  ${MAILS.map(m=>`<button class="gr${m.un?' un':''}" data-a="mail:${m.id}"><span class="ck1" aria-hidden="true"></span>${ic('star')}<span class="gf">${m.from}</span><span class="gs"><span>${m.sub}</span><small>${m.pre}</small></span><time>${m.at}</time></button>`).join('')}`),
notice:()=>gm(`<div class="gb"><button data-a="back" aria-label="받은편지함으로 돌아가기">${ic('back')}</button>${ic('box')}${ic('trash')}${ic('mail')}</div>
  <article class="go1"><h2>[딥세일즈] Emma Carter님이 관심을 보이고 있습니다.<span>받은편지함</span></h2>
  <div class="gw"><span class="gav">S</span><div><b>Selly</b> <small>selly@noreply.deepsales.com</small><small class="me">나에게</small></div><time>오후 2:35</time></div>
  <div class="nt"><span class="logo" role="img" aria-label="DeepSales"></span><p>OO기업님, Emma Carter님이 긍정적인 답장을 보냈습니다. 관심이 식기 전에 바로 확인하고 다음 단계를 제안하세요.</p><button class="b k lg" data-a="goto">답장 확인하기</button></div>
  <div class="gx"><button data-a="gmre">${ic('reply')}답장</button><button data-a="gmre">${ic('fwd')}전달</button></div></article>`),
end:()=>`<div class="end"><h1>이것만 기억하세요</h1>
  <ol class="four">${['알림 메일 열기','[답장 확인하기] 누르기','대화 확인','답장 쓰기'].map((t,i)=>`<li><span class="num">${i+1}</span><b>${t}</b></li>`).join('')}</ol>
  <div class="two"><section><h2>매일 이렇게 쓰세요</h2><ol class="dl"><li><b>읽지 않음</b>을 눌러 새 답장만 봅니다.</li><li><b>관심 있음</b> 바이어부터 답장합니다.</li><li>직접 쓰고, 어려우면 <b>AI 초안</b>을 참고합니다.</li></ol></section>
  <section><h2>상태 표시가 뜻하는 것</h2>${legend()}</section></div>
  <div class="bs"><a class="b k lg" href="${LINKS.app}" target="_blank" rel="noopener">내 유니박스 열기</a><button class="b lg" data-a="free">수출 메일 자유롭게 써 보기</button><a class="b lg" href="${LINKS.help}" target="_blank" rel="noopener">자세한 설명 보기</a></div>
  <p class="ask">궁금한 점은 담당 매니저에게 편하게 문의해 주세요.</p></div>`,
box:()=>app(),home:()=>app()
};
const legend=()=>`<dl class="lg-l">${Object.keys(STATUS).map(k=>`<div><dt>${pill(k)}</dt><dd>${STATUS[k].d}</dd></div>`).join('')}</dl>`;
function app(){
  const home=S.page==='home';
  return`<div class="tabs" aria-label="보이는 칸 바꾸기">${[['nav','메뉴'],['camp','캠페인'],['list','대화 목록'],['conv','대화']].map(x=>`<button data-a="pane:${x[0]}" aria-pressed="${S.pane===x[0]}"${home&&x[0]!=='nav'?' disabled':''}>${x[1]}</button>`).join('')}</div>
  <div class="ub" data-pane="${S.pane}">
  <nav class="p nav" aria-label="연습 화면 메뉴"><span class="logo lo" role="img" aria-label="DeepSales"></span>
   ${[['grid','대시보드'],['inbox','유니박스'],['mail','이메일 계정'],['horn','캠페인'],['target','세일즈 프로필'],['user','리드'],['bars','CRM 및 파이프라인'],['gear','설정']].map(x=>`<div class="ho"><button data-a="nav:${x[1]}" title="${x[1]}"${(home?'대시보드':'유니박스')===x[1]?' aria-current="page"':''}>${ic(x[0])}<span>${x[1]}</span></button>${x[1]==='유니박스'?nb(1):''}</div>`).join('')}</nav>
  ${home?`<div class="p home"><h2>대시보드</h2><div></div><div></div><div></div></div>`:campP()+`<div class="p list">${listP()}</div><div class="p conv">${convP()}</div>`}</div>`}
const campP=()=>`<div class="p camp"><h3>${ic('mail')}이메일 계정</h3>
   <button class="all" data-a="acct:all">${ic('user')}<span>전체 기록<small>2개 계정</small></span></button>
   ${['sales@example.com','export@example.com'].map(a=>`<button data-a="acct:${a}"><span class="el">${a}</span></button>`).join('')}<hr>
   <h3 class="ho">${ic('horn')}캠페인${nb(2)}</h3>
   <button data-a="camp:-1" aria-pressed="${S.camp<0&&S.box==='Mail'}"><span>모든 대화</span><i>${S.P.length}</i></button>
   ${CAMPAIGNS.map((c,i)=>`<button data-a="camp:${i}" aria-pressed="${S.camp===i}"><span>${c}</span><i>${S.P.filter(p=>p.camp===i).length}</i></button>`).join('')}<hr>
   ${[['mail','Mail'],['star','중요 표시'],['box','보관함'],['trash','휴지통']].map(x=>`<button data-a="box:${x[1]}" aria-pressed="${S.box===x[1]&&S.camp<0}">${ic(x[0])}<span>${x[1]}</span></button>`).join('')}<hr>
   <h3>리드 카테고리</h3>${Object.keys(STATUS).map(k=>`<button data-a="cat:${k}" aria-pressed="${S.cat===k}"><i class="cd" style="background:${STATUS[k].dot}"></i><span>${STATUS[k].t}</span></button>`).join('')}</div>`;
const listP=()=>`<div class="lh"><label class="se ho">${ic('search')}<input id="q" type="search" placeholder="연락처 검색..." aria-label="연락처 검색" autocomplete="off" value="${esc(S.q)}">${nb(3)}</label>
   <div class="ho fl"><small id="cnt"></small><div class="sg">${['전체','승인','읽지 않음'].map(t=>`<button data-a="tab:${t}" aria-pressed="${S.tab===t}">${t}</button>`).join('')}</div><button class="ib" data-a="refresh" aria-label="목록 새로고침">${ic('sync')}</button>${nb(4)}</div></div><div id="rows">${rowsP()}</div>`;
function rowsP(){
  const r=rows();let first=true;
  return CAMPAIGNS.map((c,i)=>{const g=r.filter(p=>p.camp===i);if(!g.length)return'';
    return`<button class="gh" data-a="grp:${i}" aria-expanded="${!S.col[i]}">${ic(S.col[i]?'right':'down')}<span>${c}</span><i>${g.length}</i></button>`+(S.col[i]?'':g.map(p=>{const n=first?nb(5):'';first=false;
      return`<div class="ho"><button class="rw${p.unread?' un':''}" data-a="open:${p.id}" aria-pressed="${S.open===p.id}"><b>${p.unread?'<i class="dot" aria-label="읽지 않음"></i>':''}${p.name}<small>${p.when}</small></b><span class="su">${esc(p.sub)}</span><span class="tg2">${pill(p.st)}<span class="em">${ic('mail')}${p.mail}</span></span></button>${n}</div>`}).join(''))}).join('')||'<p class="no"><b>표시할 대화가 없습니다</b>다른 필터를 선택하거나 메일함을 확인해 보세요.</p>'}
function convP(){
  const p=S.open&&P(S.open);if(!p)return'<p class="no"><b>대화를 선택하세요</b>왼쪽 목록에서 바이어를 누르면 주고받은 메일이 보입니다.</p>';
  let ms=p.msgs.map((m,i)=>({...m,i}));if(S.newest)ms.reverse();
  return`<header class="ch ho"><span class="av">${p.name[0]}</span><div class="who"><b>${p.name}</b><small>${p.mail}</small></div>${pill(p.st)}
   <div class="sg"><button data-a="sort:old" aria-pressed="${!S.newest}">오래된 순</button><button data-a="sort:new" aria-pressed="${S.newest}">최신 순</button></div>
   <div class="ibs"><button class="ib${S.star[p.id]?' on':''}" data-a="star" aria-label="별표" aria-pressed="${!!S.star[p.id]}">${ic('star')}</button>${[['mail','읽지 않음으로 표시'],['box','보관함으로 이동'],['trash','휴지통으로 이동'],['full','전체 화면으로 보기']].map(x=>`<button class="ib" data-a="tidy:${x[1]}" aria-label="${x[1]}">${ic(x[0])}</button>`).join('')}</div>${nb(6)}</header>
  <div class="thread">${ms.map((m,k)=>{const id=p.id+'-'+m.i,o=S.exp[id];return`<article class="ms ho${o?' o':''}"><button data-a="exp:${id}" aria-expanded="${!!o}">${ic(o?'down':'right')}<b>${m.out?'나':p.name}</b><span class="pv">${o?'':esc(m.s)}</span><em class="${m.out?'out':'in'}">${m.out?'발신':'수신'}</em><small>${m.when}</small></button>${o?`<dl><div>보낸 사람: ${m.out?'나 (sales@example.com)':p.mail}</div><div>받는 사람: ${m.out?p.mail:'sales@example.com'}</div><div>제목: ${esc(m.s)}</div></dl><p>${esc(m.b).replace(/\[\[(.+?)\]\]/g,'<u class="lk">$1</u>')}</p>`:''}${k===0?nb(7):''}</article>`}).join('')}</div>
  <footer class="ft"><div class="ab"><div class="ho rb"><button class="b p2" data-a="reply:팔로업 메일 작성하기">${ic('send')}팔로업 메일 작성하기</button>${[['reply','답장'],['all','전체 답장'],['fwd','전달']].map(x=>`<button class="b" data-a="reply:${x[1]}"${x[0]!=='fwd'&&!got()?' aria-disabled="true"':''}>${ic(x[0])}${x[1]}</button>`).join('')}${nb(8)}</div>
   <div class="ho ai"><button class="b bl" data-a="ai" aria-expanded="${S.menu}"${got()?'':' aria-disabled="true"'}>${ic('spark')}AI 답장 생성${ic('down')}</button>${nb(9)}${S.menu?`<div class="tones">${Object.keys(TONES).map(t=>`<button data-a="tone:${t}">${t}</button>`).join('')}</div>`:''}</div></div>
  ${S.ed?`<div class="ed"><dl><dt>From:</dt><dd>sales@example.com</dd><dt>To:</dt><dd>${S.ed==='전달'?'받는 사람을 입력하세요':p.name+' ('+p.mail+')'}</dd><dt>Subject:</dt><dd>${esc(S.ed==='전달'?'Fwd: '+p.sub.replace(/^Re: /,''):p.sub)}</dd></dl>
   <div class="fm" aria-hidden="true"><b>B</b><i>I</i><u>U</u><span>비주얼</span><small>HTML</small></div>
   <div class="ta" contenteditable="true" role="textbox" aria-multiline="true" aria-label="답장 내용" data-ph="Add a message...">${S.draft}</div>
   <div class="ea"><button class="b" data-a="discard">${ic('trash')}Discard</button><button class="b p2" id="sendBtn" data-a="send"${S.draft?'':' aria-disabled="true"'}>${ic('send')}Send</button></div></div>`:''}</footer>`}

function coach(){
  const m=M[cur],pc=cur<0?0:Math.min(passed.size,M.length);
  const list=`<nav class="tl" aria-label="연습 목록">${CH.map((c,i)=>`<h3>${i+1}. ${c}</h3><ol>${M.map((x,k)=>x.c===i?`<li><button data-a="jump:${k}"${k===cur?' aria-current="step"':''}><span class="tk">${passed.has(k)?ic('check','완료'):k+1}</span>${x.t}</button></li>`:'').join('')}</ol>`).join('')}</nav>${dlb()}`;
  let b='';
  if(m){
    b=`<p class="step">${CH[m.c]}<span>${cur+1} / ${M.length}</span></p><h2 tabindex="-1">${m.n?`<span class="num bl">${m.n}</span>`:''}${m.t}</h2>`;
    if(m.checks)b+=`<p class="tx">${done?m.r:m.d}</p><ul class="ck">${[['moq','최소 주문 수량','초안 500개, 우리 기준 300개'],['lead','납기','초안 4주, 우리 기준 4주'],['sample','샘플 질문','초안에 답이 없음']].map(x=>`<li><button data-a="chk:${x[0]}"${S.chk[x[0]]?' disabled':''}><span><b>${x[1]}</b><small>${x[2]}</small></span>${S.chk[x[0]]?`<em>${ic('check')}확인함</em>`:'<i></i>'}</button></li>`).join('')}</ul>`;
    else if(!m.n&&m.c===1&&S.num)b+=`<p class="tx"><b>${S.num}. ${NUM[S.num-1][0]}</b><br>${NUM[S.num-1][1].match(/^.*?다\./)[0]}</p>`;
    else b+=`<p class="tx">${done?m.r:m.d}</p>${hint&&!done&&m.h?`<p class="tx hi">${m.h}</p>`:''}`;
    b+=`<div class="cb">${done?`<span class="okk">${ic('check')}잘하셨습니다</span><button class="b k blink" data-a="next">${cur===M.length-1?'마무리 보기':'다음 연습'}</button>`
      :`${m.solo&&!hint?'<button class="b" data-a="hint">힌트 보기</button>':''}<button class="b t" data-a="again">다시 해 보기</button><button class="b t" data-a="skip">건너뛰기</button>`}</div>`;
  }else if(cur===FREE){
    const p=S.open&&P(S.open),re=p&&p.msgs.some(x=>!x.out);
    b=`<p class="step">자유 연습</p><h2 tabindex="-1">${S.num?NUM[S.num-1][0]:!p?'수출 메일을 자유롭게 써 보세요':S.sent?'잘 쓰셨습니다':`${p.name}님에게 써 보세요`}</h2>`+
      (S.num?`<p class="tx">${NUM[S.num-1][1]}</p>`:!p?'<p class="tx">대화 목록에서 바이어를 고르세요.</p>'
      :S.sent?'<p class="tx">실제로 발송되지는 않았습니다. 다른 바이어에게도 써 보세요.</p>'
      :`<p class="tx">${re?'<b>[답장]</b>을 눌러 써 보세요.':'<b>[팔로업 메일 작성하기]</b>를 눌러 다시 말을 걸어 보세요.'}</p><p class="tx sm">메일에 담아 볼 내용</p><ul class="tp">${TOPIC[p.id].map(t=>`<li>${t}</li>`).join('')}</ul>`)+
      `<div class="cb"><button class="b" data-a="nums">${S.nums?'화면 설명 숨기기':'화면 설명 보기'}</button><button class="b t" data-a="again">처음 상태로</button></div>`;
  }else if(cur===END)b=`<p class="step">마무리</p><h2 tabindex="-1">연습을 마쳤습니다</h2><p class="tx">${passed.size===M.length?'이제 수출 메일을 자유롭게 써 보세요.':`${M.length}개 중 ${passed.size}개를 해 보셨습니다.`}</p><div class="cb"><button class="b" data-a="start">처음부터 다시</button></div>`;
  return`<header><a href="#" data-a="jump:-1" aria-label="처음 화면으로"><span class="logo" role="img" aria-label="DeepSales"></span></a><button class="b tg" data-a="toc" aria-expanded="${toc}">${ic(toc?'close':'menu')}연습 목록</button></header>
   <div class="pg" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="${M.length}" aria-valuenow="${pc}"><i style="width:${pc/M.length*100}%"></i></div>
   <div class="now" aria-live="polite">${b}</div>${list}`}

function render(){
  const f=document.activeElement?.closest?.('[data-a],#q,.ta'),key=f&&(f.dataset.a?`[data-a="${f.dataset.a}"]`:f.id?'#'+f.id:'.ta');
  const sc=['.list','.thread','.tl','.camp','.conv'].map(s=>[s,$(s)?.scrollTop||0]);
  const ap=$('#app');ap.className='app'+(toc?' toc':'')+(cur<0?' intro':'')+(cur===END?' fin':'')+(M[cur]?.checks&&!done?' mk':'');
  $('#coach').innerHTML=coach();{const w=where();$('#wh').textContent=w?w[0]:'';$('#wh').className='wh'+(w&&w[1]?' out1':'');$('#view').innerHTML=V[S.page]()}count();
  sc.forEach(([s,t])=>{const e=$(s);if(e)e.scrollTop=t});
  const m=M[cur];
  if(m&&!done&&m.hl&&(!m.solo||hint)){const s=typeof m.hl==='function'?m.hl():m.hl;$(s,$('#view'))?.classList.add('hl')}
  spot();
  card();
  if(key){const e=$(key);if(e&&e!==document.activeElement){e.focus({preventScroll:true});if(e.id==='q')e.setSelectionRange(e.value.length,e.value.length)}}
}
function count(){const e=$('#cnt');if(e){const n=rows().length;e.textContent=n?`1-${n} / ${S.P.length}`:'0'}}

document.addEventListener('click',e=>{
  const k=M[cur]?.checks&&!done&&e.target.closest('.ta mark[data-m]')?.dataset.m;if(k&&!S.chk[k])return A.chk(k);
  const b=e.target.closest('[data-a]');if(!b){if(S.menu){S.menu=false;render()}return}
  e.preventDefault();const i=b.dataset.a.indexOf(':'),a=i<0?b.dataset.a:b.dataset.a.slice(0,i);A[a](i<0?'':b.dataset.a.slice(i+1))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(S.menu||toc)){S.menu=false;toc=false;render()}});
document.addEventListener('input',e=>{
  if(e.target.id==='q'){S.q=e.target.value;const was=done;$('#rows').innerHTML=rowsP();count();const m=M[cur];if(m&&!done&&m.ok('search'))act('search');else if(done&&!pop&&!stay)arm(true)}
  else if(e.target.matches('.ta')){S.draft=e.target.textContent.trim()?e.target.innerHTML:'';const b=$('#sendBtn');S.draft?b.removeAttribute('aria-disabled'):b.setAttribute('aria-disabled','true');typed(e.target);if(M[cur]?.checks&&done&&!pop&&!stay)arm(true,1500)}});
document.addEventListener('paste',e=>{if(e.target.closest?.('.ta')){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}});
addEventListener('scroll',spot,true);addEventListener('resize',spot);document.fonts?.ready.then(spot);
addEventListener('hashchange',()=>go(fromHash()));
function fromHash(){const h=location.hash.slice(1);return h==='end'?END:h==='free'?FREE:/^\d+$/.test(h)&&M[h-1]?h-1:-1}

const line=(id,p,b=24)=>`<symbol id="${id}" viewBox="0 0 ${b} ${b}"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${p}"/></symbol>`;
$('#icons').innerHTML=[['mail','M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-.5 2 8.500 6 8.500-6'],['left','m15 5-7 7 7 7'],['right','m9 6 6 6-6 6'],['down','m6 9 6 6 6-6'],['check','m5 12.500 4.500 4.500L19 7.500'],['close','m6 6 12 12M18 6 6 18'],['menu','M4 6h16M4 12h16M4 18h16'],['search','M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4 4'],['grid','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],['inbox','M3 13h5l1.500 3h5l1.500-3h5M3 13l3-8h12l3 8v6H3z'],['horn','M4 10v4l3 .5L16 19V5L7 9.500zM19 10v4M7 14.500V19h3v-3'],['target','M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z'],['user','M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4 20c1-4 4-5 8-5s7 1 8 5'],['bars','M5 4v14M12 4v8M19 4v11'],['gear','M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z'],['star','m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z'],['box','M3 5h18v4H3zM5 9v10h14V9M10 13h4'],['trash','M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'],['sync','M19 8a8 8 0 1 0 1 5M20 4v5h-5'],['send','M21 3 10 14M21 3l-7 18-4-7-7-4z'],['reply','m9 6-5 5 5 5M4 11h10a6 6 0 0 1 6 6v1'],['all','m12 6-5 5 5 5M7 6l-5 5 5 5M7 11h8a6 6 0 0 1 6 6v1'],['fwd','m15 6 5 5-5 5M20 11H10a6 6 0 0 0-6 6v1'],['full','M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'],['back','M20 12H5M11 6l-6 6 6 6'],['tag','M4 4h8l8 8-8 8-8-8zM8 8h.01'],['pen','M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'],['file','M6 3h8l4 4v14H6zM14 3v4h4'],['dl','M12 4v11M7 10.500l5 5 5-5M5 20h14'],['spark','M12 4l1.800 5.200L19 11l-5.200 1.800L12 18l-1.800-5.200L5 11l5.200-1.800zM19 16v4M17 18h4']].map(x=>line(...x)).join('');
go(fromHash());
