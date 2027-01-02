import { BookOpen, Check, Plus, RefreshCw, Save } from 'lucide-react'
import { type FormEvent, useEffect, useEffectEvent, useState } from 'react'

import { CentralDarkEye } from '../eye'

import Workspaces from './CockpitWorkspaces'
import inventory from './preview-inventory.json'
import { GrafoWorkspace, VaultArtifactView } from './vault-original-views'
type Activity = { action: string; time: string }
type Task = { id: number; name: string; done: boolean }
type Local = {
  checks: Record<string, boolean>
  logs: Activity[]
  tasks: Record<string, Task[]>
  notes: Record<string, string>
  haloOn: boolean
  haloMode: string
  haloMotion: boolean
}
const defaults: Local = {
  checks: {},
  logs: [],
  tasks: {},
  notes: {},
  haloOn: false,
  haloMode: 'Atenção',
  haloMotion: false
}

function Eye({ large }: { large?: boolean }) {
  return <CentralDarkEye animated={!!large} className={large ? 'rov big' : 'rov'} size={large ? 105 : 26} />
}
export function CockpitWorkspaceArea({
  route,
  active,
  onTarget,
  skin,
  onSkin
}: {
  route: string
  active?: string
  onTarget: (target: string) => void
  skin: string
  onSkin: (skin: string) => void
}) {
  const [state, setState] = useState<Local>(defaults)
  const [toast, setToast] = useState('')
  const [taskText, setTaskText] = useState('')
  const [noteText, setNoteText] = useState(() => state.notes[route] || '')
  // Visual-only state stays in memory.
  // Snapshot the saved note on route changes; other local activity must not erase an editing draft.
  const resetRouteDraft = useEffectEvent((nextRoute: string) => {
    setNoteText(state.notes[nextRoute] || '')
    setTaskText('')
  })
  useEffect(() => {
    resetRouteDraft(route)
  }, [route])
  const record = (action: string) => {
    setState(prev => ({
      ...prev,
      logs: [{ action, time: new Date().toISOString() }, ...prev.logs].slice(0, 80)
    }))
  }
  const toggleCheck = (id: string) => {
    setState(prev => ({ ...prev, checks: { ...prev.checks, [id]: !prev.checks[id] } }))
  }
  const setHaloOn = (updater: boolean | ((prev: boolean) => boolean)) =>
    setState(prev => ({ ...prev, haloOn: typeof updater === 'function' ? updater(prev.haloOn) : updater }))
  const setHaloMotion = (updater: boolean | ((prev: boolean) => boolean)) =>
    setState(prev => ({ ...prev, haloMotion: typeof updater === 'function' ? updater(prev.haloMotion) : updater }))
  const setHaloMode = (haloMode: string) => setState(prev => ({ ...prev, haloMode }))
  const addTask = (event: FormEvent) => {
    event.preventDefault()
    const name = taskText.trim()
    if (!name) {
      return
    }
    const task: Task = { id: Date.now(), name, done: false }
    setState(prev => ({
      ...prev,
      tasks: { ...prev.tasks, [route]: [...(prev.tasks[route] || []), task] }
    }))
    setTaskText('')
    record('Adicionou item local em ' + route)
  }
  const toggleTask = (id: number) => {
    setState(prev => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [route]: (prev.tasks[route] || []).map(task => (task.id === id ? { ...task, done: !task.done } : task))
      }
    }))
    record('Atualizou etapa de tarefa local em ' + route)
  }
  const tasks = state.tasks[route] || []
  const taskBoard = () => (
    <div className="cdos-cockpit-native-tasks">
      <form onSubmit={addTask}>
        <input
          aria-label="Novo item"
          onChange={e => setTaskText(e.target.value)}
          placeholder="Adicionar item de organização"
          value={taskText}
        />
        <button disabled={!taskText.trim()} type="submit">
          <Plus size={15} /> Adicionar
        </button>
      </form>
      <div className="cdos-cockpit-native-task-columns">
        {[
          { label: 'A organizar', done: false },
          { label: 'Revisado', done: true }
        ].map(column => (
          <section key={column.label}>
            <h3>
              {column.label}
              <span>{tasks.filter(task => task.done === column.done).length}</span>
            </h3>
            {tasks
              .filter(task => task.done === column.done)
              .map(task => (
                <div className="cdos-cockpit-native-task" key={task.id}>
                  <span>{task.name}</span>
                  <button
                    aria-label={'Alterar etapa de ' + task.name}
                    onClick={() => toggleTask(task.id)}
                    type="button"
                  >
                    {task.done ? <RefreshCw size={16} /> : <Check size={16} />}
                  </button>
                </div>
              ))}
            {!tasks.some(task => task.done === column.done) && (
              <p className="cdos-cockpit-task-empty">Sem itens nesta coluna</p>
            )}
          </section>
        ))}
      </div>
    </div>
  )
  const notesEditor = () => (
    <div className="cdos-cockpit-native-notes">
      <div>
        <BookOpen size={17} />
        <span>Anotações locais — não insira credenciais</span>
        <button
          onClick={() => {
            setState(prev => ({ ...prev, notes: { ...prev.notes, [route]: noteText } }))
            record('Salvou anotações locais em ' + route)
            setToast('Anotações salvas neste dispositivo')
          }}
          type="button"
        >
          <Save size={15} /> Salvar
        </button>
      </div>
      <textarea
        aria-label="Anotações locais"
        onChange={e => setNoteText(e.target.value)}
        placeholder="Escreva ideias ou instruções da área..."
        rows={5}
        value={noteText}
      />
    </div>
  )
  const stars: string[] = []
  if (route === 'obsidian' && active === 'Grafo Vivo') {
    return <GrafoWorkspace />
  }
  if (route === 'obsidian' && (active === 'Estação Dot' || active === 'Checklist Diário')) {
    return <VaultArtifactView view={active === 'Estação Dot' ? 'station' : 'checklist'} />
  }
  return (
    <>
      <Workspaces
        active={active || ''}
        checks={state.checks}
        goTarget={onTarget}
        haloMode={state.haloMode}
        haloMotion={state.haloMotion}
        haloOn={state.haloOn}
        inventory={inventory}
        logs={state.logs}
        notesEditor={notesEditor}
        record={record}
        route={route}
        ROV={Eye}
        setHaloMode={setHaloMode}
        setHaloMotion={setHaloMotion}
        setHaloOn={setHaloOn}
        setSkin={onSkin}
        setToast={setToast}
        skin={skin}
        stars={stars}
        taskBoard={taskBoard}
        toggleCheck={toggleCheck}
      />
      {toast && (
        <div className="cdos-cockpit-toast" role="status">
          {toast}
          <button aria-label="Fechar aviso" onClick={() => setToast('')} type="button">
            ×
          </button>
        </div>
      )}
    </>
  )
}
