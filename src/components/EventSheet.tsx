import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip, Field, Icon, PrimaryButton, Sheet, inputCls } from './ui'
import { deleteEvent, saveEvent, uid, type CalEvent, type EventType, type Task } from '../store'

const types: EventType[] = ['Service', 'Bible Study', 'Visit', 'Meeting', 'Personal']

export function EventSheet({ event, date, onClose }: { event?: CalEvent; date: string; onClose: () => void }) {
  const { t } = useTranslation()
  const [title, setTitle] = useState(event?.title ?? '')
  const [d, setD] = useState(event?.date ?? date)
  const [time, setTime] = useState(event?.time ?? '09:00')
  const [place, setPlace] = useState(event?.place ?? '')
  const [type, setType] = useState<EventType>(event?.type ?? 'Service')
  const [repeat, setRepeat] = useState<'none' | 'weekly'>(event?.repeat ?? 'none')
  const [notes, setNotes] = useState(event?.notes ?? '')
  const [tasks, setTasks] = useState<Task[]>(event?.tasks ?? [])
  const [newTask, setNewTask] = useState('')
  const [err, setErr] = useState('')

  const addTask = () => {
    if (!newTask.trim()) return
    setTasks([...tasks, { id: uid(), text: newTask.trim(), done: false }])
    setNewTask('')
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return setErr(t('calendar.needTitle'))
    const pending = newTask.trim() ? [...tasks, { id: uid(), text: newTask.trim(), done: false }] : tasks
    saveEvent({ id: event?.id ?? uid(), title: title.trim(), date: d, time, place: place.trim(), type, notes: notes.trim(), repeat, tasks: pending })
    onClose()
  }

  return (
    <Sheet title={event ? t('calendar.edit') : t('calendar.add')} onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <Field label={t('calendar.title')}><input value={title} onChange={(e) => { setTitle(e.target.value); setErr('') }} className={inputCls} placeholder={t('calendar.titleHint')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('calendar.date')}><input type="date" value={d} onChange={(e) => setD(e.target.value)} className={inputCls} /></Field>
          <Field label={t('calendar.time')}><input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} /></Field>
        </div>
        <Field label={t('calendar.place')}><input value={place} onChange={(e) => setPlace(e.target.value)} className={inputCls} /></Field>
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t('calendar.type')}</span>
          <div className="flex flex-wrap gap-3 pb-1">
            {types.map((x) => <Chip key={x} active={type === x} onClick={() => setType(x)}>{x}</Chip>)}
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t('calendar.repeat')}</span>
          <div className="flex gap-3 pb-1">
            <Chip active={repeat === 'none'} onClick={() => setRepeat('none')}>{t('calendar.once')}</Chip>
            <Chip active={repeat === 'weekly'} onClick={() => setRepeat('weekly')}>{t('calendar.weekly')}</Chip>
          </div>
        </div>
        <Field label={t('calendar.notes')}><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={`${inputCls} py-3`} /></Field>
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t('calendar.tasksTitle')}</span>
          <div className="space-y-2">
            {tasks.map((k) => (
              <div key={k.id} className="inset flex min-h-12 items-center gap-3 px-3">
                <input type="checkbox" checked={k.done} onChange={() => setTasks(tasks.map((x) => (x.id === k.id ? { ...x, done: !x.done } : x)))} className="h-6 w-6 accent-[var(--color-gold)]" />
                <span className={`flex-1 ${k.done ? 'text-muted line-through' : ''}`}>{k.text}</span>
                <button type="button" aria-label="Remove" onClick={() => setTasks(tasks.filter((x) => x.id !== k.id))} className="h-10 w-10 text-xl text-muted">×</button>
              </div>
            ))}
            <div className="flex gap-3">
              <input value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTask() } }} className={inputCls} placeholder={t('calendar.taskHint')} />
              <button type="button" onClick={addTask} aria-label={t('calendar.addTask')} className="btn3d btn3d-sm h-12 w-14 shrink-0"><Icon name="plus" size={22} /></button>
            </div>
          </div>
        </div>
        {err && <p className="text-center text-sm font-semibold text-red">{err}</p>}
        <div className="space-y-5 pt-2">
          <PrimaryButton type="submit">{t('calendar.save')}</PrimaryButton>
          {event && <PrimaryButton tone="red" onClick={() => { deleteEvent(event.id); onClose() }}>{t('calendar.delete')}</PrimaryButton>}
        </div>
      </form>
    </Sheet>
  )
}
