// eventify_event.jsx — Event Detail Page (purple theme, proto-accurate)
const EventPage = ({ onNavigate, event: propEvent }) => {
  const { useState, useEffect } = React;
  const baseEvent = propEvent || PUBLIC_EVENTS[0];
  const merged = baseEvent.id === EVENT_DETAIL.id
    ? EVENT_DETAIL
    : { ...baseEvent, participants: EVENT_DETAIL.participants, checklist: EVENT_DETAIL.checklist, event_code: 'demo-code' };

  const [participants, setParticipants] = useState(merged.participants || []);
  const [checklist, setChecklist]       = useState(merged.checklist || []);
  const [joined, setJoined]             = useState(true);
  const [addingItem, setAddingItem]     = useState(false);
  const [newItem, setNewItem]           = useState({ title:'', quantity:1, unit:'шт.' });
  const [inviteType, setInviteType]     = useState('single');
  const [generatedCode, setGeneratedCode] = useState(null);
  const [showCode, setShowCode]         = useState(false);

  const isOwner  = participants[0]?.participant_id === CURRENT_USER.id;
  const isMember = !!participants.find(p => p.participant_id === CURRENT_USER.id);

  const checkedCount   = checklist.filter(i => i.is_purchased).length;
  const confirmedCount = participants.filter(p => p.status === 'confirmed').length;

  // MarkItemPurchased
  const togglePurchased = id => {
    setChecklist(prev => prev.map(item =>
      item.id === id
        ? { ...item, is_purchased:!item.is_purchased, buyer_id:!item.is_purchased ? CURRENT_USER.id : null }
        : item
    ));
  };

  // RemoveChecklistItem (can_manage_checklist → owner)
  const removeItem = id => setChecklist(prev => prev.filter(i => i.id !== id));

  // AddChecklistItem
  const addItem = () => {
    if (!newItem.title.trim()) return;
    setChecklist(prev => [...prev, { id:'c'+Date.now(), ...newItem, is_purchased:false, buyer_id:null }]);
    setNewItem({ title:'', quantity:1, unit:'шт.' });
    setAddingItem(false);
  };

  // RemoveParticipant (can_manage_participants → owner)
  const removePart = id => setParticipants(prev => prev.filter(p => p.participant_id !== id));

  // CreateInviteLink → event_code
  const createInvite = () => {
    setGeneratedCode(Math.random().toString(36).slice(2, 12));
  };

  useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const t = EVENT_TYPES[merged.type] || EVENT_TYPES.other;

  return (
    <div style={{ minHeight:'100vh', background:C.bg }}>

      {/* ── Hero ─────────────────────────────────────── */}
      <div style={{ height:280, position:'relative', overflow:'hidden' }}>
        <EventGradientHero type={merged.type} height={280}>
          <div style={{ position:'absolute', inset:0,
            background:'linear-gradient(to bottom,rgba(0,0,0,0.1) 0%,rgba(0,0,0,0.55) 100%)' }} />
          <button onClick={()=>onNavigate('home')} style={{
            position:'absolute', top:24, left:40, display:'flex', alignItems:'center', gap:8,
            background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)',
            border:'1px solid rgba(255,255,255,0.28)', borderRadius:10,
            padding:'8px 18px', color:'#fff', fontFamily:"'Inter',sans-serif",
            fontSize:13, fontWeight:600, cursor:'pointer',
          }}>
            <Icon name="arrow-left" size={15} color="#fff" weight={2} /> Назад
          </button>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'28px 40px' }}>
            <div style={{ display:'flex', gap:10, marginBottom:14 }}>
              <Badge bg='rgba(255,255,255,0.18)' color='#fff'>{t.label}</Badge>
              <StatusBadge status={merged.status} />
              {merged.is_private && (
                <Badge bg='rgba(0,0,0,0.22)' color='rgba(255,255,255,0.9)'>
                  <Icon name="lock" size={11} color="rgba(255,255,255,0.9)" />&nbsp;Приватное
                </Badge>
              )}
            </div>
            <h1 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:38,
              color:'#fff', lineHeight:1.12, letterSpacing:'-0.025em',
              textShadow:'0 2px 12px rgba(0,0,0,0.30)' }}>
              {merged.title}
            </h1>
          </div>
        </EventGradientHero>
      </div>

      {/* ── Body ─────────────────────────────────────── */}
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'40px 40px 80px',
        display:'flex', gap:32, alignItems:'flex-start' }}>

        {/* ── Main ──────────────────────────────────────── */}
        <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column', gap:20 }}>

          {/* Description */}
          {merged.description && (
            <Card title="Описание">
              <p style={{ fontFamily:"'Inter',sans-serif", fontSize:15, color:C.n600,
                lineHeight:1.7 }}>{merged.description}</p>
            </Card>
          )}

          {/* Participants — GetEventParticipants */}
          {/* ParticipantInfo: participant_id, role, status. Names resolved via GetUsersInfo */}
          <Card
            title={`Участники — ${confirmedCount} из ${participants.length} подтвердили`}
            action={
              <Badge bg={C.okBg} color={C.ok700} dot={C.ok}>{confirmedCount} идут</Badge>
            }>
            <div style={{ display:'flex', flexDirection:'column' }}>
              {participants.map((p, i) => (
                <ParticipantRow
                  key={p.participant_id}
                  p={p} i={i}
                  isOwner={isOwner}
                  isMe={p.participant_id === CURRENT_USER.id}
                  onRemove={removePart}
                />
              ))}
              {participants.length === 0 && (
                <p style={{ fontSize:14, color:C.n300, fontFamily:"'Inter',sans-serif",
                  padding:'8px 0' }}>Нет участников</p>
              )}
            </div>
          </Card>

          {/* Checklist — GetEventChecklist (requires auth per proto) */}
          <Card
            title={`Чеклист — ${checkedCount} / ${checklist.length}`}
            action={
              (isOwner || isMember) && (
                <button onClick={()=>setAddingItem(v=>!v)} style={{
                  display:'flex', alignItems:'center', gap:6, padding:'6px 14px',
                  background: addingItem ? C.n100 : `linear-gradient(135deg,${C.p500},${C.p600})`,
                  color: addingItem ? C.n500 : '#fff',
                  border:'none', borderRadius:8, fontFamily:"'Inter',sans-serif",
                  fontSize:13, fontWeight:600, cursor:'pointer',
                  boxShadow: addingItem ? 'none' : `0 2px 8px rgba(139,92,246,0.35)`,
                }}>
                  <Icon name={addingItem ? 'x' : 'plus'} size={14}
                    color={addingItem ? C.n500 : '#fff'} weight={2.5} />
                  {addingItem ? 'Отмена' : 'Добавить'}
                </button>
              )
            }>

            {/* Progress */}
            {checklist.length > 0 && (
              <div style={{ marginBottom:16 }}>
                <div style={{ height:6, background:C.n100, borderRadius:99, overflow:'hidden' }}>
                  <div style={{ height:'100%', background:`linear-gradient(90deg,${C.p500},${C.t500})`,
                    borderRadius:99,
                    width:`${checklist.length ? (checkedCount/checklist.length)*100 : 0}%`,
                    transition:'width 300ms' }} />
                </div>
                <span style={{ fontSize:12, color:C.n400, fontFamily:"'Inter',sans-serif",
                  marginTop:5, display:'block' }}>
                  {checkedCount} из {checklist.length} куплено
                </span>
              </div>
            )}

            {/* AddChecklistItem form */}
            {addingItem && (
              <div style={{ background:C.p50, border:`1.5px dashed ${C.p300}`, borderRadius:12,
                padding:'16px', marginBottom:12, display:'flex', gap:10, flexWrap:'wrap' }}>
                <input value={newItem.title} onChange={e=>setNewItem(v=>({...v,title:e.target.value}))}
                  placeholder="Название предмета…"
                  style={{ flex:'1 1 150px', border:`1.5px solid ${C.n200}`, borderRadius:8,
                    padding:'9px 12px', fontFamily:"'Inter',sans-serif", fontSize:14,
                    color:C.n800, outline:'none', background:C.n0 }} />
                <input type="number" min={1} value={newItem.quantity}
                  onChange={e=>setNewItem(v=>({...v,quantity:+e.target.value}))}
                  style={{ width:66, border:`1.5px solid ${C.n200}`, borderRadius:8,
                    padding:'9px 10px', fontFamily:"'Inter',sans-serif", fontSize:14,
                    color:C.n800, outline:'none', background:C.n0, textAlign:'center' }} />
                <input value={newItem.unit} onChange={e=>setNewItem(v=>({...v,unit:e.target.value}))}
                  placeholder="шт."
                  style={{ width:68, border:`1.5px solid ${C.n200}`, borderRadius:8,
                    padding:'9px 10px', fontFamily:"'Inter',sans-serif", fontSize:14,
                    color:C.n800, outline:'none', background:C.n0 }} />
                <button onClick={addItem} style={{
                  padding:'9px 20px', background:`linear-gradient(135deg,${C.p500},${C.p600})`,
                  color:'#fff', border:'none', borderRadius:8,
                  fontFamily:"'Inter',sans-serif", fontSize:14, fontWeight:600, cursor:'pointer',
                  boxShadow:`0 2px 8px rgba(139,92,246,0.35)` }}>
                  Добавить
                </button>
              </div>
            )}

            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {checklist.map(item => (
                <ChecklistItem
                  key={item.id} item={item}
                  participants={participants}
                  isOwner={isOwner} isMember={isMember}
                  onToggle={togglePurchased} onRemove={removeItem}
                />
              ))}
              {checklist.length === 0 && !addingItem && (
                <p style={{ fontSize:14, color:C.n300, fontFamily:"'Inter',sans-serif",
                  padding:'8px 0' }}>
                  Список пуст — добавьте первый пункт!
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* ── Sidebar ───────────────────────────────────── */}
        <aside style={{ width:320, flexShrink:0, display:'flex', flexDirection:'column',
          gap:16, position:'sticky', top:88 }}>

          {/* Event info — GetEvent fields (EventInfo proto) */}
          <div style={{ background:C.surface, borderRadius:18, padding:'22px',
            boxShadow:'0 4px 20px rgba(139,92,246,0.08)', border:`1px solid ${C.border}` }}>
            <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:15,
              color:C.n900, marginBottom:18 }}>Детали ивента</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {[
                { icon:'calendar', label:'Дата и время', value:`${formatDate(merged.starts_at)}, ${formatTime(merged.starts_at)}` },
                { icon:'clock',    label:'Длительность',  value: formatDuration(merged.duration) },
                { icon:'globe',    label:'Доступность',   value: merged.is_private ? 'Приватное' : 'Публичное' },
              ].map(({ icon, label, value }) => (
                <div key={label} style={{ display:'flex', gap:14, alignItems:'center' }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:C.p50,
                    display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <Icon name={icon} size={16} color={C.p500} />
                  </div>
                  <div>
                    <div style={{ fontSize:11, color:C.n400, fontFamily:"'Inter',sans-serif",
                      fontWeight:500, marginBottom:2 }}>{label}</div>
                    <div style={{ fontSize:14, color:C.n800, fontFamily:"'Inter',sans-serif",
                      fontWeight:600 }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Join / Leave / Owner actions */}
          <div style={{ background:C.surface, borderRadius:18, padding:'22px',
            boxShadow:'0 4px 20px rgba(139,92,246,0.08)', border:`1px solid ${C.border}` }}>

            {/* JoinEvent: event_code */}
            {!joined && merged.status === 'active' && (
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {merged.is_private && (
                  <div>
                    <label style={{ fontSize:12, fontWeight:600, color:C.n600,
                      fontFamily:"'Inter',sans-serif", display:'block', marginBottom:6 }}>
                      Код приглашения
                    </label>
                    <input placeholder="Введите код…"
                      style={{ width:'100%', border:`1.5px solid ${C.n200}`, borderRadius:8,
                        padding:'9px 12px', fontFamily:"'Inter',sans-serif", fontSize:14,
                        color:C.n800, outline:'none', background:C.n50, boxSizing:'border-box' }} />
                  </div>
                )}
                <button onClick={()=>setJoined(true)} style={{
                  width:'100%', padding:'13px',
                  background:`linear-gradient(135deg,${C.p500},${C.p600})`,
                  color:'#fff', border:'none', borderRadius:12,
                  fontFamily:"'Inter',sans-serif", fontWeight:700, fontSize:15, cursor:'pointer',
                  boxShadow:`0 4px 20px rgba(139,92,246,0.40)`,
                }}>Вступить в ивент</button>
              </div>
            )}

            {/* Joined state — LeaveEvent */}
            {joined && !isOwner && merged.status === 'active' && (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px',
                  background:C.okBg, borderRadius:12, border:`1px solid ${C.okBorder}` }}>
                  <Icon name="check-circle-2" size={18} color={C.ok} weight={2} />
                  <span style={{ fontSize:14, fontWeight:600, color:C.ok700,
                    fontFamily:"'Inter',sans-serif" }}>Вы участвуете</span>
                </div>
                <button onClick={()=>setJoined(false)} style={{
                  width:'100%', padding:'11px', background:'transparent', color:C.errText,
                  border:`1.5px solid ${C.errBorder}`, borderRadius:12,
                  fontFamily:"'Inter',sans-serif", fontWeight:600, fontSize:14, cursor:'pointer',
                }}>Покинуть ивент</button>
              </div>
            )}

            {/* Owner controls */}
            {isOwner && (
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 14px',
                  background:C.p50, borderRadius:12, border:`1px solid ${C.border}` }}>
                  <Icon name="crown" size={16} color={C.p600} />
                  <span style={{ fontSize:14, fontWeight:600, color:C.p700,
                    fontFamily:"'Inter',sans-serif" }}>Вы организатор</span>
                </div>
                {/* UpdateEvent: can_edit_event */}
                <button style={{
                  width:'100%', padding:'11px', background:C.n50, color:C.n700,
                  border:`1px solid ${C.n200}`, borderRadius:12,
                  fontFamily:"'Inter',sans-serif", fontWeight:600, fontSize:14, cursor:'pointer',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                }}>
                  <Icon name="pencil" size={15} color={C.n600} />
                  Редактировать
                </button>
                {/* CancelEvent: can_edit_event */}
                {merged.status !== 'cancelled' && merged.status !== 'completed' && (
                  <button style={{
                    width:'100%', padding:'11px', background:'transparent', color:C.errText,
                    border:`1.5px solid ${C.errBorder}`, borderRadius:12,
                    fontFamily:"'Inter',sans-serif", fontWeight:600, fontSize:14, cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  }}>
                    <Icon name="ban" size={15} color={C.errText} />
                    Отменить ивент
                  </button>
                )}
              </div>
            )}
          </div>

          {/* CreateInviteLink (can_manage_participants for private) */}
          {(isOwner || (isMember && !merged.is_private)) && merged.status === 'active' && (
            <div style={{ background:C.surface, borderRadius:18, padding:'22px',
              border:`1px solid ${C.border}`, boxShadow:'0 4px 20px rgba(139,92,246,0.08)' }}>
              <h3 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:14,
                color:C.n900, marginBottom:14 }}>Пригласить участников</h3>

              {/* invite_type: single / multi / unlimited */}
              <div style={{ display:'flex', background:C.n100, borderRadius:10, padding:4, marginBottom:12 }}>
                {[{id:'single',label:'Одноразовая'},{id:'multi',label:'Лимит'},{id:'unlimited',label:'Без лимита'}].map(({id,label})=>(
                  <button key={id} onClick={()=>setInviteType(id)} style={{
                    flex:1, padding:'7px 4px', borderRadius:8, border:'none', cursor:'pointer',
                    fontFamily:"'Inter',sans-serif", fontSize:11, fontWeight:600,
                    background: inviteType===id ? C.n0 : 'transparent',
                    color: inviteType===id ? C.n900 : C.n400,
                    boxShadow: inviteType===id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    transition:'all 150ms',
                  }}>{label}</button>
                ))}
              </div>
              <button onClick={createInvite} style={{
                width:'100%', padding:'11px',
                background:`linear-gradient(135deg,${C.p500},${C.p600})`,
                color:'#fff', border:'none', borderRadius:10,
                fontFamily:"'Inter',sans-serif", fontWeight:600, fontSize:14, cursor:'pointer',
                display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                boxShadow:`0 2px 10px rgba(139,92,246,0.40)`,
              }}>
                <Icon name="link" size={15} color="#fff" />
                Создать ссылку
              </button>
              {generatedCode && (
                <div style={{ marginTop:12, background:C.p50, border:`1.5px dashed ${C.p300}`,
                  borderRadius:10, padding:'12px 14px' }}>
                  <div style={{ fontSize:11, color:C.p700, fontFamily:"'Inter',sans-serif",
                    fontWeight:500, marginBottom:5 }}>Код события (event_code):</div>
                  <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:15,
                    fontWeight:600, color:C.p800, letterSpacing:'0.05em', wordBreak:'break-all' }}>
                    {generatedCode}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Public code display */}
          {merged.event_code && (
            <div style={{ background:C.n50, borderRadius:12, padding:'14px 16px',
              border:`1px solid ${C.n200}` }}>
              <div style={{ fontSize:11, color:C.n400, fontFamily:"'Inter',sans-serif",
                fontWeight:500, marginBottom:4 }}>Публичный код</div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:15,
                fontWeight:600, color:C.n700, letterSpacing:'0.05em' }}>{merged.event_code}</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// ── Card wrapper ──────────────────────────────────────────
const Card = ({ title, action, children }) => (
  <div style={{ background:C.surface, borderRadius:18, padding:'24px',
    boxShadow:'0 4px 20px rgba(139,92,246,0.06)', border:`1px solid ${C.border}` }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
      <h2 style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:16,
        color:C.n900 }}>{title}</h2>
      {action}
    </div>
    {children}
  </div>
);

// ── Participant row ───────────────────────────────────────
// participant_id, role, status from proto. Name resolved via GetUsersInfo
const ParticipantRow = ({ p, i, isOwner, isMe, onRemove }) => {
  const ps   = PARTICIPANT_STATUS[p.status] || PARTICIPANT_STATUS.invited;
  const user = resolveUser(p.participant_id);   // GetUsersInfo
  const isOrganiser = p.role === 'организатор';
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0',
      borderBottom:`1px solid ${C.borderLight}` }}>
      <Avatar name={user.name} size={38} index={i} />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:14,
            color:C.n800, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {user.name}{isMe ? ' (вы)' : ''}
          </span>
          {isOrganiser && (
            <Badge bg={C.p50} color={C.p700}>
              <Icon name="crown" size={10} color={C.p600} />&nbsp;Организатор
            </Badge>
          )}
        </div>
        <span style={{ fontSize:12, color:C.n400, fontFamily:"'Inter',sans-serif" }}>
          @{user.login}
        </span>
      </div>
      <Badge bg={ps.bg} color={ps.color} dot={ps.dot}>{ps.label}</Badge>
      {/* RemoveParticipant: can_manage_participants. Can't remove owner */}
      {isOwner && !isMe && !isOrganiser && (
        <button onClick={()=>onRemove(p.participant_id)} style={{
          width:28, height:28, borderRadius:8, background:C.errBg, border:'none',
          display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0,
        }}>
          <Icon name="x" size={13} color={C.errText} weight={2.5} />
        </button>
      )}
    </div>
  );
};

// ── Checklist item ────────────────────────────────────────
const ChecklistItem = ({ item, participants, isOwner, isMember, onToggle, onRemove }) => {
  const buyer = item.buyer_id ? resolveUser(item.buyer_id) : null;
  const canToggle = isOwner || isMember;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px',
      borderRadius:12, background: item.is_purchased ? C.okBg : C.n50,
      border:`1px solid ${item.is_purchased ? C.okBorder : C.n200}`,
      transition:'background 200ms, border-color 200ms' }}>
      {/* MarkItemPurchased */}
      <button onClick={()=>canToggle && onToggle(item.id)} style={{
        width:24, height:24, borderRadius:7, flexShrink:0,
        cursor: canToggle ? 'pointer' : 'default',
        background: item.is_purchased ? `linear-gradient(135deg,${C.p500},${C.t500})` : C.n0,
        border:`2px solid ${item.is_purchased ? C.p400 : C.n300}`,
        display:'flex', alignItems:'center', justifyContent:'center', transition:'all 150ms',
      }}>
        {item.is_purchased && <Icon name="check" size={13} color="#fff" weight={3} />}
      </button>

      <div style={{ flex:1, minWidth:0 }}>
        <span style={{ fontFamily:"'Inter',sans-serif", fontSize:14, fontWeight:500,
          color: item.is_purchased ? C.ok700 : C.n800,
          textDecoration: item.is_purchased ? 'line-through' : 'none' }}>
          {item.title}
        </span>
        <div style={{ display:'flex', gap:12, marginTop:2 }}>
          <span style={{ fontSize:12, color:C.n400, fontFamily:"'Inter',sans-serif" }}>
            {item.quantity} {item.unit}
          </span>
          {buyer && (
            <span style={{ fontSize:12, color:C.ok700, fontFamily:"'Inter',sans-serif", fontWeight:500 }}>
              Купил: {buyer.name.split(' ')[0]}
            </span>
          )}
        </div>
      </div>

      {/* RemoveChecklistItem: can_manage_checklist → owner */}
      {isOwner && (
        <button onClick={()=>onRemove(item.id)} style={{
          width:28, height:28, borderRadius:8, background:'transparent',
          border:`1px solid ${C.n200}`, display:'flex', alignItems:'center',
          justifyContent:'center', cursor:'pointer', flexShrink:0,
          transition:'background 150ms',
        }}
        onMouseEnter={e=>e.currentTarget.style.background=C.errBg}
        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
          <Icon name="trash-2" size={13} color={C.n400} weight={2} />
        </button>
      )}
    </div>
  );
};

Object.assign(window, { EventPage, Card, ParticipantRow, ChecklistItem });
