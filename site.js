const lang = document.documentElement.lang;
// 시험판 챗봇: 정해 둔 답만 합니다. 공개 전 답변 내용을 협회가 확인해야 합니다.
const CRISIS = /자살|죽고\s*싶|죽을래|자해|목숨을|살고\s*싶지|suicid|kill (myself|me)|end my life|want to die|self.?harm|hurt myself/i;

const TOPICS = [
  { words: ['가입', '신입', '회원', '신청', 'join', 'member', 'apply', 'sign up'], link: '/join',
    ko: '가입 신청 화면에서 이름, 이메일, 사역 분야를 보내 주세요. 담당자가 확인한 뒤 비밀번호를 정하는 링크를 보내 드립니다.',
    en: 'Send your name, email and ministry field on the membership page. A coordinator reviews it and sends you a link to set your password.' },
  { words: ['회비', '비용', '얼마', 'dues', 'fee', 'cost', 'price'], link: '/join',
    ko: '회비는 아직 정해지지 않은 시험판입니다. 확정되면 가입 신청 화면에 안내합니다.',
    en: 'Dues are not set in this preview. The membership page will show them once confirmed.' },
  { words: ['자료', '양식', '파일', '다운로드', '내려받', 'resource', 'file', 'form', 'download'], link: '/resources',
    ko: '자료실에서 공개 자료를 내려받을 수 있습니다. 회원 전용 자료는 로그인하면 보입니다.',
    en: 'Public files are in Resources. Member files appear after you log in.' },
  { words: ['게시판', '글쓰기', '글을', '댓글', 'board', 'post', 'comment'], link: '/board',
    ko: '게시판은 회원만 볼 수 있습니다. 첫 글은 담당자가 확인한 뒤 공개됩니다. 환자를 알아볼 수 있는 내용은 쓰지 말아 주세요.',
    en: 'The board is for members. Your first post is published after a coordinator checks it. Please leave out anything that could identify a patient.' },
  { words: ['cpe', '되려면', '되는 길', '자격', '인증', '교육', 'become', 'certif', 'training'], link: '/about#path',
    ko: '병원 채플린은 보통 임상목회교육(CPE)을 받습니다. 과정과 조건은 ACPE와 APC 공식 안내에서 확인해 주세요. 링크는 협회 소개에 있습니다.',
    en: 'Hospital chaplains usually complete Clinical Pastoral Education (CPE). Check the official ACPE and APC pages for requirements; both are linked from About.' },
  { words: ['비밀번호', '로그인', 'password', 'log in', 'login'], link: '/login',
    ko: '비밀번호를 잊으셨으면 담당자에게 새 링크를 요청해 주세요. 링크는 7일 동안 한 번만 쓸 수 있습니다.',
    en: 'If you forgot your password, ask a coordinator for a new link. It works once, within 7 days.' },
  { words: ['협회', '소개', '채플린', '어떤 곳', 'about', 'chaplain', 'who are'], link: '/about',
    ko: '한인채플린협회는 미국의 한인 채플린이 서로 만나고 자료를 나누는 모임입니다. 자세한 내용은 협회 소개에 있습니다.',
    en: 'We are a fellowship where Korean chaplains in the United States meet and share resources. See About for more.' },
];

function answer(question, lang) {
  const q = question.toLowerCase();
  if (CRISIS.test(q)) return { urgent: true, text: lang === 'ko'
    ? '지금 위험하다면 바로 911에 전화하세요. 힘든 마음을 나눌 사람이 필요하면 988에 전화하거나 문자를 보내세요(미국, 24시간). 이 챗봇은 상담을 할 수 없습니다.'
    : 'If you are in danger now, call 911. To talk with someone, call or text 988 (US, 24 hours). This assistant cannot provide counseling.' };
  const topic = TOPICS.find((t) => t.words.some((w) => q.includes(w)));
  if (topic) return { text: topic[lang], link: (lang === 'en' ? '/en' : '') + topic.link };
  return { text: lang === 'ko' ? '제가 가진 안내에는 답이 없습니다. 협회 소개 화면의 연락처로 문의해 주세요.' : 'I do not have an answer for that. Please use the contact on the About page.',
    link: (lang === 'en' ? '/en' : '') + '/about#contact' };
}

for (const form of document.querySelectorAll('[data-confirm]')) form.addEventListener('submit', (e) => { if (!confirm(form.dataset.confirm)) e.preventDefault(); });
document.querySelector('.copy')?.addEventListener('focus', (e) => e.target.select());

// 영상은 보일 때만 재생합니다. 움직임 줄이기, 데이터 절약, 멈춤 버튼을 따릅니다.
const films = [...document.querySelectorAll('video.film')];
const pause = document.querySelector('.pause');
if (films.length && !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData) {
  let on = true;
  const seen = new Set();
  const sync = () => { for (const v of films) if (on && seen.has(v)) v.play().catch(() => {}); else v.pause(); };
  const watch = new IntersectionObserver((list) => { for (const e of list) seen[e.isIntersecting ? 'add' : 'delete'](e.target); sync(); });
  for (const v of films) watch.observe(v);
  const label = pause.textContent;
  pause.hidden = false;
  pause.addEventListener('click', () => { on = !on; pause.textContent = on ? label : pause.dataset.play; sync(); });
}

const chat = document.querySelector('.chat');
const log = chat.querySelector('.log');
const input = chat.querySelector('input');
function say(text, className) {
  const p = document.createElement('p');
  p.className = className;
  p.textContent = text;
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
async function ask(q) {
  say(q, 'me');
  try {
    const a = answer(q, lang);
    if (/\/(join|board|login)$/.test(a.link ?? '')) Object.assign(a, { link: (lang === 'en' ? '/en' : '') + '/join', text: lang === 'en' ? 'Membership, login and the board are not open yet. They will be announced on the Join page.' : '가입, 로그인, 게시판은 아직 준비 중입니다. 열리면 가입 신청 화면에서 안내합니다.' });
    else if (a.link?.endsWith('/resources')) a.text = lang === 'en' ? 'Public files are in Resources.' : '자료실에서 공개 자료를 내려받을 수 있습니다.';
    const p = say(a.text, a.urgent ? 'bot urgent' : 'bot');
    if (a.link) { const link = document.createElement('a'); link.href = '/akac' + a.link; link.textContent = chat.dataset.more; p.append(link); log.scrollTop = log.scrollHeight; }
  } catch { say(chat.dataset.fail, 'bot'); }
}
chat.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ''; ask(q); } });
for (const b of chat.querySelectorAll('.hints button')) b.addEventListener('click', () => ask(b.textContent));
