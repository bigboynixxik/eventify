// eventify_home.jsx — Home Page (purple theme, simple search, proto-accurate)
const HomePage = ({ onNavigate, onSelectEvent }) => {
  const { useState, useEffect } = React;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // ListEvents: filters title+description (single search box covers both)
  const filtered = PUBLIC_EVENTS.filter(e => {
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
  });

  const withImage    = filtered.filter(e => e.hasImage);
  const withoutImage = filtered.filter(e => !e.hasImage);

  useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  return (
    <div style={{ minHeight:'100vh', background:C.bg }}>

      {/* ── Hero ───────────────────────────────────────── */}
      <div style={{
        background:`linear-gradient(135deg, ${C.p900} 0%, ${C.p700} 55%, #7C3AED 100%)`,
        padding:'64px 40px 56px', position:'relative', overflow:'hidden',
      }}>
        <div style={{ position:'absolute', top:-80, right:-80, width:340, height:340,
          borderRadius:'50%', background:'rgba(167,139,250,0.15)' }} />
        <div style={{ position:'absolute', bottom:-60, left:200, width:220, height:220,
          borderRadius:'50%', background:'rgba(20,184,166,0.12)' }} />
        <div style={{ position:'absolute', top:40, right:160, width:140, height:140,
          borderRadius:'50%', background:'rgba(251,113,133,0.10)' }} />

        <div style={{ maxWidth:720, position:'relative', zIndex:1, margin:'0 auto', textAlign:'center' }}>
          <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:46,
            color:'#fff', lineHeight:1.12, letterSpacing:'-0.025em', marginBottom:18 }}>
            Создавай события.<br />Объединяй людей.
          </h1>
          <p style={{ fontFamily:"'Inter',sans-serif", fontSize:17, color:'rgba(255,255,255,0.68)',
            lineHeight:1.65, marginBottom:36, maxWidth:480, margin:'0 auto 36px' }}>
            Eventify — сервис для создания и управления событиями: от вечеринок и концертов до рабочих встреч и пикников.
          </p>

          {/* ── Simple search (ListEvents: title + description filter) ── */}
          <div style={{ display:'flex', alignItems:'center', maxWidth:560, margin:'0 auto',
            background:'rgba(255,255,255,0.95)', borderRadius:14, padding:'14px 20px',
            boxShadow:'0 8px 32px rgba(0,0,0,0.20)' }}>
            <Icon name="search" size={18} color={C.p500} weight={2} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск ивентов…"
              style={{ flex:1, border:'none', outline:'none', background:'transparent',
                fontSize:15, fontFamily:"'Inter',sans-serif", color:C.n800, margin:'0 12px' }}
            />
            {search && (
              <button onClick={()=>setSearch('')} style={{ background:'none', border:'none',
                cursor:'pointer', padding:0, display:'flex', alignItems:'center' }}>
                <Icon name="x" size={16} color={C.n400} weight={2} />
              </button>
            )}
          </div>

          {/* ── Join by code — JoinEvent: event_code ── */}
          <div style={{ display:'flex', alignItems:'center', gap:8, maxWidth:560, margin:'10px auto 0',
            justifyContent:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:0,
              background:'rgba(255,255,255,0.12)', borderRadius:10,
              border:'1px solid rgba(255,255,255,0.22)', overflow:'hidden' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px' }}>
                <Icon name="key-round" size={14} color='rgba(255,255,255,0.7)' />
                <input placeholder="Вступить по коду…" className="code-input"
                  style={{ border:'none', outline:'none', background:'transparent',
                    fontSize:13, fontFamily:"'Inter',sans-serif",
                    color:'#fff', width:160 }} />
              </div>
              <button style={{
                padding:'8px 16px', background:'rgba(255,255,255,0.18)', border:'none',
                borderLeft:'1px solid rgba(255,255,255,0.18)', cursor:'pointer',
                fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600,
                color:'#fff', whiteSpace:'nowrap',
              }}>Войти</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Type filter pills ───────────────────────────── */}
      <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`,
        padding:'14px 40px', display:'flex', gap:8, flexWrap:'wrap', alignItems:'center', justifyContent:'center' }}>
        <PillBtn label="Все" active={typeFilter==='all'} onClick={()=>setTypeFilter('all')} />
        {Object.entries(EVENT_TYPES).map(([id, t]) => (
          <PillBtn key={id} label={t.label} active={typeFilter===id} onClick={()=>setTypeFilter(id)} />
        ))}
        {(search || typeFilter !== 'all') && (
          <button onClick={()=>{ setSearch(''); setTypeFilter('all'); }} style={{
            marginLeft:'auto', display:'flex', alignItems:'center', gap:6,
            padding:'7px 16px', background:C.n100, color:C.n500, border:'none',
            borderRadius:999, fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600,
            cursor:'pointer',
          }}>
            <Icon name="x" size={13} color={C.n400} weight={2.5} />
            Сбросить
          </button>
        )}
      </div>

      {/* ── Content ────────────────────────────────────── */}
      <div style={{ maxWidth:1280, margin:'0 auto', padding:'40px 40px 80px' }}>

        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'80px 0' }}>
            <div style={{ width:72, height:72, borderRadius:24, background:C.p50,
              display:'flex', alignItems:'center', justifyContent:'center',
              margin:'0 auto 16px' }}>
              <Icon name="calendar-x" size={32} color={C.p400} />
            </div>
            <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:18,
              fontWeight:700, color:C.n400, marginBottom:6 }}>ивентов не найдено</p>
            <p style={{ fontSize:14, color:C.n300, fontFamily:"'Inter',sans-serif" }}>
              Попробуйте изменить поисковый запрос
            </p>
          </div>
        )}

        {/* Cards WITH image — gradient hero grid */}
        {withImage.length > 0 && (
          <section style={{ marginBottom:48 }}>
            <SectionHeader title="Ближайшие ивенты" count={withImage.length} />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:20 }}>
              {withImage.map(e => <CardWithImage key={e.id} event={e} onSelect={onSelectEvent} />)}
            </div>
          </section>
        )}

        {/* Cards WITHOUT image — compact list */}
        {withoutImage.length > 0 && (
          <section>
            <SectionHeader title="Встречи и хобби" count={withoutImage.length} />
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {withoutImage.map(e => <CardCompact key={e.id} event={e} onSelect={onSelectEvent} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

// ── Section header ────────────────────────────────────────
const SectionHeader = ({ title, count }) => (
  <div style={{ display:'flex', alignItems:'baseline', justifyContent:'space-between', marginBottom:20 }}>
    <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:20,
      color:C.n900, letterSpacing:'-0.01em' }}>{title}</h2>
    <span style={{ fontSize:13, color:C.n400, fontFamily:"'Inter',sans-serif" }}>{count} событий</span>
  </div>
);

// ── Card WITH gradient image hero ─────────────────────────
// Shows only EventInfo fields: title, description, starts_at, duration, status, is_private
const CardWithImage = ({ event: e, onSelect }) => {
  const t = EVENT_TYPES[e.type] || EVENT_TYPES.other;
  return (
    <div onClick={()=>onSelect(e)} style={{
      background:C.surface, borderRadius:20, overflow:'hidden', cursor:'pointer',
      boxShadow:'0 2px 8px rgba(139,92,246,0.08), 0 1px 3px rgba(0,0,0,0.06)',
      transition:'transform 200ms, box-shadow 200ms',
      display:'flex', flexDirection:'column', border:`1px solid ${C.border}`,
    }}
    onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(139,92,246,0.18)'; }}
    onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 2px 8px rgba(139,92,246,0.08), 0 1px 3px rgba(0,0,0,0.06)'; }}>

      <EventGradientHero type={e.type} height={172}>
        <div style={{ position:'absolute', inset:0,
          background:'linear-gradient(to top,rgba(0,0,0,0.42) 0%,transparent 55%)' }} />
        <div style={{ position:'absolute', top:14, left:14, right:14,
          display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
          <Badge bg='rgba(255,255,255,0.20)' color='#fff'>{t.label}</Badge>
          {e.is_private && (
            <span style={{ display:'inline-flex', alignItems:'center', gap:5,
              background:'rgba(0,0,0,0.28)', backdropFilter:'blur(6px)',
              color:'rgba(255,255,255,0.92)', fontSize:11, fontWeight:600,
              padding:'4px 10px', borderRadius:999, fontFamily:"'Inter',sans-serif" }}>
              <Icon name="lock" size={11} color="rgba(255,255,255,0.92)" /> Приватное
            </span>
          )}
        </div>
      </EventGradientHero>

      <div style={{ padding:'18px 20px 20px', flex:1, display:'flex', flexDirection:'column', gap:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <StatusBadge status={e.status} />
        </div>
        <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:17,
          color:C.n900, lineHeight:1.3, flex:1 }}>{e.title}</h3>
        <p style={{ fontFamily:"'Inter',sans-serif", fontSize:13, color:C.n500, lineHeight:1.6,
          display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          {e.description}
        </p>
        <div style={{ display:'flex', gap:16, paddingTop:10, borderTop:`1px solid ${C.borderLight}` }}>
          <span style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:C.n600,
            fontFamily:"'Inter',sans-serif" }}>
            <Icon name="calendar" size={14} color={C.p400} />
            {formatDate(e.starts_at)} · {formatTime(e.starts_at)}
          </span>
          <span style={{ display:'flex', alignItems:'center', gap:6, fontSize:13, color:C.n600,
            fontFamily:"'Inter',sans-serif" }}>
            <Icon name="clock" size={14} color={C.p400} />
            {formatDuration(e.duration)}
          </span>
        </div>

        {/* Participant preview + Join button */}
        <AvatarFooter ids={e.participant_ids||[]} onJoin={ev=>{ ev.stopPropagation(); onSelect(e); }} status={e.status} />
      </div>
    </div>
  );
};

// ── Avatar footer: stack + names label + join btn ─────────
const AvatarFooter = ({ ids, onJoin, status }) => {
  const shown  = ids.slice(0, 3).map(resolveUser);
  const extra  = ids.length - shown.length;
  const label  = shown.length === 0 ? 'Пока нет участников'
    : shown.map(u => u.name.split(' ')[0]).join(', ')
      + (extra > 0 ? ` и ещё ${extra}` : '');

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
      paddingTop:12, borderTop:`1px solid ${C.borderLight}`, gap:8 }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, minWidth:0 }}>
        {/* Overlapping avatars */}
        <div style={{ display:'flex' }}>
          {shown.map((u, i) => (
            <div key={u.id} style={{ marginLeft: i===0 ? 0 : -8, zIndex: shown.length-i,
              position:'relative', border:`2px solid ${C.surface}`, borderRadius:'50%' }}>
              <Avatar name={u.name} size={26} index={i} />
            </div>
          ))}
        </div>
        <span style={{ fontSize:12, color:C.n500, fontFamily:"'Inter',sans-serif",
          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 }}>
          {label}
        </span>
      </div>
      {status === 'active' && (
        <button onClick={onJoin} style={{
          padding:'7px 16px', borderRadius:8, border:'none', cursor:'pointer', flexShrink:0,
          background:`linear-gradient(135deg,${C.p500},${C.p600})`, color:'#fff',
          fontFamily:"'Inter',sans-serif", fontSize:12, fontWeight:700,
          boxShadow:`0 2px 8px rgba(139,92,246,0.35)`,
        }}>Вступить</button>
      )}
    </div>
  );
};

// ── Card WITHOUT image (compact) ──────────────────────────
const CardCompact = ({ event: e, onSelect }) => {
  const t = EVENT_TYPES[e.type] || EVENT_TYPES.other;
  return (
    <div onClick={()=>onSelect(e)} style={{
      background:C.surface, borderRadius:14, overflow:'hidden', cursor:'pointer',
      display:'flex', alignItems:'stretch', border:`1px solid ${C.border}`,
      boxShadow:'0 1px 4px rgba(139,92,246,0.06)',
      transition:'box-shadow 180ms, border-color 180ms',
    }}
    onMouseEnter={e=>{ e.currentTarget.style.boxShadow='0 6px 24px rgba(139,92,246,0.15)'; e.currentTarget.style.borderColor=C.p300; }}
    onMouseLeave={e=>{ e.currentTarget.style.boxShadow='0 1px 4px rgba(139,92,246,0.06)'; e.currentTarget.style.borderColor=C.border; }}>

      {/* Colour strip */}
      <div style={{ width:5, background:t.grad, flexShrink:0 }} />

      {/* Icon */}
      <div style={{ padding:'18px 16px', display:'flex', alignItems:'center' }}>
        <EventTypeIcon type={e.type} size={46} iconSize={20} />
      </div>

      {/* Info */}
      <div style={{ flex:1, padding:'16px 4px', minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6, flexWrap:'wrap' }}>
          <TypeBadge type={e.type} />
          <StatusBadge status={e.status} />
          {e.is_private && (
            <span style={{ fontSize:11, color:C.n400, fontFamily:"'Inter',sans-serif",
              display:'inline-flex', alignItems:'center', gap:3 }}>
              <Icon name="lock" size={11} color={C.n400} /> Приватное
            </span>
          )}
        </div>
        <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:15,
          color:C.n900, marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {e.title}
        </h3>
        <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
          <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, color:C.n500,
            fontFamily:"'Inter',sans-serif" }}>
            <Icon name="calendar" size={13} color={C.p400} />
            {formatDate(e.starts_at)} · {formatTime(e.starts_at)}
          </span>
          <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, color:C.n500,
            fontFamily:"'Inter',sans-serif" }}>
            <Icon name="clock" size={13} color={C.p400} />
            {formatDuration(e.duration)}
          </span>
        </div>
      </div>

      {/* Arrow */}
      <div style={{ padding:'18px 20px', display:'flex', alignItems:'center' }}>
        <div style={{ width:32, height:32, borderRadius:10, background:C.p50,
          display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon name="arrow-right" size={15} color={C.p500} weight={2} />
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { HomePage, CardWithImage, CardCompact, SectionHeader });
