import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Activity, ArrowLeft, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Copy, Download, FileUp, FolderPlus, Home, Moon, Pencil, Plus, Search, Settings, Sun, Trash2, Upload, X } from 'lucide-react'
import type { AppData, CardSet, Flashcard, MediaAttachment } from './types'
import { loadData, saveData } from './utils/storage'
import { checkAnswer } from './utils/answers'
import { scheduleCorrectCard, scheduleWrongCard } from './utils/queue'

const uid = () => crypto.randomUUID()
const blankCard = (): Flashcard => ({ id: uid(), question: '', answer: '', explanation: '', questionMedia: [], answerMedia: [], createdAt: Date.now(), attempts: 0, errors: 0, lastShownAt: null, nextDueAt: null, interval: 0, status: 'new', history: [] })

function MediaView({ items }: { items: MediaAttachment[] }) {
  return <div className="media-grid">{items.map(m => <div className="media-item" key={m.id}>
    {m.kind === 'image' ? <img src={m.url} alt={m.name} /> : m.kind === 'video' ? <video src={m.url} controls /> : <audio src={m.url} controls />}
  </div>)}</div>
}

function App() {
  const [data, setData] = useState<AppData | null>(null)
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState('')
  useEffect(() => { loadData().then(d => { setData(d); setReady(true) }).catch(() => { setToast('Не удалось открыть локальную базу данных') }) }, [])
  useEffect(() => { if (data) saveData(data).catch(() => setToast('Ошибка сохранения данных')) }, [data])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t) }, [toast])
  if (!ready || !data) return <div className="loading">Загружаем AtaevCardsMed…</div>
  const update = (fn: (d: AppData) => AppData) => setData(old => old ? fn(old) : old)
  const setTheme = (theme: 'light' | 'dark') => update(d => ({ ...d, settings: { theme } }))
  return <div className={`app ${data.settings.theme}`}>
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark">A</span><span>AtaevCardsMed<small>Медицинские карточки</small></span></Link>
      <nav className="topnav">
        <Link to="/"><Home size={17}/> Главная</Link>
        <Link to="/sets"><BookOpen size={17}/> Наборы</Link>
        <Link to="/stats"><Activity size={17}/> Статистика</Link>
      </nav>
      <div className="top-actions">
        <button className="icon-btn" title="Переключить тему" onClick={() => setTheme(data.settings.theme === 'light' ? 'dark' : 'light')}>{data.settings.theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>
        <Link className="icon-btn" to="/settings" title="Настройки"><Settings size={18}/></Link>
      </div>
    </header>
    <main className="main">
      <Routes>
        <Route path="/" element={<HomePage data={data} update={update} />} />
        <Route path="/sets" element={<SetsPage data={data} update={update} />} />
        <Route path="/sets/:setId" element={<SetPage data={data} update={update} notify={setToast} />} />
        <Route path="/study/:setId/:mode" element={<StudyPage data={data} update={update} notify={setToast} />} />
        <Route path="/stats" element={<StatsPage data={data} />} />
        <Route path="/settings" element={<SettingsPage data={data} update={update} notify={setToast} />} />
        <Route path="*" element={<HomePage data={data} update={update} />} />
      </Routes>
    </main>
    {toast && <div className="toast">{toast}</div>}
    <footer>Ваши карточки хранятся локально на этом устройстве · AtaevCardsMed</footer>
  </div>
}

function HomePage({ data, update }: { data: AppData; update: (fn: (d: AppData) => AppData) => void }) {
  const navigate = useNavigate()
  const total = data.sets.reduce((n, s) => n + s.cards.length, 0)
  const attempts = data.sets.flatMap(s => s.cards).flatMap(c => c.history)
  const correct = attempts.filter(a => a.correct).length
  const pct = attempts.length ? Math.round(correct / attempts.length * 100) : 0
  const createSet = () => {
    const title = prompt('Название нового набора:')
    if (!title?.trim()) return
    const set: CardSet = { id: uid(), title: title.trim(), description: '', createdAt: Date.now(), cards: [] }
    update(d => ({ ...d, sets: [set, ...d.sets] }))
    navigate(`/sets/${set.id}`)
  }
  return <div className="page">
    <section className="hero"><div><div className="eyebrow">ВАША ЛИЧНАЯ МЕДИЦИНСКАЯ БИБЛИОТЕКА</div><h1>Учись эффективнее.<br/><span>Запоминай надолго.</span></h1><p>Создавай карточки, проверяй себя и возвращайся к сложным терминам в нужный момент.</p><div className="hero-actions"><button className="btn primary" onClick={createSet}><Plus size={18}/> Создать набор</button><button className="btn secondary" onClick={() => navigate('/sets')}><BookOpen size={18}/> Мои наборы</button></div></div><div className="hero-art"><div className="floating-card card-back">Анатомия <span>01 / 24</span></div><div className="floating-card card-front"><span className="mini-label">ВОПРОС</span><strong>Что такое остеон?</strong><div className="fake-line"/><div className="fake-line short"/><span className="card-bottom">AtaevCardsMed ✦</span></div><div className="orb">✳</div></div></section>
    <section className="stats-row"><Stat icon={<BookOpen/>} label="Всего карточек" value={total}/><Stat icon={<FolderPlus/>} label="Наборов" value={data.sets.length}/><Stat icon={<Check/>} label="Правильных ответов" value={`${pct}%`}/></section>
    <div className="section-heading"><div><h2>Продолжить обучение</h2><p>Выберите набор и начните повторение</p></div><Link to="/sets" className="text-link">Все наборы <ChevronRight size={16}/></Link></div>
    <div className="set-grid">{data.sets.slice(0, 3).map(s => <SetTile key={s.id} set={s} onClick={() => navigate(`/sets/${s.id}`)}/>)}
      <button className="add-set-tile" onClick={createSet}><span><Plus/></span><b>Создать новый набор</b><small>Добавьте собственные вопросы и термины</small></button>
    </div>
  </div>
}
function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><div><strong>{value}</strong><small>{label}</small></div></div> }
function SetTile({ set, onClick }: { set: CardSet; onClick: () => void }) { return <button className="set-tile" onClick={onClick}><div className="set-tile-top"><span className="set-icon"><BookOpen/></span><span className="count-pill">{set.cards.length} карточек</span></div><h3>{set.title}</h3><p>{set.description || 'Без описания'}</p><div className="tile-bottom"><span>Открыть набор</span><ChevronRight size={17}/></div></button> }

function SetsPage({ data, update }: { data: AppData; update: (fn: (d: AppData) => AppData) => void }) {
  const navigate = useNavigate()
  const create = () => { const title = prompt('Название набора:'); if (!title?.trim()) return; const description = prompt('Описание (необязательно):') || ''; const s: CardSet = { id: uid(), title: title.trim(), description, createdAt: Date.now(), cards: [] }; update(d => ({ ...d, sets: [s, ...d.sets] })); navigate(`/sets/${s.id}`) }
  return <div className="page"><PageTitle title="Мои наборы" subtitle="Организуйте материал по предметам и темам" action={<button className="btn primary" onClick={create}><Plus size={18}/> Новый набор</button>}/><div className="set-grid">{data.sets.map(s => <SetTile key={s.id} set={s} onClick={() => navigate(`/sets/${s.id}`)}/>)}</div>{!data.sets.length && <Empty title="Пока нет наборов" text="Создайте первый набор, чтобы добавить карточки."/>}</div>
}
function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) { return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }

function SetPage({ data, update, notify }: { data: AppData; update: (fn: (d: AppData) => AppData) => void; notify: (s: string) => void }) {
  const { setId = '' } = useParams()
  const navigate = useNavigate()
  const set = data.sets.find(s => s.id === setId)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('new')
  const [editing, setEditing] = useState<Flashcard | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  if (!set) return <Empty title="Набор не найден" text="Возможно, он был удалён."/>
  const patchSet = (fn: (s: CardSet) => CardSet) => update(d => ({ ...d, sets: d.sets.map(s => s.id === setId ? fn(s) : s) }))
  const cards = [...set.cards].filter(c => (c.question + ' ' + c.answer).toLowerCase().includes(search.toLowerCase())).filter(c => filter === 'all' || c.status === filter).sort((a,b) => sort === 'errors' ? b.errors-a.errors : sort === 'old' ? a.createdAt-b.createdAt : b.createdAt-a.createdAt)
  const removeCard = (id: string) => { if (!confirm('Удалить эту карточку?')) return; patchSet(s => ({ ...s, cards: s.cards.filter(c => c.id !== id) })) }
  const startStudy = (mode: 'flashcard' | 'typing') => { if (!set.cards.length) { notify('Сначала добавьте карточки'); return }; update(d => ({ ...d, queue: { setId, mode, queue: set.cards.map(c => c.id), currentIndex: 0, repeatAfter: {} } })); navigate(`/study/${setId}/${mode}`) }
  const exportSet = () => { const blob = new Blob([JSON.stringify(set, null, 2)], { type: 'application/json' }); downloadBlob(blob, `${set.title}.json`) }
  const importFile = async (file?: File) => { if (!file) return; try { const raw = JSON.parse(await file.text()); const incoming = Array.isArray(raw) ? raw : raw.cards; if (!Array.isArray(incoming)) throw new Error(); const parsed = incoming.map((c: any) => ({ ...blankCard(), ...c, id: uid(), questionMedia: c.questionMedia || [], answerMedia: c.answerMedia || [], history: c.history || [] })); patchSet(s => ({ ...s, cards: [...s.cards, ...parsed] })); notify(`Импортировано карточек: ${parsed.length}`) } catch { notify('Не удалось прочитать JSON-файл') } }
  return <div className="page"><button className="back-link" onClick={() => navigate('/sets')}><ArrowLeft size={16}/> Все наборы</button><div className="set-header"><div><div className="eyebrow">НАБОР КАРТОЧЕК</div><h1>{set.title}</h1><p>{set.description || 'Добавьте описание набора в настройках набора.'}</p><span className="muted">{set.cards.length} карточек</span></div><div className="study-actions"><button className="btn primary" onClick={() => startStudy('flashcard')}>Изучать карточки</button><button className="btn secondary" onClick={() => startStudy('typing')}>Проверить знания</button></div></div>
    <div className="toolbar"><div className="searchbox"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск по вопросам и ответам"/></div><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">Все статусы</option><option value="new">Новые</option><option value="learning">Изучаются</option><option value="known">Выученные</option><option value="review">На повторении</option></select><select value={sort} onChange={e => setSort(e.target.value)}><option value="new">Сначала новые</option><option value="old">Сначала старые</option><option value="errors">По ошибкам</option></select><button className="btn primary" onClick={() => setEditing(blankCard())}><Plus size={17}/> Добавить</button></div>
    <div className="bulk-row"><label><input type="checkbox" checked={cards.length > 0 && selected.length === cards.length} onChange={e => setSelected(e.target.checked ? cards.map(c => c.id) : [])}/> Выбрать все</label><div><label className="import-btn"><FileUp size={15}/> Импорт JSON<input type="file" accept=".json,application/json" hidden onChange={e => importFile(e.target.files?.[0])}/></label><button className="link-button" onClick={exportSet}><Download size={15}/> Экспорт набора</button>{selected.length > 0 && <button className="link-button danger-text" onClick={() => { if (confirm(`Удалить ${selected.length} карточек?`)) { patchSet(s => ({ ...s, cards: s.cards.filter(c => !selected.includes(c.id)) })); setSelected([]) } }}><Trash2 size={15}/> Удалить выбранные ({selected.length})</button>}</div></div>
    <div className="card-list">{cards.map((c,i) => <div className="manage-card" key={c.id}><input type="checkbox" checked={selected.includes(c.id)} onChange={e => setSelected(v => e.target.checked ? [...v,c.id] : v.filter(x => x !== c.id))}/><span className="row-number">{String(i+1).padStart(2,'0')}</span><div className="manage-content"><strong>{c.question}</strong><p>{c.answer}</p><div className="card-meta"><span className={`status ${c.status}`}>{c.status === 'known' ? 'Выучена' : c.status === 'review' ? 'Повторение' : c.status === 'learning' ? 'Изучается' : 'Новая'}</span><span>{c.errors} ошибок</span></div></div><div className="row-actions"><button title="Редактировать" onClick={() => setEditing(c)}><Pencil size={16}/></button><button title="Дублировать" onClick={() => patchSet(s => ({ ...s, cards: [...s.cards, { ...c, id: uid(), createdAt: Date.now(), attempts: 0, errors: 0, history: [] }] }))}><Copy size={16}/></button><button title="Удалить" onClick={() => removeCard(c.id)}><Trash2 size={16}/></button></div></div>)}</div>
    {!cards.length && <Empty title="Карточки не найдены" text={search ? 'Измените поисковый запрос или фильтр.' : 'Добавьте первую карточку в этот набор.'}/>}
    {editing && <CardEditor card={editing} onClose={() => setEditing(null)} onSave={card => { patchSet(s => ({ ...s, cards: s.cards.some(c => c.id === card.id) ? s.cards.map(c => c.id === card.id ? card : c) : [...s.cards, card] })); setEditing(null); notify('Карточка сохранена') }}/>}
  </div>
}

function CardEditor({ card, onClose, onSave }: { card: Flashcard; onClose: () => void; onSave: (c: Flashcard) => void }) {
  const [draft, setDraft] = useState<Flashcard>({ ...card, questionMedia: [...card.questionMedia], answerMedia: [...card.answerMedia] })
  const [error, setError] = useState('')
  const addMedia = async (side: 'questionMedia' | 'answerMedia', file?: File) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Файл слишком большой. Максимальный размер — 5 МБ.'); return }
    const kind = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : null
    if (!kind) { setError('Поддерживаются только изображения, видео и аудио.'); return }
    const url = await new Promise<string>((resolve,reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(file) })
    setDraft(d => ({ ...d, [side]: [...d[side], { id: uid(), kind, name: file.name, url, source: 'file' }] }))
    setError('')
  }
  const addUrl = (side: 'questionMedia' | 'answerMedia') => {
    const url = prompt('Вставьте прямую ссылку на изображение, видео или аудио:')
    if (!url) return
    const ext = url.split('?')[0].split('.').pop()?.toLowerCase()
    const kind = ['png','jpg','jpeg','gif','webp','svg'].includes(ext || '') ? 'image' : ['mp4','webm','mov'].includes(ext || '') ? 'video' : ['mp3','wav','ogg','m4a'].includes(ext || '') ? 'audio' : null
    if (!kind) { setError('Не удалось определить тип файла по расширению ссылки.'); return }
    setDraft(d => ({ ...d, [side]: [...d[side], { id: uid(), kind, name: url.split('/').pop() || 'Медиафайл', url, source: 'url' }] }))
  }
  const mediaControls = (side: 'questionMedia' | 'answerMedia') => <><div className="media-controls"><label className="upload-label"><Upload size={15}/> Загрузить файл<input hidden type="file" accept="image/*,video/*,audio/*" onChange={e => addMedia(side,e.target.files?.[0])}/></label><button type="button" className="link-button" onClick={() => addUrl(side)}>Добавить URL</button></div><MediaView items={draft[side]}/>{draft[side].map(m => <button type="button" className="remove-media" key={m.id} onClick={() => setDraft(d => ({ ...d, [side]: d[side].filter(x => x.id !== m.id) }))}><X size={13}/> Удалить {m.name}</button>)}</>
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}><div className="modal editor-modal"><div className="modal-head"><div><h2>{card.question ? 'Редактировать карточку' : 'Новая карточка'}</h2><p>Вопрос и ответ обязательны</p></div><button className="icon-btn" onClick={onClose}><X/></button></div><div className="form-scroll"><label className="field">Вопрос<textarea rows={3} value={draft.question} onChange={e => setDraft(d => ({ ...d, question: e.target.value }))} placeholder="Введите термин или вопрос…"/></label><div className="field"><span>Медиа к вопросу</span>{mediaControls('questionMedia')}</div><label className="field">Ответ<textarea rows={4} value={draft.answer} onChange={e => setDraft(d => ({ ...d, answer: e.target.value }))} placeholder="Введите правильный ответ…"/></label><div className="field"><span>Медиа к ответу</span>{mediaControls('answerMedia')}</div><label className="field">Дополнительное пояснение<textarea rows={3} value={draft.explanation} onChange={e => setDraft(d => ({ ...d, explanation: e.target.value }))} placeholder="Необязательное пояснение…"/></label>{error && <div className="inline-error">{error}</div>}</div><div className="modal-foot"><button className="btn secondary" onClick={onClose}>Отмена</button><button className="btn primary" onClick={() => { if (!draft.question.trim() || !draft.answer.trim()) { setError('Заполните вопрос и правильный ответ.'); return }; onSave(draft) }}>Сохранить</button></div></div></div>
}

function StudyPage({ data, update, notify }: { data: AppData; update: (fn: (d: AppData) => AppData) => void; notify: (s: string) => void }) {
  const { setId = '', mode = 'flashcard' } = useParams()
  const navigate = useNavigate()
  const set = data.sets.find(s => s.id === setId)
  const [queue, setQueue] = useState<string[]>(() => data.queue?.setId === setId ? data.queue.queue : set?.cards.map(c => c.id) || [])
  const [index, setIndex] = useState(() => data.queue?.setId === setId ? data.queue.currentIndex : 0)
  const [revealed, setRevealed] = useState(false)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const currentId = queue[index]
  const card = set?.cards.find(c => c.id === currentId)
  useEffect(() => { update(d => ({ ...d, queue: { setId, mode: mode === 'typing' ? 'typing' : 'flashcard', queue, currentIndex: index, repeatAfter: {} } })) }, [queue,index,setId,mode])
  const isTyping = mode === 'typing'
  const moveNext = () => { setRevealed(false); setChecked(false); setTyped(''); setIndex(i => i + 1 >= queue.length ? 0 : i + 1) }
  const record = (correct: boolean, value = '') => {
    if (!card || !set) return
    const updated: Flashcard = { ...card, attempts: card.attempts + 1, errors: card.errors + (correct ? 0 : 1), lastShownAt: Date.now(), status: correct ? 'known' : 'review', history: [...card.history, { id: uid(), at: Date.now(), typed: value, correct, mode: isTyping ? 'typing' : 'flashcard' }] }
    let nextQueue = [...queue]
    if (correct) {
      Object.assign(updated, scheduleCorrectCard(card))
      nextQueue = nextQueue.filter((id, i) => id !== card.id || i <= index)
    } else {
      const remaining = nextQueue.slice(index + 1).filter(id => id !== card.id)
      const scheduled = scheduleWrongCard(remaining, card.id, updated.errors)
      nextQueue = [...nextQueue.slice(0,index+1), ...scheduled.queue]
      notify('Карточка добавлена на повторение')
    }
    update(d => ({ ...d, sets: d.sets.map(s => s.id === setId ? { ...s, cards: s.cards.map(c => c.id === card.id ? updated : c) } : s) }))
    setQueue(nextQueue)
    if (index >= nextQueue.length - 1) setIndex(0)
    else setIndex(i => i + 1)
    setRevealed(false); setChecked(false); setTyped('')
  }
  const submit = () => { if (!card || checked || !typed.trim()) return; setChecked(true); record(checkAnswer(typed,card.answer), typed) }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typingTarget = target.matches('input, textarea, [contenteditable="true"]')
      if (e.key === 'Escape') { navigate(`/sets/${setId}`); return }
      if (typingTarget) { if (isTyping && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (!checked) submit(); else moveNext() }; return }
      if (e.key === ' ') { e.preventDefault(); if (!isTyping) setRevealed(v => !v) }
      if (e.key === 'Enter') { e.preventDefault(); if (isTyping) { if (checked) moveNext(); else submit() } else if (revealed) moveNext(); else setRevealed(true) }
      if (!isTyping && revealed && e.key === '1') record(true)
      if (!isTyping && revealed && e.key === '2') record(false)
      if (e.key === 'ArrowRight') moveNext()
      if (e.key === 'ArrowLeft') setIndex(i => Math.max(0,i-1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, checked, revealed, typed, queue, index, isTyping])
  if (!set || !card) return <div className="page"><Empty title="Обучение завершено" text="В этой очереди больше нет карточек."/><button className="btn primary" onClick={() => navigate(`/sets/${setId}`)}>Вернуться к набору</button></div>
  const position = index + 1
  const correctNow = checked && checkAnswer(typed, card.answer)
  return <div className="study-page"><div className="study-top"><button className="back-link" onClick={() => navigate(`/sets/${setId}`)}><ArrowLeft size={16}/> {set.title}</button><span className="mode-label">{isTyping ? 'ПРОВЕРКА ОТВЕТА' : 'ФЛЕШ-КАРТОЧКИ'}</span><span className="muted">{position} / {queue.length}</span></div><div className="progress-track"><div style={{ width: `${Math.min(100,position/Math.max(queue.length,1)*100)}%` }}/></div><div className="study-content"><div className="study-card-wrap"><div className={`study-card ${revealed && !isTyping ? 'flipped' : ''}`} onClick={() => { if (!isTyping) setRevealed(v => !v) }} role="button" tabIndex={0}><div className="study-face front"><span className="mini-label">ВОПРОС</span><h2>{card.question}</h2><MediaView items={card.questionMedia}/>{!isTyping && <small>Нажмите на карточку или Space, чтобы увидеть ответ</small>}</div><div className="study-face back"><span className="mini-label">ПРАВИЛЬНЫЙ ОТВЕТ</span><h2>{card.answer}</h2><MediaView items={card.answerMedia}/>{card.explanation && <div className="explanation"><b>Пояснение</b><p>{card.explanation}</p></div>}</div></div></div>
    {isTyping ? <div className="answer-panel"><label htmlFor="answer-input">Ваш ответ</label><textarea id="answer-input" ref={inputRef} rows={3} value={typed} onChange={e => setTyped(e.target.value)} disabled={checked} placeholder="Напишите ответ своими словами…"/>{checked && <div className={`result-box ${correctNow ? 'success' : 'error'}`}><strong>{correctNow ? '✓ Правильно' : 'Есть ошибка'}</strong><p>Правильный ответ: {card.answer}</p><MediaView items={card.answerMedia}/>{card.explanation && <small>{card.explanation}</small>}</div>}<div className="answer-actions">{!checked ? <button className="btn primary wide" disabled={!typed.trim()} onClick={submit}>Проверить <span>↵</span></button> : <button className="btn primary wide" onClick={moveNext}>Следующий вопрос <ChevronRight size={17}/></button>}</div></div> : <div className="flash-actions">{!revealed ? <button className="btn primary wide" onClick={() => setRevealed(true)}>Показать ответ <span>Space</span></button> : <><button className="btn success-btn" onClick={() => record(true)}><Check size={17}/> Знал <kbd>1</kbd></button><button className="btn error-btn" onClick={() => record(false)}><X size={17}/> Не знал <kbd>2</kbd></button><button className="btn secondary" onClick={() => navigate(`/sets/${setId}`)}><Pencil size={16}/> Изменить карточку</button><button className="btn secondary" onClick={moveNext}>Следующая <ChevronRight size={16}/></button></>}</div>}
    <div className="keyboard-hint">Space — ответ · Enter — следующий вопрос · Esc — выйти</div></div></div>
}

function StatsPage({ data }: { data: AppData }) {
  const cards = data.sets.flatMap(s => s.cards)
  const attempts = cards.flatMap(c => c.history)
  const correct = attempts.filter(a => a.correct).length
  const hardest = [...cards].filter(c => c.attempts).sort((a,b) => b.errors-a.errors).slice(0,5)
  const pending = cards.filter(c => c.status === 'review').length
  return <div className="page"><PageTitle title="Статистика" subtitle="Отслеживайте прогресс и находите сложные темы"/><div className="stats-row large"><Stat icon={<BookOpen/>} label="Всего карточек" value={cards.length}/><Stat icon={<Check/>} label="Правильные ответы" value={correct}/><Stat icon={<X/>} label="Ошибки" value={attempts.length-correct}/><Stat icon={<Activity/>} label="Точность" value={`${attempts.length ? Math.round(correct/attempts.length*100) : 0}%`}/></div><section className="panel"><div className="section-heading"><div><h2>Карточки на повторении</h2><p>{pending} карточек требуют дополнительного внимания</p></div><span className="review-badge">{pending}</span></div><h2 className="subheading">Самые сложные карточки</h2>{hardest.length ? hardest.map(c => <div className="hard-row" key={c.id}><div><b>{c.question}</b><small>{c.attempts} попыток · {c.errors} ошибок</small></div><span className="error-count">{c.errors} ошибок</span></div>) : <Empty title="Пока нет статистики" text="Начните обучение, чтобы здесь появились результаты."/>}</section></div>
}

function SettingsPage({ data, update, notify }: { data: AppData; update: (fn: (d: AppData) => AppData) => void; notify: (s: string) => void }) {
  const importAll = async (file?: File) => { if (!file) return; try { const raw = JSON.parse(await file.text()); if (!Array.isArray(raw.sets)) throw new Error(); update(d => ({ ...d, sets: raw.sets, settings: raw.settings || d.settings })); notify('Резервная копия импортирована') } catch { notify('Некорректный файл резервной копии') } }
  const exportAll = () => downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'ataevcardsmed-backup.json')
  return <div className="page"><PageTitle title="Настройки" subtitle="Управление внешним видом и данными"/><section className="panel settings-panel"><h2>Внешний вид</h2><p>Выберите удобную тему оформления.</p><div className="theme-options"><button className={`theme-option ${data.settings.theme==='light'?'selected':''}`} onClick={() => update(d => ({...d,settings:{theme:'light'}}))}><Sun/> Светлая</button><button className={`theme-option ${data.settings.theme==='dark'?'selected':''}`} onClick={() => update(d => ({...d,settings:{theme:'dark'}}))}><Moon/> Тёмная</button></div><hr/><h2>Резервное копирование</h2><p>Экспортируйте все наборы в JSON и импортируйте их на другом устройстве вручную.</p><div className="settings-actions"><button className="btn primary" onClick={exportAll}><Download size={17}/> Экспортировать все данные</button><label className="btn secondary import-btn"><Upload size={17}/> Импортировать копию<input hidden type="file" accept=".json,application/json" onChange={e => importAll(e.target.files?.[0])}/></label></div><div className="notice"><CircleHelp size={18}/><span>Сейчас данные хранятся в IndexedDB браузера на этом устройстве. Для автоматической синхронизации между устройствами в следующей версии потребуется сервер и авторизация.</span></div><hr/><h2>Опасная зона</h2><button className="btn danger-btn" onClick={() => { if (confirm('Удалить все наборы и карточки? Это действие нельзя отменить.')) { update(d => ({...d,sets:[],queue:null})); notify('Все наборы удалены') } }}><Trash2 size={17}/> Удалить все данные</button></section></div>
}
function Empty({ title, text }: { title: string; text: string }) { return <div className="empty"><span><BookOpen size={23}/></span><h3>{title}</h3><p>{text}</p></div> }
function downloadBlob(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url) }

export default App
