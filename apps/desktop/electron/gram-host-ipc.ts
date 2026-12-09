// Native hosting of the CentralDark-gram desktop (unpackaged WinUI 3 Telegram.exe)
// inside a Harness window's central area.
//
// WHY a bridge script and not Electron APIs: an unpackaged WinUI 3 window is a
// plain top-level HWND, so Win32 SetParent(child, hostHwnd) + WS_CHILD embeds it
// for real (keyboard/mouse/focus/resize all work natively). The MSIX/UWP build
// CANNOT be reparented — its HWND is owned by ApplicationFrameHost — which is
// exactly why the old UWP SetParent attempt failed. Main owns the machine, so
// the Win32 calls live here; the renderer only sends rects and commands.
//
// The Win32 work itself runs in gram-host-bridge.ps1 (stateless, one action per
// invocation, JSON on stdout) because Electron main has no FFI dependency.
import { BrowserWindow, ipcMain, IpcMainInvokeEvent, app } from 'electron'
import { spawn } from 'node:child_process'
import * as path from 'node:path'
import * as fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { trustedUnigramRenderer } from './unigram-launch'

// PowerShell is a separate Windows process: it cannot open an Electron ASAR
// virtual path. Packaged builds use the real extraResource; DEV uses the owner
// in electron/ (with the existing bundle-sibling compatibility fallback).
export function resolveGramBridgePath({
  packaged, resourcesPath, appPath, bundleDir
}: { packaged: boolean; resourcesPath: string; appPath: string; bundleDir: string },
  exists: (filename: string) => boolean = fs.existsSync): string {
  const name = 'gram-host-bridge.ps1'
  const candidates = packaged
    ? [path.join(resourcesPath, name)]
    : [path.join(appPath, 'electron', name), path.join(bundleDir, name)]
  const found = candidates.find(exists)
  if (!found) throw new Error('gram-host: bridge script missing (' + (packaged ? 'packaged resource' : 'DEV source') + ')')
  return found
}

function bridgePath(): string {
  return resolveGramBridgePath({
    packaged: app.isPackaged,
    resourcesPath: process.resourcesPath,
    appPath: app.getAppPath(),
    bundleDir: path.dirname(fileURLToPath(import.meta.url))
  })
}

export interface GramRect { x: number; y: number; width: number; height: number }

export interface GramHostState {
  childHwnd: number
  pid: number
  title: string
}

function resolveGramExe(): string | null {
  const configured=process.env.CENTRALDARK_GRAM_EXE
  const candidates=[configured, path.join(process.resourcesPath,'gram','Telegram.exe')]
  return candidates.find(p => !!p && path.isAbsolute(p) && path.basename(p).toLowerCase()==='telegram.exe' && fs.existsSync(p)) ?? null
}

function hostHwndOf(event: IpcMainInvokeEvent): number | null {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return null
  const buf = win.getNativeWindowHandle()
  if (buf.length >= 8) return Number(buf.readBigUInt64LE(0))
  return buf.length === 4 ? buf.readUInt32LE(0) : null
}

/** Run one bridge action; resolves with the parsed JSON line from stdout. */
export function runGramBridge(action: string, args: Record<string, unknown>, timeoutMs = 60000): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    if (process.platform !== 'win32') {
      reject(new Error('gram-host: win32 only'))
      return
    }
    const child = spawn('powershell.exe', [
      '-NoProfile', '-NonInteractive', '-File', bridgePath(), '-Action', action, '-ArgsBase64', Buffer.from(JSON.stringify(args),'utf8').toString('base64')
    ], { windowsHide: true })
    let out = ''
    let err = ''
    child.stdout.on('data', d => { out += d.toString() })
    child.stderr.on('data', d => { err += d.toString() })
    const timer = setTimeout(() => {
      child.kill()
      reject(new Error(`gram-host: bridge '${action}' timed out: ${err.slice(0, 400)}`))
    }, timeoutMs)
    child.once('error', error => { clearTimeout(timer); reject(error) })
    child.on('close', () => {
      clearTimeout(timer)
      const line = out.split(/\r?\n/).map(l => l.trim()).filter(l => l.startsWith('{')).pop()
      if (line) {
        try { resolve(JSON.parse(line)); return } catch { /* fall through */ }
      }
      reject(new Error(`gram-host: bridge '${action}' failed: ${err.slice(0, 400) || out.slice(0, 400)}`))
    })
  })
}

function asRect(payload: unknown): GramRect | null {
  if (!payload || typeof payload !== 'object') return null
  const r = payload as Record<string, unknown>
  const nums = [r.x, r.y, r.width, r.height].map(v => (typeof v === 'number' && Number.isFinite(v) ? v : null))
  if (nums.some(v => v === null)) return null
  return { x: nums[0] as number, y: nums[1] as number, width: nums[2] as number, height: nums[3] as number }
}

export function registerGramHostIpc(ownerWindow:()=>BrowserWindow|null, rendererUrl:()=>string):()=>void {
  let state: { hwnd:number; pid:number; parent:number; exe:string } | null=null
  let queue:Promise<unknown>=Promise.resolve()
  const serial=(task:()=>Promise<unknown>)=>{ const next=queue.then(task,task); queue=next.catch(()=>{}); return next }
  const trusted=(event:IpcMainInvokeEvent)=>{
    const owner=ownerWindow()
    if (!owner || owner.isDestroyed() || !trustedUnigramRenderer({
      senderId:event.sender.id,ownerId:owner.webContents.id,
      isMainFrame:event.senderFrame===event.sender.mainFrame,
      senderUrl:event.senderFrame?.url??'',rendererUrl:rendererUrl()
    })) throw new Error('CENTRALDARK_UNIGRAM_UNTRUSTED_RENDERER')
    return owner
  }
  const channels=['attach','rect','status','detach']
  const handle=(name:string,fn:(event:IpcMainInvokeEvent,payload?:unknown)=>Promise<unknown>)=>{
    ipcMain.handle('hermes:gram-host:'+name,(event,payload)=>{trusted(event); return serial(()=>{trusted(event);return fn(event,payload)})})
  }
  const goodRect=(payload:unknown)=>{const r=asRect(payload);return r && r.x>=0 && r.y>=0 && r.width>0 && r.height>0 && r.x+r.width<32768 && r.y+r.height<32768?r:null}
  const hide=async()=>{if(!state)return {ok:true};const res=await runGramBridge('hide',{...state});return res}
  handle('attach',async(event,payload)=>{
    if(process.platform!=='win32')return {ok:false,error:'Windows only'}
    const exe=resolveGramExe(), rect=goodRect((payload as {rect?:unknown})?.rect), parent=hostHwndOf(event)
    if(!exe || !rect || !parent)return {ok:false,error:'Unigram nativo ou area indisponivel'}
    if(state && state.parent!==parent)return {ok:false,error:'Unigram ja vinculado a outra janela'}
    const res=await runGramBridge('attach',{exe,hostHwnd:parent,hwnd:state?.hwnd,...rect})
    if(res.hwnd && res.pid && res.parent===parent)state={hwnd:Number(res.hwnd),pid:Number(res.pid),parent,exe}
    return res.ok && state?res:{ok:false,error:String(res.error??'Native attach not confirmed')}
  })
  handle('rect',async(_event,payload)=>{
    const r=goodRect(payload)
    if(!state || !r)return {ok:false}
    const res=await runGramBridge('rect',{...state,...r})
    return {...res,ok:res.ok===true && res.parent===state.parent}
  })
  handle('status',async()=>{if(!state)return {ok:false};const res=await runGramBridge('status',{...state});return {...res,ok:res.ok===true && res.parent===state.parent}})
  handle('detach',async()=>hide())
  return ()=>{for(const name of channels)ipcMain.removeHandler('hermes:gram-host:'+name)}
}
