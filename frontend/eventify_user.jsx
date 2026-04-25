// eventify_user.jsx — User Page (purple theme, proto-accurate, + Telegram)
const UserPage = ({ onNavigate, onSelectEvent }) => {
  const { useState, useEffect } = React;
  const [tab, setTab] = useState('upcoming');
  const [tgLinked, setTgLinked] = useState(false);
  const [tgToken, setTgToken] = useState(null);

  // GenerateTgLink → returns token
  const handleGenerateTgLink = () => {
    const token = 'tg_' + Math.random().toString(36).slice(2, 14);
    setTgToken(token);
  };

  useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  return (
    <div style={{ minHeight:'100vh', background:C.bg }}>
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 40px 80px',
        display:'flex', gap:32, alignItems:'flex-start' }}>

        {/* ── Sidebar ───────────────────────────────────── */}
        <aside style={{ width:300, flexShrink:0, display:'flex', flexDirection:'column',
          gap:16, position:'sticky', top:88 }}>

          {/* Profile card */}
          <div style={{ background:C.surface, borderRadius:20, overflow:'hidden',
            boxShadow:'0 4px 20px rgba(139,92,246,0.10)', border:`1px solid ${C.border}` }}>
            <div style={{ height:76, background:`linear-gradient(135deg,${C.p700},${C.p500},${C.t500})` }} />
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center',
              padding:'0 24px 24px', marginTop:-36 }}>
              <div style={{ border:`4px solid ${C.surface}`, borderRadius:'50%', marginBottom:12 }}>
                <Avatar name={CURRENT_USER.name} size={64} index={0} />
              </div>
              <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:18,
                color:C.n900, marginBottom:2, textAlign:'center' }}>{CURRENT_USER.name}</h2>
              <span style={{ fontSize:12, color:C.p500, fontFamily:"'Inter',sans-serif",
                fontWeight:600, marginBottom:4 }}>@{CURRENT_USER.login}</span>
              <span style={{ fontSize:12, color:C.n400, fontFamily:"'Inter',sans-serif",
                marginBottom:16 }}>{CURRENT_USER.email}</span>

              {/* Stats */}
              <div style={{ display:'flex', width:'100%', borderTop:`1px solid ${C.borderLight}`,
                paddingTop:16, gap:4 }}>
                {[
                  { label:'Событий', value: USER_EVENTS_UPCOMING.length + USER_EVENTS_PAST.length },
                  { label:'Активных', value: USER_EVENTS_UPCOMING.length },
                  { label:'Прошло',   value: USER_EVENTS_PAST.filter(e=>e.status==='completed').length },
                ].map(({ label, value }) => (
                  <div key={label} style={{ flex:1, textAlign:'center' }}>
                    <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800,
                      fontSize:22, color:C.p600 }}>{value}</div>
                    <div style={{ fontSize:11, color:C.n400, fontFamily:"'Inter',sans-serif",
                      fontWeight:500, marginTop:1 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Join by code — JoinEvent: event_code */}
          <div style={{ background:C.surface, borderRadius:16, padding:'18px',
            border:`1px solid ${C.border}`, boxShadow:'0 2px 8px rgba(139,92,246,0.06)' }}>
            <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:14,
              color:C.n800, marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
              <Icon name="key-round" size={15} color={C.p500} />
              Вступить по коду
            </h3>
            <div style={{ display:'flex', gap:8 }}>
              <input placeholder="Код события…"
                style={{ flex:1, border:`1.5px solid ${C.n200}`, borderRadius:10, padding:'9px 12px',
                  fontFamily:"'Inter',sans-serif", fontSize:13, color:C.n800, outline:'none',
                  background:C.n50, transition:'border-color 150ms' }} />
              <button style={{ padding:'9px 14px', background:`linear-gradient(135deg,${C.p500},${C.p600})`,
                color:'#fff', border:'none', borderRadius:10, cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center',
                boxShadow:`0 2px 8px rgba(139,92,246,0.35)` }}>
                <Icon name="arrow-right" size={16} color="#fff" weight={2.5} />
              </button>
            </div>
          </div>

          {/* Telegram — GenerateTgLink + BindTelegram */}
          <div style={{ background: tgLinked ? C.okBg : C.p50, borderRadius:16, padding:'18px',
            border:`1.5px solid ${tgLinked ? C.okBorder : C.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ width:34, height:34, borderRadius:10,
                background: tgLinked ? C.ok : C.p500,
                display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon name="send" size={16} color="#fff" />
              </div>
              <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:14,
                color: tgLinked ? C.ok700 : C.n800 }}>
                {tgLinked ? 'Telegram привязан ✓' : 'Привязать Telegram'}
              </h3>
            </div>
            {!tgLinked && (
              <>
                <p style={{ fontSize:12, color:C.n500, fontFamily:"'Inter',sans-serif",
                  lineHeight:1.5, marginBottom:12 }}>
                  Получайте уведомления о событиях в Telegram
                </p>
                {/* GenerateTgLink → token */}
                {!tgToken ? (
                  <button onClick={handleGenerateTgLink} style={{
                    width:'100%', padding:'9px', background:`linear-gradient(135deg,${C.p500},${C.p600})`,
                    color:'#fff', border:'none', borderRadius:10, fontFamily:"'Inter',sans-serif",
                    fontSize:13, fontWeight:600, cursor:'pointer' }}>
                    Создать токен привязки
                  </button>
                ) : (
                  <div>
                    <div style={{ background:C.surface, borderRadius:8, padding:'10px 12px',
                      border:`1px dashed ${C.p300}`, marginBottom:10 }}>
                      <div style={{ fontSize:11, color:C.n400, fontFamily:"'Inter',sans-serif",
                        marginBottom:4 }}>Ваш токен:</div>
                      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:13,
                        fontWeight:600, color:C.p700, wordBreak:'break-all' }}>{tgToken}</div>
                    </div>
                    {/* BindTelegram */}
                    <button onClick={()=>{ setTgLinked(true); setTgToken(null); }} style={{
                      width:'100%', padding:'9px', background:C.ok,
                      color:'#fff', border:'none', borderRadius:10, fontFamily:"'Inter',sans-serif",
                      fontSize:13, fontWeight:600, cursor:'pointer' }}>
                      Подтвердить привязку
                    </button>
                  </div>
                )}
              </>
            )}
            {tgLinked && (
              <p style={{ fontSize:12, color:C.ok700, fontFamily:"'Inter',sans-serif" }}>
                Уведомления о ваших событиях будут приходить в Telegram
              </p>
            )}
          </div>
        </aside>

        {/* ── Main ──────────────────────────────────────── */}
        <main style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
            <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:26,
              color:C.n900, letterSpacing:'-0.02em' }}>Мои ивенты</h1>
            <button onClick={()=>onNavigate('event')} style={{
              display:'flex', alignItems:'center', gap:8, padding:'10px 20px',
              background:`linear-gradient(135deg,${C.p500},${C.p600})`, color:'#fff',
              border:'none', borderRadius:10, fontFamily:"'Inter',sans-serif",
              fontWeight:600, fontSize:14, cursor:'pointer',
              boxShadow:`0 2px 10px rgba(139,92,246,0.40)`,
            }}>
              <Icon name="plus" size={16} color="#fff" weight={2.5} />
              Создать ивент
            </button>
          </div>

          {/* Tabs — ListUserEvents → split by status/date */}
          <div style={{ display:'flex', gap:0, marginBottom:24,
            background:C.n100, borderRadius:12, padding:4, width:'fit-content' }}>
            {[
              { id:'upcoming', label:'Предстоящие',           count: USER_EVENTS_UPCOMING.length },
              { id:'past',     label:'Прошедшие / Отменённые', count: USER_EVENTS_PAST.length },
            ].map(({ id, label, count }) => (
              <button key={id} onClick={()=>setTab(id)} style={{
                padding:'9px 22px', borderRadius:10, border:'none', cursor:'pointer',
                fontFamily:"'Inter',sans-serif", fontSize:14, fontWeight:600,
                background: tab===id ? C.surface : 'transparent',
                color: tab===id ? C.n900 : C.n400,
                boxShadow: tab===id ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                transition:'all 150ms',
                display:'flex', alignItems:'center', gap:8,
              }}>
                {label}
                <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center',
                  width:20, height:20, borderRadius:'50%', fontSize:11,
                  background: tab===id ? C.p500 : C.n200,
                  color: tab===id ? '#fff' : C.n400, fontWeight:700 }}>
                  {count}
                </span>
              </button>
            ))}
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {tab === 'upcoming' && USER_EVENTS_UPCOMING.map(e =>
              <UserEventCard key={e.id} event={e} onSelect={onSelectEvent} />
            )}
            {tab === 'past' && USER_EVENTS_PAST.map(e =>
              <UserEventCard key={e.id} event={e} onSelect={onSelectEvent} muted />
            )}
            {((tab==='upcoming' && USER_EVENTS_UPCOMING.length===0) ||
              (tab==='past'     && USER_EVENTS_PAST.length===0)) && (
              <EmptyState icon="calendar" text="Ивентов пока нет" sub="Создайте событие или вступите по коду" />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

// ── User event card ───────────────────────────────────────
const UserEventCard = ({ event: e, onSelect, muted }) => {
  const t = EVENT_TYPES[e.type] || EVENT_TYPES.other;
  const isOrganiser = e.my_role === 'организатор';
  return (
    <div onClick={()=>onSelect(e)} style={{
      background: muted ? C.n50 : C.surface,
      borderRadius:16, border:`1px solid ${muted ? C.n200 : C.border}`,
      boxShadow: muted ? 'none' : '0 2px 8px rgba(139,92,246,0.07)',
      display:'flex', alignItems:'stretch', overflow:'hidden',
      opacity: muted ? 0.80 : 1, cursor:'pointer',
      transition:'box-shadow 180ms, border-color 180ms',
    }}
    onMouseEnter={ev=>{ if(!muted){ ev.currentTarget.style.boxShadow='0 8px 28px rgba(139,92,246,0.18)'; ev.currentTarget.style.borderColor=C.p300; } }}
    onMouseLeave={ev=>{ ev.currentTarget.style.boxShadow=muted?'none':'0 2px 8px rgba(139,92,246,0.07)'; ev.currentTarget.style.borderColor=muted?C.n200:C.border; }}>

      <div style={{ width:5, background: muted ? C.n300 : t.grad, flexShrink:0 }} />
      <div style={{ padding:'18px 16px', display:'flex', alignItems:'center' }}>
        <EventTypeIcon type={e.type} size={48} iconSize={20} />
      </div>
      <div style={{ flex:1, padding:'18px 0', minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:7, flexWrap:'wrap' }}>
          <StatusBadge status={e.status} />
          <TypeBadge type={e.type} />
          {isOrganiser && (
            <Badge bg={C.p50} color={C.p700}>
              <Icon name="crown" size={11} color={C.p600} />&nbsp;Организатор
            </Badge>
          )}
          {e.is_private && (
            <Badge bg={C.n100} color={C.n500}>
              <Icon name="lock" size={11} color={C.n400} />&nbsp;Приватное
            </Badge>
          )}
        </div>
        <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:16,
          color: muted ? C.n400 : C.n900, marginBottom:5,
          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.title}</h3>
        <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
          <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13,
            color:C.n500, fontFamily:"'Inter',sans-serif" }}>
            <Icon name="calendar" size={13} color={C.p400} />
            {formatDate(e.starts_at)} · {formatTime(e.starts_at)}
          </span>
          <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13,
            color:C.n500, fontFamily:"'Inter',sans-serif" }}>
            <Icon name="clock" size={13} color={C.p400} />
            {formatDuration(e.duration)}
          </span>
        </div>
      </div>

      <div style={{ padding:'18px 20px', display:'flex', flexDirection:'column',
        alignItems:'flex-end', justifyContent:'center', gap:8, flexShrink:0 }}>
        {!muted && (
          <button onClick={ev=>{ ev.stopPropagation(); onSelect(e); }} style={{
            padding:'8px 18px', background:`linear-gradient(135deg,${C.p500},${C.p600})`,
            color:'#fff', border:'none', borderRadius:8,
            fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600, cursor:'pointer',
            boxShadow:`0 2px 8px rgba(139,92,246,0.35)`,
          }}>Открыть</button>
        )}
        {/* LeaveEvent — only participant, not organiser */}
        {!muted && !isOrganiser && e.status === 'active' && (
          <button onClick={ev=>ev.stopPropagation()} style={{
            padding:'7px 18px', background:'transparent', color:C.errText,
            border:`1.5px solid ${C.errBorder}`, borderRadius:8,
            fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600, cursor:'pointer',
          }}>Выйти</button>
        )}
        {/* CancelEvent — organiser only, can_edit_event */}
        {!muted && isOrganiser && (e.status==='active'||e.status==='draft') && (
          <button onClick={ev=>ev.stopPropagation()} style={{
            padding:'6px 14px', background:'transparent', color:C.n400,
            border:`1px solid ${C.n200}`, borderRadius:8,
            fontFamily:"'Inter',sans-serif", fontSize:12, fontWeight:500, cursor:'pointer',
          }}>Отменить</button>
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ icon, text, sub }) => (
  <div style={{ textAlign:'center', padding:'64px 0' }}>
    <div style={{ width:64, height:64, borderRadius:20, background:C.p50,
      display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px' }}>
      <Icon name={icon} size={28} color={C.p300} />
    </div>
    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontSize:17, fontWeight:700,
      color:C.n300, marginBottom:6 }}>{text}</p>
    {sub && <p style={{ fontSize:13, color:C.n300, fontFamily:"'Inter',sans-serif" }}>{sub}</p>}
  </div>
);

Object.assign(window, { UserPage, UserEventCard, EmptyState });
