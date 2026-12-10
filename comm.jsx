// comm.jsx — Comm Calendar (month grid + list), PostEditor, ChannelPicker. Exports to window.

const CDOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

// ── ChannelPicker (multi-select + inline create) ──────────────────────────
function ChannelPicker({ channels, value, onChange, onCreate }) {
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [newColor, setNewColor] = React.useState(TAG_PALETTE[7]);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  const selected = value.map((id) => channels.find((c) => c.id === id)).filter(Boolean);
  const ql = q.trim().toLowerCase();
  const matches = channels.filter((c) => !value.includes(c.id) && c.name.toLowerCase().includes(ql));
  const exact = channels.some((c) => c.name.toLowerCase() === ql);
  const add = (id) => { onChange([...value, id]); setQ(''); setOpen(false); };
  const remove = (id) => onChange(value.filter((x) => x !== id));
  const create = (color) => { const name = q.trim(); if (!name) return; const c = onCreate(name, color); onChange([...value, c.id]); setQ(''); setOpen(false); };
  return (
    <div className="tagpicker" ref={ref}>
      <div className="tagpicker-field" onClick={() => setOpen(true)}>
        {selected.map((c) => (
          <span key={c.id} className="tag tag-rm" style={tagStyle(c.color)}>
            {c.name}
            <button onClick={(e) => { e.stopPropagation(); remove(c.id); }} aria-label="Bỏ channel"><IconClose size={11} sw={2.4} /></button>
          </span>
        ))}
        <input className="tagpicker-input" value={q} placeholder={selected.length ? '' : 'Chọn hoặc tạo channel…'}
               onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
               onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && q.trim() && !exact) { e.preventDefault(); create(newColor); } if (e.key === 'Backspace' && !q && selected.length) remove(selected[selected.length - 1].id); }} />
      </div>
      {open && (
        <div className="tagpicker-menu">
          {matches.length > 0 && (
            <div className="tagpicker-list">
              {matches.map((c) => (
                <button key={c.id} className="tagpicker-opt" onClick={() => add(c.id)}>
                  <span className="tag" style={tagStyle(c.color)}>{c.name}</span>
                </button>
              ))}
            </div>
          )}
          {q.trim() && !exact && (
            <div className="tagpicker-create">
              <div className="tagpicker-create-row"><span className="muted-lbl">Tạo</span><span className="tag" style={tagStyle(newColor)}>{q.trim()}</span></div>
              <div className="swatches">
                {TAG_PALETTE.map((c) => (
                  <button key={c} className={'swatch' + (c === newColor ? ' on' : '')} style={{ background: c }} onClick={() => { setNewColor(c); create(c); }} />
                ))}
              </div>
            </div>
          )}
          {!matches.length && !q.trim() && <div className="tagpicker-empty">Gõ để tạo channel mới hoặc chọn có sẵn</div>}
        </div>
      )}
    </div>
  );
}

// ── PostEditor modal ───────────────────────────────────────────────────────
// EventPicker (single-select event tag + inline create)
function EventPicker({ events, value, onChange, onCreate }) {
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const [newColor, setNewColor] = React.useState(TAG_PALETTE[9]);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  const selected = value ? events.find((e) => e.id === value) : null;
  const ql = q.trim().toLowerCase();
  const matches = events.filter((e) => e.id !== value && e.name.toLowerCase().includes(ql));
  const exact = events.some((e) => e.name.toLowerCase() === ql);
  const pick = (id) => { onChange(id); setQ(''); setOpen(false); };
  const create = (color) => { const name = q.trim(); if (!name) return; const e = onCreate(name, color); onChange(e.id); setQ(''); setOpen(false); };
  return (
    <div className="tagpicker" ref={ref}>
      <div className="tagpicker-field" onClick={() => setOpen(true)}>
        {selected && (
          <span className="tag tag-rm" style={tagStyle(selected.color)}>
            {selected.name}
            <button onClick={(e) => { e.stopPropagation(); onChange(null); }} aria-label="Bỏ event"><IconClose size={11} sw={2.4} /></button>
          </span>
        )}
        <input className="tagpicker-input" value={q} placeholder={selected ? '' : 'Chọn hoặc tạo event…'}
               onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); }}
               onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && q.trim() && !exact) { e.preventDefault(); create(newColor); } }} />
      </div>
      {open && (
        <div className="tagpicker-menu">
          {matches.length > 0 && (
            <div className="tagpicker-list">
              {matches.map((e) => (
                <button key={e.id} className="tagpicker-opt" onClick={() => pick(e.id)}>
                  <span className="tag" style={tagStyle(e.color)}>{e.name}</span>
                </button>
              ))}
            </div>
          )}
          {q.trim() && !exact && (
            <div className="tagpicker-create">
              <div className="tagpicker-create-row"><span className="muted-lbl">Tạo event</span><span className="tag" style={tagStyle(newColor)}>{q.trim()}</span></div>
              <div className="swatches">
                {TAG_PALETTE.map((c) => (
                  <button key={c} className={'swatch' + (c === newColor ? ' on' : '')} style={{ background: c }} onClick={() => { setNewColor(c); create(c); }} />
                ))}
              </div>
            </div>
          )}
          {!matches.length && !q.trim() && <div className="tagpicker-empty">Gõ để tạo event mới hoặc chọn có sẵn</div>}
        </div>
      )}
    </div>
  );
}

function PostEditor({ post, members, channels, events, pillars, onCreateChannel, onCreateEvent, onCreatePillar, onCreate, onUpdate, onDelete, onClose }) {
  const { draft, set, flush, saveState } = useDraftAutosave(post, {
    onCreate, onUpdate, readyCheck: (d) => d.title.trim().length > 0, debounceMs: 500,
  });
  const [calOpen, setCalOpen] = React.useState(false);
  React.useEffect(() => { setCalOpen(false); }, [post]);
  const close = () => { flush(); onClose(); };
  useEscClose(!!post, close);
  if (!post || !draft) return null;
  return (
    <div className="scrim" onMouseDown={close}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()} style={{ '--accent': '#3B82F6' }}>
        <div className="modal-head">
          <span className="modal-owner"><IconCalendar size={16} /> {post.isNew ? 'Bài đăng mới' : 'Sửa bài đăng'}</span>
          <SaveIndicator state={saveState} />
          <button className="iconbtn" onClick={close} aria-label="Đóng"><IconClose /></button>
        </div>
        <div className="modal-body">
          <input className="title-input" autoFocus value={draft.title} placeholder="Tên bài đăng…"
                 onChange={(e) => set({ title: e.target.value })} />

          <div className="field-row">
            <div className="field">
              <div className="label"><IconCalendar size={14} /> Ngày đăng</div>
              <div className="due-picker">
                <button className="due-btn set" onClick={() => setCalOpen((o) => !o)}><IconCalendar size={15} /> {relDue(draft.date)}</button>
                {calOpen && <Calendar value={draft.date} onPick={(iso) => { set({ date: iso }); setCalOpen(false); }} onClear={() => setCalOpen(false)} />}
              </div>
            </div>
            <div className="field">
              <div className="label"><IconUsers size={14} /> PIC</div>
              <div className="owner-pick">
                {members.map((m) => (
                  <button key={m.id} className={'avatar pick-lg' + (draft.pic === m.id ? ' on' : '')}
                          style={{ background: draft.pic === m.id ? m.color : 'transparent', color: draft.pic === m.id ? '#fff' : m.color, boxShadow: `inset 0 0 0 2px ${m.color}` }}
                          onClick={() => set({ pic: m.id })} title={m.name}>{m.icon || m.name.charAt(0)}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <div className="label"><IconTag size={14} /> Content Pillar</div>
              <PillarPicker pillars={pillars || []} value={draft.pillar || null} onChange={(id) => set({ pillar: id })} onCreate={onCreatePillar} />
            </div>
            <div className="field">
              <div className="label"><IconNote size={14} /> Loại content</div>
              <input className="textarea" style={{ resize: 'none' }} list="ebp-type-list" value={draft.contentType || ''}
                     placeholder="Design, Video, Carousel…" onChange={(e) => set({ contentType: e.target.value })} />
              <datalist id="ebp-type-list">
                <option value="Design" /><option value="Video" /><option value="Carousel" /><option value="Gif" />
                <option value="Event images" /><option value="Shorts" /><option value="LinkedIn Article" /><option value="Infographic" />
              </datalist>
            </div>
          </div>

          <div className="field">
            <div className="label"><IconTag size={14} /> Channel</div>
            <ChannelPicker channels={channels} value={draft.channelIds || []} onChange={(v) => set({ channelIds: v })} onCreate={onCreateChannel} />
          </div>

          <div className="field-row">
            <div className="field">
              <div className="label"><IconLink size={14} /> Link bài / nội dung</div>
              <input className="textarea" style={{ resize: 'none' }} value={draft.url} placeholder="https://…" onChange={(e) => set({ url: e.target.value })} />
            </div>
            <div className="field">
              <div className="label"><IconCalendar size={14} /> Gắn event</div>
              <EventPicker events={events} value={draft.eventId || null} onChange={(id) => set({ eventId: id })} onCreate={onCreateEvent} />
            </div>
          </div>

          <div className="field">
            <div className="label"><IconNote size={14} /> Ghi chú</div>
            <textarea className="textarea" rows={2} value={draft.note} placeholder="Ghi chú ngắn…" onChange={(e) => set({ note: e.target.value })} />
          </div>

          <div className="field">
            <div className="label"><IconTag size={14} /> Ref Visual</div>
            <RefVisualBox value={draft.refVisualDataUrl || null} onChange={(v) => set({ refVisualDataUrl: v })} />
          </div>

          <label className="posted-row">
            <span className={'card-check' + (draft.posted ? ' on' : '')} style={{ '--accent': '#22C55E', background: draft.posted ? '#22C55E' : '#fff', borderColor: draft.posted ? '#22C55E' : undefined }}>
              {draft.posted && <IconCheck size={14} sw={2.6} />}
            </span>
            <input type="checkbox" checked={draft.posted} onChange={(e) => set({ posted: e.target.checked })} hidden />
            <span>Đã đăng</span>
          </label>

          {draft.eventId && <PhaseField value={draft.phase} onChange={(v) => set({ phase: v })} />}
        </div>
        <div className="modal-foot">
          {!post.isNew ? <button className="btn danger-ghost" onClick={() => { if (window.confirm('Xoá bài đăng này?')) onDelete(draft.id); }}><IconTrash size={16} /> Xoá</button> : <span />}
          <div className="foot-right">
            <button className="btn primary" onClick={close}>{post.isNew ? 'Xong' : 'Đóng'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PostChip (in a day cell) ───────────────────────────────────────────────
function PostChip({ post, channels, events, onOpen, onToggle, dragProps }) {
  const chs = (post.channelIds || []).map((id) => (channels || []).find((c) => c.id === id)).filter(Boolean);
  const ev = post.eventId ? events.find((e) => e.id === post.eventId) : null;
  return (
    <div className={'cpost' + (post.posted ? ' posted' : '')} onClick={() => onOpen(post)} {...(dragProps || {})}
         style={ev ? { borderLeftColor: ev.color, borderLeftWidth: 3 } : undefined}>
      {ev && <span className="cpost-ev" style={tagStyle(ev.color)}>{ev.name}</span>}
      <div className="cpost-top">
        <button className="cpost-check" onClick={(e) => { e.stopPropagation(); onToggle(post.id, e); }} aria-label="Đã đăng">
          {post.posted && <IconCheck size={10} sw={3} />}
        </button>
        <span className="cpost-title">{post.title}</span>
      </div>
      {chs.length > 0 && <div className="cpost-tags">{chs.map((c) => <span key={c.id} className="tag mini" style={tagStyle(c.color)}>{c.name}</span>)}</div>}
    </div>
  );
}

// ── CommList (list view) ───────────────────────────────────────────────────
function CommList({ posts, channels, members, events, onOpen, onToggle }) {
  const sorted = [...posts].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  if (sorted.length === 0) return <div className="events-empty"><span className="events-empty-emoji">📭</span> Chưa có bài đăng nào.</div>;
  const groups = {};
  sorted.forEach((p) => { (groups[p.date] = groups[p.date] || []).push(p); });
  return (
    <div className="comm-list">
      {Object.keys(groups).sort().map((date) => (
        <div key={date} className="comm-list-group">
          <div className="comm-list-date">{fmtFullDate(date)}</div>
          {groups[date].sort((a, b) => (a.posted ? 1 : 0) - (b.posted ? 1 : 0)).map((p) => {
            const chs = (p.channelIds || []).map((id) => (channels || []).find((c) => c.id === id)).filter(Boolean);
            const pic = members.find((m) => m.id === p.pic);
            const ev = p.eventId ? events.find((e) => e.id === p.eventId) : null;
            return (
              <div key={p.id} className={'comm-list-row' + (p.posted ? ' posted' : '')} onClick={() => onOpen(p)}>
                <button className="cpost-check" onClick={(e) => { e.stopPropagation(); onToggle(p.id, e); }} aria-label="Đã đăng">{p.posted && <IconCheck size={10} sw={3} />}</button>
                <span className="comm-list-title">{p.title}</span>
                <div className="comm-list-chs">{chs.map((c) => <span key={c.id} className="tag mini" style={tagStyle(c.color)}>{c.name}</span>)}</div>
                {ev && <span className="tag mini" style={tagStyle(ev.color)}>{ev.name}</span>}
                {pic && <span className="avatar xs" style={{ background: pic.color }} title={pic.name}>{pic.icon || pic.name.charAt(0)}</span>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ── CommAddBtn: '+' on a day opens a tiny menu (post / event) ───────────────
// "Sự kiện" không tự tạo project mới — cho chọn project có sẵn để thêm mốc, hoặc tạo project mới.
function CommAddBtn({ iso, tags, onNewPost, onNewEvent, onAddMilestone }) {
  const [open, setOpen] = React.useState(false);
  const [picking, setPicking] = React.useState(false);
  const [q, setQ] = React.useState('');
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setPicking(false); setQ(''); } };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const ql = q.trim().toLowerCase();
  const matches = (tags || []).filter((t) => t.name.toLowerCase().includes(ql));
  const close = () => { setOpen(false); setPicking(false); setQ(''); };

  return (
    <div className="comm-add-wrap" ref={ref}>
      <button className="comm-add" onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} aria-label="Thêm"><IconPlus size={13} /></button>
      {open && !picking && (
        <div className="pop comm-add-pop" onClick={(e) => e.stopPropagation()}>
          <button className="comm-add-opt" onClick={() => { close(); onNewPost(iso); }}><IconNote size={14} /> Bài đăng</button>
          <button className="comm-add-opt" onClick={() => setPicking(true)}><IconCalendar size={14} /> Sự kiện</button>
        </div>
      )}
      {open && picking && (
        <div className="pop comm-add-pop comm-add-pick" onClick={(e) => e.stopPropagation()}>
          <input className="comm-pick-input" autoFocus value={q} placeholder="Tìm project…" onChange={(e) => setQ(e.target.value)} />
          <div className="comm-pick-list">
            {matches.length === 0 && <div className="comm-pick-empty">Không tìm thấy project nào.</div>}
            {matches.map((t) => (
              <button key={t.id} className="comm-pick-opt" onClick={() => { onAddMilestone(t.id, iso); close(); }}>
                <span className="tag" style={tagStyle(t.color)}>{t.icon ? t.icon + ' ' : ''}{t.name}</span>
              </button>
            ))}
          </div>
          <button className="comm-add-opt comm-pick-new" onClick={() => { onNewEvent && onNewEvent(iso); close(); }}><IconPlus size={14} /> Tạo project mới</button>
        </div>
      )}
    </div>
  );
}

// ── CommCalendar ───────────────────────────────────────────────────────────
function CommCalendar({ posts, channels, members, events, tags, holidays, refDate, setRefDate, view, setView, onOpenPost, onNewPost, onNewEvent, onTogglePosted, onOpenEvent, onUpdatePost, onAddMilestone, onUpdateMilestoneDate }) {
  const d = parseISO(refDate), y = d.getFullYear(), m = d.getMonth();
  const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let dd = 1; dd <= dim; dd++) cells.push(dd);
  while (cells.length % 7) cells.push(null);
  const byDate = {};
  posts.forEach((p) => { (byDate[p.date] = byDate[p.date] || []).push(p); });
  const evByDate = {};
  (tags || []).forEach((tag) => {
    tagMilestones(tag).forEach((ms) => { if (ms.date) (evByDate[ms.date] = evByDate[ms.date] || []).push({ tag, ms }); });
  });
  const holByDate = {};
  (holidays || []).forEach((h) => { (holByDate[h.date] = holByDate[h.date] || []).push(h); });
  const today = todayISO();

  const wr = weekRange(refDate);
  const wdays = []; for (let i = 0; i < 7; i++) wdays.push(addDaysISO(wr.start, i));

  const [drag, setDrag] = React.useState(null); // { kind:'post', id } | { kind:'event', id: tagId, msId }
  const [dropISO, setDropISO] = React.useState(null);
  const startDrag = (kind, id, msId) => (e) => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; setDrag({ kind, id, msId }); };
  const endDrag = () => { setDrag(null); setDropISO(null); };
  const dropProps = (iso) => ({
    onDragOver: (e) => { if (drag) { e.preventDefault(); if (dropISO !== iso) setDropISO(iso); } },
    onDragLeave: (e) => { if (e.currentTarget === e.target) setDropISO(null); },
    onDrop: (e) => {
      e.preventDefault();
      if (drag) { if (drag.kind === 'post') onUpdatePost && onUpdatePost(drag.id, { date: iso }); else onUpdateMilestoneDate && onUpdateMilestoneDate(drag.id, drag.msId, iso); }
      setDrag(null); setDropISO(null);
    },
  });

  const step = (dir) => {
    if (view === 'week') setRefDate(addDaysISO(refDate, dir * 7));
    else setRefDate(toISO(new Date(y, m + dir, 1)));
  };
  const label = view === 'week' ? weekLabel(wr) : monthLabel(refDate);

  const dayChips = (iso) => (
    <>
      {(holByDate[iso] || []).map((h, i) => (
        <div key={'h' + i} className="choliday" title={'Ngày lễ: ' + h.name}>
          <span className="choliday-ic">{h.icon}</span>
          <span className="choliday-name">{h.name}</span>
        </div>
      ))}
      {(evByDate[iso] || []).map(({ tag, ms }) => (
        <button key={ms.id} className="cevent" style={{ background: tag.color }} draggable
                onDragStart={startDrag('event', tag.id, ms.id)} onDragEnd={endDrag}
                onClick={(ev) => { ev.stopPropagation(); onOpenEvent && onOpenEvent(tag); }} title={'Sự kiện: ' + (ms.label || tag.name)}>
          {tag.icon ? <span className="cevent-ic">{tag.icon}</span> : <IconCalendar size={10} />} <span>{ms.label || tag.name}</span>
        </button>
      ))}
      {(byDate[iso] || []).slice().sort((a, b) => (a.posted ? 1 : 0) - (b.posted ? 1 : 0))
        .map((p) => <PostChip key={p.id} post={p} channels={channels} events={events} onOpen={onOpenPost} onToggle={onTogglePosted}
                              dragProps={{ draggable: true, onDragStart: startDrag('post', p.id), onDragEnd: endDrag }} />)}
    </>
  );

  return (
    <section className="comm">
      <div className="comm-head">
        <div>
          <h2>Comm Calendar</h2>
          <p>Lịch bài đăng · tick khi đã đăng</p>
        </div>
        <div className="comm-toolbar">
          <div className="period-nav">
            <button className="iconbtn sm" onClick={() => step(-1)} aria-label="Lùi"><IconChevL size={16} /></button>
            <span className="period-label sm">{label}</span>
            <button className="iconbtn sm" onClick={() => step(1)} aria-label="Tiến"><IconChevR size={16} /></button>
            <button className="btn ghost sm" onClick={() => setRefDate(todayISO())}>Hôm nay</button>
          </div>
          <div className="seg compact comm-viewseg">
            <button className={'seg-btn' + (view === 'week' ? ' on' : '')} onClick={() => setView('week')} title="Tuần"><IconColumns size={14} /></button>
            <button className={'seg-btn' + (view === 'grid' ? ' on' : '')} onClick={() => setView('grid')} title="Tháng"><IconGrid size={14} /></button>
            <button className={'seg-btn' + (view === 'list' ? ' on' : '')} onClick={() => setView('list')} title="Danh sách"><IconList size={14} /></button>
          </div>
        </div>
      </div>

      {view === 'list' ? (
        <CommList posts={posts} channels={channels} members={members} events={events} onOpen={onOpenPost} onToggle={onTogglePosted} />
      ) : view === 'week' ? (
        <div className="comm-grid comm-week">
          {wdays.map((iso, i) => {
            const dt = parseISO(iso);
            return (
              <div key={iso} className={'comm-wcol' + (iso === today ? ' today' : '') + (dropISO === iso ? ' dropping' : '')} onDoubleClick={() => onNewPost(iso)} {...dropProps(iso)}>
                <div className="comm-wcol-h">
                  <span className="comm-wcol-dow">{CDOW[i]}</span>
                  <span className="comm-wcol-day">{dt.getDate()}</span>
                  <CommAddBtn iso={iso} tags={tags} onNewPost={onNewPost} onNewEvent={onNewEvent} onAddMilestone={onAddMilestone} />
                </div>
                <div className="comm-wcol-body">{dayChips(iso)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="comm-grid">
          <div className="comm-dow-row">{CDOW.map((w) => <span key={w} className="comm-dow">{w}</span>)}</div>
          <div className="comm-cells">
            {cells.map((dd, i) => {
              const we = i % 7 === 5 || i % 7 === 6;
              if (dd == null) return <div key={i} className={'comm-cell muted' + (we ? ' we' : '')} />;
              const iso = toISO(new Date(y, m, dd));
              return (
                <div key={i} className={'comm-cell' + (we ? ' we' : '') + (iso === today ? ' today' : '') + (dropISO === iso ? ' dropping' : '')} onDoubleClick={() => onNewPost(iso)} {...dropProps(iso)}>
                  <div className="comm-cell-h">
                    <span className="comm-day">{dd}</span>
                    <CommAddBtn iso={iso} tags={tags} onNewPost={onNewPost} onNewEvent={onNewEvent} onAddMilestone={onAddMilestone} />
                  </div>
                  <div className="comm-cell-posts">{dayChips(iso)}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

Object.assign(window, { ChannelPicker, EventPicker, PostEditor, PostChip, CommList, CommCalendar });
