import { useEffect, useMemo, useRef, useState } from 'react'
import { openuiLibrary } from '@openuidev/react-ui'
import { Renderer } from '@openuidev/react-lang'
import './App.css'

const THEMES = ['默认禅意', '禅意水墨', '赛博朋克', '极简线条', '复古木纹']

function useKnockSound() {
  const ctxRef = useRef(null)
  return () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!ctxRef.current) ctxRef.current = new AC()
      const ctx = ctxRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(560, t)
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.16)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.55, t + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
      osc.connect(g).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.36)

      const len = Math.floor(ctx.sampleRate * 0.04)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.005))
      const src = ctx.createBufferSource()
      src.buffer = buf
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1500
      bp.Q.value = 1.1
      const ng = ctx.createGain()
      ng.gain.value = 0.22
      src.connect(bp).connect(ng).connect(ctx.destination)
      src.start(t)
    } catch (e) {}
  }
}

export default function App() {
  const SYS = useMemo(() => openuiLibrary.prompt(), [])
  const [merit, setMerit] = useState(0)
  const [knocks, setKnocks] = useState([])
  const [content, setContent] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [theme, setTheme] = useState(THEMES[0])
  const [receipt, setReceipt] = useState('')
  const [strike, setStrike] = useState(0)
  const playSound = useKnockSound()

  useEffect(() => {
    const m = localStorage.getItem('muyu_merit')
    const k = localStorage.getItem('muyu_knocks')
    const t = localStorage.getItem('muyu_theme')
    if (m) setMerit(parseInt(m))
    if (k) setKnocks(JSON.parse(k))
    if (t && THEMES.includes(t)) setTheme(t)
  }, [])

  useEffect(() => {
    localStorage.setItem('muyu_merit', String(merit))
    localStorage.setItem('muyu_knocks', JSON.stringify(knocks))
    localStorage.setItem('muyu_theme', theme)
  }, [merit, knocks, theme])

  async function generate(nextMerit, nextKnocks, nextTheme) {
    const themePrompt = nextTheme === THEMES[0] ? '' : `界面风格采用${nextTheme}。`
    const prompt = `当前功德数: ${nextMerit}。最近5次敲击时间: ${nextKnocks.join(', ')}。${themePrompt}请用 OpenUI Lang 生成一个木鱼功德面板，包含 Metric、柱图或按钮，流式输出。`

    setContent('')
    setReceipt('')
    setIsStreaming(true)

    let fullContent = ''
    try {
      const res = await fetch('/api/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: SYS },
            { role: 'user', content: prompt }
          ],
          stream: true
        })
      })

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue
          try {
            const json = JSON.parse(data)
            const delta = json.choices?.[0]?.delta?.content || ''
            fullContent += delta
            setContent(fullContent)
          } catch (e) {}
        }
      }

      if (fullContent) {
        const summary = fullContent.substring(0, 150) + (fullContent.length > 150 ? '…' : '')
        setReceipt(`小票 #${nextMerit}\n时间: ${new Date().toISOString()}\n主题: ${nextTheme}\n摘要: ${summary}\n功德 +1`)
      }
    } catch (e) {
      setContent('模型没回，先看样例')
    } finally {
      setIsStreaming(false)
    }
  }

  const knock = () => {
    if (isStreaming) return
    const now = new Date().toISOString()
    const nextKnocks = [...knocks.slice(-4), now]
    const nextMerit = merit + 1
    setKnocks(nextKnocks)
    setMerit(nextMerit)
    setStrike((s) => s + 1)
    playSound()
    generate(nextMerit, nextKnocks, theme)
  }

  const changeTheme = () => {
    if (isStreaming) return
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]
    setTheme(next)
    if (merit > 0) {
      setStrike((s) => s + 1)
      generate(merit, knocks, next)
    }
  }

  return (
    <main className="zen">
      <div className="light-beam" aria-hidden />
      <div className="lantern left" aria-hidden />
      <div className="lantern right" aria-hidden />

      <header>
        <div className="brand">Burn The Chat</div>
        <div className="subtitle">MOKUGYO · BLESS YOUR MIND</div>
      </header>

      <section className={`stage${strike > 0 ? ' struck' : ''}`} key={`stage${strike}`}>
        <div className="stage-glow" aria-hidden />
        <div className="halo" aria-hidden />
        <div className="halo inner" aria-hidden />

        <div
          className="instrument"
          onClick={knock}
          role="button"
          aria-label="Strike the Mokugyo"
          tabIndex={0}
        >
          <img src="/muyu.png" alt="Wooden Mokugyo" draggable="false" />
        </div>

        <div className="pedestal" aria-hidden />
        {strike > 0 && <div className="wave play" aria-hidden />}
      </section>

      <section className="merit">
        <div className="merit-label">MERIT ACCUMULATED</div>
        <div className="merit-number" key={merit}>{merit}</div>
      </section>

      <section className="controls">
        <button className="strike-button" onClick={knock} disabled={isStreaming}>
          {isStreaming ? '…' : 'Strike the Mokugyo'}
        </button>
        <button className="theme-button" onClick={changeTheme} disabled={isStreaming}>
          ◇ &nbsp; Switch Theme · {theme}
        </button>
      </section>

      <section className="board" aria-live="polite">
        {content ? (
          <div className="ui-card">
            <Renderer library={openuiLibrary} response={content} isStreaming={isStreaming} />
          </div>
        ) : (
          <p className="hint">One strike — the model sketches this panel live.</p>
        )}
      </section>

      {receipt && <aside className="receipt">{receipt}</aside>}

      <footer>One strike. One good deed.</footer>
    </main>
  )
}
