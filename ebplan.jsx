// ebplan.jsx — EB: list content Employer Branding (tái dùng data `posts` có sẵn,
// thêm field pillar/contentType/refVisualDataUrl) + calendar tháng nhỏ bên phải,
// thay cho Gantt Chart. Lọc theo tháng/ngày/pillar; pillar hiện bằng chấm tròn nhỏ,
// không dùng khung sọc màu.

const EB_DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const NO_PILLAR = '__none__'; // id giả cho bài chưa gắn pillar, dùng khi lọc theo legend

function pillarOf(pillars, id) {
  return (pillars || []).find((p) => p.id === id) || { id: '', name: 'Chưa gắn pillar', color: '#94A3B8' };
}

// resize + nén ảnh paste/kéo-thả về dataURL nhỏ gọn trước khi lưu Firebase
function compressImage(blob, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load-failed')); };
    img.src = url;
  });
}

// ── RefVisualBox: dán ảnh (Ctrl+V) / kéo-thả / chọn file, nén nhỏ rồi lưu dataURL ──
function RefVisualBox({ value, onChange }) {
  const [busy, setBusy] = React.useState(false);
  const fileRef = React.useRef(null);
  const onFile = async (blob) => {
    if (!blob || !blob.type || !blob.type.startsWith('image/')) return;
    setBusy(true);
    try { onChange(await compressImage(blob, 480, 0.55)); }
    catch (e) { /* ignore lỗi ảnh hỏng */ }
    setBusy(false);
  };
  return (
    <div className={'refvis' + (value ? ' has' : '')} tabIndex={0}
         onPaste={(e) => { const it = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/')); if (it) onFile(it.getAsFile()); }}
         onDragOver={(e) => e.preventDefault()}
         onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
         onClick={() => !value && fileRef.current?.click()}>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
      {busy ? <div className="refvis-hint">Đang xử lý ảnh…</div>
        : value ? (
          <>
            <img src={value} alt="Ref visual" />
            <button type="button" className="refvis-x" onClick={(e) => { e.stopPropagation(); onChange(null); }} aria-label="Xoá ảnh"><IconClose size={13} /></button>
          </>
        ) : <div className="refvis-hint">Dán ảnh (Ctrl+V) hoặc bấm để chọn file</div>}
    </div>
  );
}

// ── PillarPicker: dropdown đơn, hiện tên + chấm màu, gõ để tạo pillar mới ──
function PillarPicker({ pillars, value, onChange, onCreate }) {
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setQ(''); } };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);
  const cur = pillarOf(pillars, value);
  const ql = q.trim().toLowerCase();
  const matches = (pillars || []).filter((p) => p.id !== value && p.name.toLowerCase().includes(ql));
  const exact = (pillars || []).some((p) => p.name.toLowerCase() === ql);
  return (
    <div className="pillarpick" ref={ref}>
      <button type="button" className="pillarpick-btn" onClick={() => setOpen((o) => !o)}>
        <i className="pillarpick-dot" style={{ background: cur.color }} />
        <span>{value ? cur.name : 'Chọn pillar…'}</span>
        <span className="pillarpick-care">▾</span>
      </button>
      {open && (
        <div className="pop pillarpick-pop">
          <input className="pillarpick-q" autoFocus value={q} placeholder="Tìm hoặc tạo pillar…"
                 onChange={(e) => setQ(e.target.value)}
                 onKeyDown={(e) => { if (e.key === 'Enter' && q.trim() && !exact) { const p = onCreate(q.trim(), TAG_PALETTE[(pillars || []).length % TAG_PALETTE.length]); onChange(p.id); setOpen(false); setQ(''); } }} />
          <div className="pillarpick-list">
            {matches.map((p) => (
              <button type="button" key={p.id} className="pillarpick-opt" onClick={() => { onChange(p.id); setOpen(false); setQ(''); }}>
                <i className="pillarpick-dot" style={{ background: p.color }} />{p.name}
              </button>
            ))}
            {q.trim() && !exact && (
              <button type="button" className="pillarpick-opt new"
                      onClick={() => { const p = onCreate(q.trim(), TAG_PALETTE[(pillars || []).length % TAG_PALETTE.length]); onChange(p.id); setOpen(false); setQ(''); }}>
                + Tạo pillar "{q.trim()}"
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── PillarManager modal: đổi tên/màu/xoá pillar (giống TagManager) ──
function PillarManager({ open, pillars, onUpdate, onDelete, onCreate, onClose }) {
  const [name, setName] = React.useState('');
  const [pop, setPop] = React.useState(null); // id đang mở color-pop
  if (!open) return null;
  const add = () => { if (name.trim()) { onCreate(name.trim(), TAG_PALETTE[pillars.length % TAG_PALETTE.length]); setName(''); } };
  return (
    <div className="scrim" onMouseDown={onClose}>
      <div className="modal" style={{ width: 'min(420px,100%)' }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head"><span className="modal-owner">Quản lý Content Pillar</span>
          <button className="iconbtn" onClick={onClose} aria-label="Đóng"><IconClose /></button>
        </div>
        <div className="modal-body" style={{ gap: 8 }}>
          {pillars.map((p) => (
            <div className="tagm-row" key={p.id}>
              <div className="tagm-swatch-wrap">
                <button className="tagm-swatch" style={{ background: p.color }} onClick={() => setPop(pop === p.id ? null : p.id)} aria-label="Đổi màu" />
                {pop === p.id && (
                  <div className="pop swatches-pop">
                    {TAG_PALETTE.map((c) => (
                      <button key={c} className={'swatch' + (c === p.color ? ' on' : '')} style={{ background: c }}
                              onClick={() => { onUpdate(p.id, { color: c }); setPop(null); }} />
                    ))}
                  </div>
                )}
              </div>
              <input className="tagm-name" value={p.name} onChange={(e) => onUpdate(p.id, { name: e.target.value })} />
              <button className="iconbtn sm danger" onClick={() => onDelete(p.id)} aria-label="Xoá pillar"><IconTrash size={15} /></button>
            </div>
          ))}
          <div className="tagm-row">
            <span className="tagm-swatch-wrap"><span className="tagm-swatch" style={{ background: TAG_PALETTE[pillars.length % TAG_PALETTE.length] }} /></span>
            <input className="tagm-name" value={name} placeholder="Pillar mới…" onChange={(e) => setName(e.target.value)}
                   onKeyDown={(e) => { if (e.key === 'Enter') add(); }} />
            <button className="btn primary sm" onClick={add}>+</button>
          </div>
        </div>
        <div className="modal-foot"><div className="sp" style={{ flex: 1 }} /><button className="btn primary" onClick={onClose}>Xong</button></div>
      </div>
    </div>
  );
}

// ── MiniCalendar: lịch tháng thu nhỏ, chỉ số ngày + chấm màu, không chữ ──
function MiniCalendar({ refDate, byDate, dayFilter, onToggleDay }) {
  const d = parseISO(refDate), y = d.getFullYear(), m = d.getMonth();
  const first = new Date(y, m, 1), startDow = (first.getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let dd = 1; dd <= dim; dd++) cells.push(dd);
  while (cells.length % 7) cells.push(null);
  const today = todayISO();
  return (
    <div className="ebl-mini">
      <div className="ebl-mini-dow">{EB_DOW.map((w) => <span key={w}>{w.charAt(0)}</span>)}</div>
      <div className="ebl-mini-grid">
        {cells.map((dd, i) => {
          if (dd == null) return <span key={i} className="ebl-mini-cell empty" />;
          const iso = toISO(new Date(y, m, dd));
          const items = byDate[iso] || [];
          return (
            <button key={i} type="button"
                    className={'ebl-mini-cell' + (iso === today ? ' today' : '') + (dayFilter === iso ? ' active' : '')}
                    onClick={() => onToggleDay(iso)}>
              <span>{dd}</span>
              {items.length > 0 && (
                <i className="ebl-mini-dots">
                  {items.slice(0, 3).map((p, idx) => <b key={idx} style={{ background: p._pc }} />)}
                </i>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── EBRow: 1 dòng trong bảng list ──
function EBRow({ post, pillars, members, onOpen, onToggle }) {
  const p = pillarOf(pillars, post.pillar);
  const pic = members.find((m) => m.id === post.pic);
  return (
    <div className={'ebl-row' + (post.posted ? ' posted' : '')} onClick={() => onOpen(post)}>
      <button className="ebp-check" onClick={(e) => { e.stopPropagation(); onToggle(post.id, e); }} aria-label="Đã đăng">
        {post.posted && <IconCheck size={9} sw={3} />}
      </button>
      <span className="ebl-pillar"><i style={{ background: p.color }} />{p.name}</span>
      <span className={'ebl-title' + (post.posted ? ' posted' : '')}>{post.title || 'Chưa đặt tên'}</span>
      <span className="ebl-meta">{post.contentType || '—'}</span>
      <span className="ebl-meta">{(post.channelIds || []).length ? post.channelIds.length + ' kênh' : '—'}</span>
      {pic ? <span className="ebp-pic" style={{ background: pic.color }} title={pic.name}>{pic.icon || pic.name.charAt(0)}</span> : <span className="ebl-meta">—</span>}
      <span className="ebl-date">{post.date ? fmtDue(post.date) : 'Chưa có ngày'}</span>
    </div>
  );
}

// ── EBListView: bảng list content + calendar tháng nhỏ bên phải (thay Gantt Chart) ──
function EBListView({ posts, pillars, members, channels, events, refDate, setRefDate,
                      onOpenPost, onNewPost, onTogglePosted, onUpdatePost,
                      onCreatePillar, onUpdatePillar, onDeletePillar }) {
  const ebPosts = posts || [];
  const [pillarFilter, setPillarFilter] = React.useState(null); // Set | null = tất cả
  const [dayFilter, setDayFilter] = React.useState(null); // iso | null
  const [showMgr, setShowMgr] = React.useState(false);

  const d = parseISO(refDate), y = d.getFullYear(), m = d.getMonth();
  const monthKey = y + '-' + String(m + 1).padStart(2, '0');

  const legendPillars = [...pillars, { id: NO_PILLAR, name: 'Chưa gắn', color: '#CBD5E1' }];
  const byPillarFiltered = pillarFilter ? ebPosts.filter((p) => pillarFilter.has(p.pillar || NO_PILLAR)) : ebPosts;

  const byDate = {};
  byPillarFiltered.forEach((p) => {
    if (!p.date) return;
    const color = pillarOf(pillars, p.pillar).color;
    (byDate[p.date] = byDate[p.date] || []).push({ ...p, _pc: color });
  });

  const inMonth = byPillarFiltered.filter((p) => p.date && p.date.slice(0, 7) === monthKey);
  const rows = (dayFilter ? inMonth.filter((p) => p.date === dayFilter) : inMonth)
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const backlog = byPillarFiltered.filter((p) => !p.date);
  const postedN = inMonth.filter((p) => p.posted).length;

  const togglePillarFilter = (id) => {
    setPillarFilter((cur) => {
      const next = new Set(cur || legendPillars.map((p) => p.id));
      if (next.has(id)) next.delete(id); else next.add(id);
      return next.size === legendPillars.length ? null : next;
    });
  };
  const toggleDayFilter = (iso) => setDayFilter((cur) => cur === iso ? null : iso);

  return (
    <section className="ebp">
      <div className="comm-head">
        <div>
          <h2>EB</h2>
          <p>List content Employer Branding · lọc theo tháng, bấm dòng để sửa</p>
        </div>
        <div className="comm-toolbar">
          <div className="period-nav">
            <button className="iconbtn sm" onClick={() => { setRefDate(toISO(new Date(y, m - 1, 1))); setDayFilter(null); }} aria-label="Lùi"><IconChevL size={16} /></button>
            <span className="period-label sm">{monthLabel(refDate)}</span>
            <button className="iconbtn sm" onClick={() => { setRefDate(toISO(new Date(y, m + 1, 1))); setDayFilter(null); }} aria-label="Tiến"><IconChevR size={16} /></button>
            <button className="btn ghost sm" onClick={() => { setRefDate(todayISO()); setDayFilter(null); }}>Hôm nay</button>
          </div>
          <button className="btn primary sm" onClick={() => onNewPost(todayISO())}><IconPlus size={14} /> Thêm bài</button>
        </div>
      </div>

      <div className="ebp-stats">
        <span><b>{inMonth.length}</b> bài tháng này</span>
        <span><b>{postedN}</b> đã đăng</span>
        <span><b>{backlog.length}</b> chưa có ngày</span>
        {dayFilter && <button className="ebl-clearday" onClick={() => setDayFilter(null)}>Đang lọc {fmtDue(dayFilter)} ✕</button>}
      </div>

      <div className="ebp-legend">
        {legendPillars.map((p) => {
          const on = !pillarFilter || pillarFilter.has(p.id);
          return (
            <button key={p.id} className={'ebp-lchip' + (on ? ' on' : '')} onClick={() => togglePillarFilter(p.id)}>
              <i style={{ background: p.color }} />{p.name}
            </button>
          );
        })}
        <button className="ebp-lchip add" onClick={() => setShowMgr(true)}>+ Pillar</button>
      </div>

      <div className="ebl-body">
        <div className="ebl-table">
          <div className="ebl-row ebl-head">
            <span /><span>Pillar</span><span>Nội dung</span><span>Loại</span><span>Kênh</span><span>PIC</span><span>Ngày</span>
          </div>
          <div className="ebl-list">
            {rows.length === 0 && <div className="ebp-backlog-empty">Không có bài nào trong tháng này.</div>}
            {rows.map((p) => (
              <EBRow key={p.id} post={p} pillars={pillars} members={members} onOpen={onOpenPost} onToggle={onTogglePosted} />
            ))}
          </div>

          {backlog.length > 0 && (
            <>
              <div className="ebp-backlog-h" style={{ marginTop: 8 }}>Chưa có ngày <span className="backlog-n">{backlog.length}</span></div>
              <div className="ebl-list">
                {backlog.map((p) => (
                  <EBRow key={p.id} post={p} pillars={pillars} members={members} onOpen={onOpenPost} onToggle={onTogglePosted} />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="ebl-side">
          <MiniCalendar refDate={refDate} byDate={byDate} dayFilter={dayFilter} onToggleDay={toggleDayFilter} />
        </div>
      </div>

      <PillarManager open={showMgr} pillars={pillars} onUpdate={onUpdatePillar} onDelete={onDeletePillar} onCreate={onCreatePillar} onClose={() => setShowMgr(false)} />
    </section>
  );
}

Object.assign(window, { EBListView, PillarPicker, RefVisualBox, pillarOf });
