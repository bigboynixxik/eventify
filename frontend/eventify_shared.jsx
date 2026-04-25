// eventify_shared.jsx — tokens, data, shared primitives
const { useState, useEffect, useRef } = React;

// ── Palette (App UI Kit purple) ───────────────────────────
const C = {
  // Primary purple
  p50:'#F5F3FF', p100:'#EDE9FE', p200:'#DDD6FE', p300:'#C4B5FD',
  p400:'#A78BFA', p500:'#8B5CF6', p600:'#7C3AED', p700:'#6D28D9',
  p800:'#5B21B6', p900:'#4C1D95',
  // Teal accent
  t400:'#2DD4BF', t500:'#14B8A6', t600:'#0D9488', t700:'#0F766E',
  tLight:'#CCFBF1',
  // Coral accent
  r400:'#FB7185', r500:'#F43F5E', r600:'#E11D48',
  rLight:'#FFF1F2',
  // Neutrals (warm)
  n0:'#FFFFFF', n50:'#FDFCFB', n100:'#F5F5F4', n200:'#E7E5E4',
  n300:'#D6D3D1', n400:'#A8A29E', n500:'#78716C', n600:'#57534E',
  n700:'#44403C', n800:'#292524', n900:'#1C1917',
  // Semantic
  ok:'#22C55E', ok700:'#15803D', okBg:'#F0FDF4', okBorder:'#BBF7D0',
  warn:'#F59E0B', warnBg:'#FFFBEB', warnText:'#B45309',
  err:'#F43F5E', errBg:'#FFF1F2', errText:'#BE123C', errBorder:'#FECDD3',
  // Surfaces
  bg:'#FDFCFB', surface:'#FFFFFF',
  border:'#EDE9FE', borderLight:'#F5F3FF',
};

// ── Event types ───────────────────────────────────────────
const EVENT_TYPES = {
  party:   { label:'Вечеринка', icon:'sparkles',  grad:'linear-gradient(135deg,#8B5CF6,#EC4899)', color:'#8B5CF6', light:'#F5F3FF', text:'#6D28D9' },
  work:    { label:'Работа',    icon:'briefcase',  grad:'linear-gradient(135deg,#6D28D9,#8B5CF6)', color:'#7C3AED', light:'#EDE9FE', text:'#5B21B6' },
  concert: { label:'Концерт',   icon:'music-2',    grad:'linear-gradient(135deg,#F43F5E,#FB7185)', color:'#F43F5E', light:'#FFF1F2', text:'#BE123C' },
  outdoor: { label:'На улице',  icon:'tree-pine',  grad:'linear-gradient(135deg,#0D9488,#2DD4BF)', color:'#14B8A6', light:'#CCFBF1', text:'#0F766E' },
  hobby:   { label:'Хобби',     icon:'book-open',  grad:'linear-gradient(135deg,#7C3AED,#14B8A6)', color:'#7C3AED', light:'#EDE9FE', text:'#5B21B6' },
  other:   { label:'Другое',    icon:'calendar',   grad:'linear-gradient(135deg,#8B5CF6,#A78BFA)', color:'#8B5CF6', light:'#F5F3FF', text:'#6D28D9' },
};

// ── Event statuses ────────────────────────────────────────
const EVENT_STATUS = {
  active:    { label:'Активно',   bg:'#F0FDF4', color:'#15803D', dot:'#22C55E' },
  draft:     { label:'Черновик',  bg:C.p50,     color:C.p700,    dot:C.p400 },
  cancelled: { label:'Отменено',  bg:'#FFF1F2', color:'#BE123C', dot:'#F43F5E' },
  completed: { label:'Завершено', bg:C.n100,    color:C.n600,    dot:C.n400 },
};

// ── Participant statuses ──────────────────────────────────
const PARTICIPANT_STATUS = {
  confirmed: { label:'Идёт',      bg:'#F0FDF4', color:'#15803D', dot:'#22C55E' },
  invited:   { label:'Приглашён', bg:C.p50,     color:C.p700,    dot:C.p400 },
  declined:  { label:'Отказался', bg:'#FFF1F2', color:'#BE123C', dot:'#F43F5E' },
  maybe:     { label:'Возможно',  bg:'#FFFBEB', color:'#B45309', dot:'#F59E0B' },
};

// ── User info map (resolved via GetUsersInfo) ─────────────
// In production: fetch AuthService.GetUsersInfo(user_ids) → map<string, UserInfo>
const USERS_MAP = {
  'u1': { id:'u1', name:'Александр Петров', login:'alex_p' },
  'u2': { id:'u2', name:'Мария Соколова',   login:'masha_s' },
  'u3': { id:'u3', name:'Дмитрий Козлов',   login:'dima_k' },
  'u4': { id:'u4', name:'Анна Новикова',    login:'anna_n' },
  'u5': { id:'u5', name:'Иван Сидоров',     login:'ivan_s' },
  'u6': { id:'u6', name:'Ольга Фёдорова',   login:'olga_f' },
  'u7': { id:'u7', name:'Кирилл Морозов',   login:'kirill_m' },
};

// ── Mock data — EventInfo fields only (per proto) ─────────
// EventInfo: id, title, description, starts_at, duration, status, is_private
// NOTE: location_name, max_participants, participants_count NOT in EventInfo proto
const PUBLIC_EVENTS = [
  { id:'e1', title:'День рождения Саши',                type:'party',   hasImage:true,  description:'Отмечаем день рождения! Будет живая музыка, фуршет и много веселья. Ждём всех друзей.',        starts_at:'2026-05-15T18:00:00Z', duration:240, status:'active',    is_private:false, participant_ids:['u1','u2','u3','u4','u5','u6'] },
  { id:'e2', title:'Q2 Планёрка команды',               type:'work',    hasImage:false, description:'Квартальный синк: итоги Q1, планы Q2, ретро. Подготовьте слайды заранее.',                    starts_at:'2026-04-28T10:00:00Z', duration:90,  status:'active',    is_private:false, participant_ids:['u2','u3','u4'] },
  { id:'e3', title:'Концерт группы «Звёзды»',           type:'concert', hasImage:true,  description:'Живой концерт инди-группы «Звёзды» в уютном клубе. Акустика, атмосфера, приятная компания.',  starts_at:'2026-05-03T20:00:00Z', duration:120, status:'active',    is_private:false, participant_ids:['u3','u4','u5','u6','u7'] },
  { id:'e4', title:'Пикник в Сокольниках',              type:'outdoor', hasImage:true,  description:'Собираемся на пикник в парке. Берите пледы, снеки и хорошее настроение!',                   starts_at:'2026-05-09T13:00:00Z', duration:300, status:'active',    is_private:false, participant_ids:['u1','u5','u6'] },
  { id:'e5', title:'Книжный клуб: «Мастер и Маргарита»',type:'hobby',   hasImage:false, description:'Обсуждаем роман Булгакова. Приходите с закладками и любимыми цитатами.',                     starts_at:'2026-05-06T19:00:00Z', duration:120, status:'active',    is_private:false, participant_ids:['u2','u4'] },
  { id:'e6', title:'Вечеринка на крыше',                type:'party',   hasImage:true,  description:'Закрытая вечеринка на крыше с видом на Москву-реку. DJ-сет, бар, закаты.',                  starts_at:'2026-05-23T21:00:00Z', duration:360, status:'draft',     is_private:false, participant_ids:['u1','u2'] },
  { id:'e7', title:'Командный квиз',                    type:'hobby',   hasImage:false, description:'Интеллектуальный квиз для команд от 2 до 6 человек. Четыре раунда, призы победителям.',       starts_at:'2026-05-07T18:30:00Z', duration:150, status:'active',    is_private:false, participant_ids:['u3','u5','u7','u1'] },
  { id:'e8', title:'Йога в парке',                      type:'outdoor', hasImage:false, description:'Утренняя хатха-йога на свежем воздухе. Коврики с собой, инструктор предоставляется.',        starts_at:'2026-05-10T09:00:00Z', duration:90,  status:'active',    is_private:false, participant_ids:['u4','u6','u7'] },
];

const USER_EVENTS_UPCOMING = [
  { ...PUBLIC_EVENTS[0], my_role:'организатор', event_code:'sasha-bday' },
  { ...PUBLIC_EVENTS[1], my_role:'участник',    event_code:'q2-sync' },
  { ...PUBLIC_EVENTS[3], my_role:'участник',    event_code:'picnic' },
  { ...PUBLIC_EVENTS[5], my_role:'организатор', event_code:'rooftop' },
];

const USER_EVENTS_PAST = [
  { id:'ep1', title:'Новогодняя вечеринка',  type:'party',   hasImage:false, description:'', starts_at:'2025-12-31T22:00:00Z', duration:360, status:'completed', is_private:true,  my_role:'организатор', event_code:'ny2025' },
  { id:'ep2', title:'Квиз «Умники»',         type:'hobby',   hasImage:false, description:'', starts_at:'2026-03-14T18:30:00Z', duration:120, status:'cancelled',  is_private:false, my_role:'участник',    event_code:'quiz-umniki' },
  { id:'ep3', title:'Корпоратив Q1',         type:'work',    hasImage:false, description:'', starts_at:'2026-03-28T19:00:00Z', duration:180, status:'completed',  is_private:true,  my_role:'участник',    event_code:'corp-q1' },
];

// Event detail — participants per proto (no name in ParticipantInfo; resolved via GetUsersInfo)
const EVENT_DETAIL = {
  ...PUBLIC_EVENTS[0],
  event_code: 'sasha-bday',
  is_private: true,
  // ParticipantInfo: participant_id, role, status
  participants: [
    { participant_id:'u1', role:'организатор', status:'confirmed' },
    { participant_id:'u2', role:'участник',    status:'confirmed' },
    { participant_id:'u3', role:'участник',    status:'invited'   },
    { participant_id:'u4', role:'участник',    status:'confirmed' },
    { participant_id:'u5', role:'участник',    status:'declined'  },
    { participant_id:'u6', role:'участник',    status:'confirmed' },
    { participant_id:'u7', role:'участник',    status:'invited'   },
  ],
  // ChecklistItemInfo: id, title, quantity, unit, buyer_id, is_purchased
  checklist: [
    { id:'c1', title:'Шары воздушные', quantity:20, unit:'шт.', is_purchased:true,  buyer_id:'u2' },
    { id:'c2', title:'Торт именинный',  quantity:1,  unit:'шт.', is_purchased:false, buyer_id:null },
    { id:'c3', title:'Напитки',         quantity:5,  unit:'уп.', is_purchased:true,  buyer_id:'u3' },
    { id:'c4', title:'Салфетки',        quantity:3,  unit:'уп.', is_purchased:false, buyer_id:null },
    { id:'c5', title:'Гирлянда',        quantity:2,  unit:'шт.', is_purchased:false, buyer_id:null },
  ],
};

// Current authenticated user (UserInfo from AuthService)
const CURRENT_USER = { id:'u1', name:'Александр Петров', login:'alex_p', email:'alex@example.com' };

// ── Helpers ───────────────────────────────────────────────
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', { day:'numeric', month:'long' });
}
function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('ru-RU', { hour:'2-digit', minute:'2-digit' });
}
function formatDuration(min) {
  if (!min) return '';
  const h = Math.floor(min / 60), m = min % 60;
  return h > 0 ? (m > 0 ? `${h} ч ${m} мин` : `${h} ч`) : `${m} мин`;
}
function resolveUser(uid) { return USERS_MAP[uid] || { id:uid, name:'Участник', login:uid }; }

// ── Icon (Lucide) ─────────────────────────────────────────
const Icon = ({ name, size=16, color='currentColor', weight=1.8, style:s }) =>
  React.createElement('i', {
    'data-lucide': name,
    style: { width:size, height:size, color, strokeWidth:weight,
             display:'inline-block', flexShrink:0, verticalAlign:'middle', ...s }
  });

// ── Avatar ────────────────────────────────────────────────
const AVATAR_GRADS = [
  'linear-gradient(135deg,#8B5CF6,#A78BFA)',
  'linear-gradient(135deg,#14B8A6,#2DD4BF)',
  'linear-gradient(135deg,#F43F5E,#FB7185)',
  'linear-gradient(135deg,#6D28D9,#8B5CF6)',
  'linear-gradient(135deg,#0D9488,#14B8A6)',
  'linear-gradient(135deg,#7C3AED,#EC4899)',
  'linear-gradient(135deg,#5B21B6,#7C3AED)',
];
const Avatar = ({ name='?', size=36, index=0 }) => {
  const grad = AVATAR_GRADS[index % AVATAR_GRADS.length];
  const initials = name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', background:grad,
      display:'flex', alignItems:'center', justifyContent:'center',
      color:'#fff', fontWeight:700, fontSize:size*0.36, flexShrink:0,
      fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
      {initials}
    </div>
  );
};

// ── Badge ─────────────────────────────────────────────────
const Badge = ({ children, bg, color, dot }) => (
  <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px',
    borderRadius:999, background:bg, color, fontSize:12, fontWeight:600,
    fontFamily:"'Inter',sans-serif", lineHeight:1.5, whiteSpace:'nowrap' }}>
    {dot && <span style={{ width:6, height:6, borderRadius:'50%', background:dot, flexShrink:0 }} />}
    {children}
  </span>
);

const StatusBadge = ({ status }) => {
  const s = EVENT_STATUS[status] || EVENT_STATUS.draft;
  return <Badge bg={s.bg} color={s.color} dot={s.dot}>{s.label}</Badge>;
};
const TypeBadge = ({ type }) => {
  const t = EVENT_TYPES[type] || EVENT_TYPES.other;
  return <Badge bg={t.light} color={t.text}>{t.label}</Badge>;
};

// ── EventTypeIcon ─────────────────────────────────────────
const EventTypeIcon = ({ type, size=44, iconSize=22 }) => {
  const t = EVENT_TYPES[type] || EVENT_TYPES.other;
  return (
    <div style={{ width:size, height:size, borderRadius:size*0.3, background:t.grad,
      display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
      boxShadow:`0 4px 12px rgba(139,92,246,0.25)` }}>
      <Icon name={t.icon} size={iconSize} color='rgba(255,255,255,0.95)' weight={1.8} />
    </div>
  );
};

// ── EventGradientHero ─────────────────────────────────────
const EventGradientHero = ({ type, height=180, children }) => {
  const t = EVENT_TYPES[type] || EVENT_TYPES.other;
  return (
    <div style={{ height, background:t.grad, position:'relative', overflow:'hidden',
      display:'flex', alignItems:'center', justifyContent:'center' }}>
      <i data-lucide={t.icon} style={{ width:height*0.6, height:height*0.6,
        color:'rgba(255,255,255,0.10)', strokeWidth:1, position:'absolute', right:-16, bottom:-16 }} />
      <i data-lucide={t.icon} style={{ width:height*0.3, height:height*0.3,
        color:'rgba(255,255,255,0.14)', strokeWidth:1.2, position:'absolute', left:24, top:16 }} />
      {children}
    </div>
  );
};

// ── Pill button ───────────────────────────────────────────
const PillBtn = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{
    padding:'7px 18px', borderRadius:999, border:'none', cursor:'pointer',
    fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600,
    background: active ? C.p500 : C.n100,
    color: active ? '#fff' : C.n500,
    transition:'all 150ms',
    boxShadow: active ? `0 2px 8px rgba(139,92,246,0.35)` : 'none',
  }}>{label}</button>
);

// ── Auth modal ────────────────────────────────────────────
// Register → RegisterRequest: email, login, name, password → RegisterResponse: access_token
// Login    → LoginRequest: email, password              → LoginResponse: access_token
const AuthModal = ({ onClose, onAuth }) => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email:'', password:'', name:'', login:'' });
  const upd = (k, v) => setForm(f => ({...f, [k]:v}));
  const inp = {
    width:'100%', border:`1.5px solid ${C.n200}`, borderRadius:10, padding:'11px 14px',
    fontFamily:"'Inter',sans-serif", fontSize:14, color:C.n800, outline:'none',
    background:C.n50, boxSizing:'border-box', transition:'border-color 150ms',
  };
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(28,25,23,0.55)',
      backdropFilter:'blur(4px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }}
      onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:C.n0, borderRadius:20, padding:'32px', width:400,
        boxShadow:'0 24px 64px rgba(0,0,0,0.22)', display:'flex', flexDirection:'column', gap:20,
      }}>
        {/* Logo */}
        <div style={{ textAlign:'center' }}>
          <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center',
            width:56, height:56, borderRadius:18, background:`linear-gradient(135deg,${C.p500},${C.t500})`,
            marginBottom:12, boxShadow:`0 8px 24px rgba(139,92,246,0.35)` }}>
            <Icon name="sparkles" size={26} color="#fff" weight={2} />
          </div>
          <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:22,
            color:C.n900, marginBottom:4 }}>
            {mode === 'login' ? 'Войти в Eventify' : 'Создать аккаунт'}
          </h2>
          <p style={{ fontSize:13, color:C.n400, fontFamily:"'Inter',sans-serif" }}>
            {mode === 'login' ? 'Рады видеть тебя снова!' : 'Начни организовывать события'}
          </p>
        </div>

        {/* Toggle */}
        <div style={{ display:'flex', background:C.n100, borderRadius:10, padding:4 }}>
          {[{id:'login',label:'Войти'},{id:'register',label:'Регистрация'}].map(({id,label})=>(
            <button key={id} onClick={()=>setMode(id)} style={{
              flex:1, padding:'8px', borderRadius:8, border:'none', cursor:'pointer',
              fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600,
              background: mode===id ? C.n0 : 'transparent',
              color: mode===id ? C.n900 : C.n400,
              boxShadow: mode===id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition:'all 150ms',
            }}>{label}</button>
          ))}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {mode === 'register' && <>
            <input placeholder="Имя" value={form.name} onChange={e=>upd('name',e.target.value)} style={inp} />
            <input placeholder="Логин" value={form.login} onChange={e=>upd('login',e.target.value)} style={inp} />
          </>}
          <input placeholder="Email" type="email" value={form.email} onChange={e=>upd('email',e.target.value)} style={inp} />
          <input placeholder="Пароль" type="password" value={form.password} onChange={e=>upd('password',e.target.value)} style={inp} />
        </div>

        <button onClick={()=>{ onAuth(); onClose(); }} style={{
          width:'100%', padding:'13px', background:`linear-gradient(135deg,${C.p500},${C.p600})`,
          color:'#fff', border:'none', borderRadius:10,
          fontFamily:"'Inter',sans-serif", fontWeight:700, fontSize:15, cursor:'pointer',
          boxShadow:`0 4px 20px rgba(139,92,246,0.40)`,
        }}>
          {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
        </button>
      </div>
    </div>
  );
};

// ── Navbar ────────────────────────────────────────────────
const Navbar = ({ page, onNavigate, onAuthOpen }) => (
  <nav style={{ background:'rgba(253,252,251,0.92)', backdropFilter:'blur(16px)',
    borderBottom:`1px solid ${C.border}`, position:'sticky', top:0, zIndex:200,
    display:'flex', alignItems:'center', padding:'0 40px', height:64, gap:32 }}>

    <div onClick={()=>onNavigate('home')} style={{ display:'flex', alignItems:'center',
      gap:10, cursor:'pointer', flexShrink:0 }}>
      <img src="assets/logo.svg" alt="Eventify" style={{ height:28 }} />
    </div>

    <div style={{ display:'flex', gap:4, flex:1 }}>
      {[{id:'home',label:'Ивенты'},{id:'user',label:'Мои ивенты'}].map(({id,label})=>(
        <button key={id} onClick={()=>onNavigate(id)} style={{
          padding:'8px 16px', borderRadius:10, border:'none', cursor:'pointer',
          fontFamily:"'Inter',sans-serif", fontSize:14, fontWeight:600,
          background: page===id ? C.p100 : 'transparent',
          color: page===id ? C.p700 : C.n500,
          transition:'all 150ms',
        }}>{label}</button>
      ))}
    </div>

    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
      <button onClick={()=>onNavigate('event')} style={{
        display:'flex', alignItems:'center', gap:7, padding:'9px 20px', borderRadius:10,
        border:'none', cursor:'pointer',
        background:`linear-gradient(135deg,${C.p500},${C.p600})`, color:'#fff',
        fontFamily:"'Inter',sans-serif", fontSize:14, fontWeight:600,
        boxShadow:`0 2px 10px rgba(139,92,246,0.40)`,
      }}>
        <Icon name="plus" size={16} color="#fff" weight={2.5} />
        Создать ивент
      </button>
      <div onClick={()=>onNavigate('user')} style={{ cursor:'pointer' }}>
        <Avatar name={CURRENT_USER.name} size={38} index={0} />
      </div>
    </div>
  </nav>
);

Object.assign(window, {
  C, EVENT_TYPES, EVENT_STATUS, PARTICIPANT_STATUS, USERS_MAP,
  PUBLIC_EVENTS, USER_EVENTS_UPCOMING, USER_EVENTS_PAST, EVENT_DETAIL, CURRENT_USER,
  formatDate, formatTime, formatDuration, resolveUser,
  Icon, Avatar, Badge, StatusBadge, TypeBadge, EventTypeIcon, EventGradientHero,
  PillBtn, AuthModal, Navbar, AVATAR_GRADS,
});
