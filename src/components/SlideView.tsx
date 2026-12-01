import { THEMES } from '../lib/slides'
import type { Settings, Slide } from '../store'

export function SlideView({ slide, theme, font, className = '' }: { slide: Slide; theme: Settings['sermonTheme']; font: Settings['sermonFont']; className?: string }) {
  const t = THEMES[theme]
  const face = font === 'serif' ? 'var(--font-display)' : 'system-ui, sans-serif'
  const lines = slide.body.split('\n').filter(Boolean)
  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ containerType: 'inline-size', aspectRatio: '16/9', background: t.bg, color: t.fg, fontFamily: face }}>
      {slide.kind === 'title' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-center">
          <p style={{ fontSize: '8cqw', fontWeight: 700, lineHeight: 1.1 }}>{slide.title}</p>
          <span style={{ marginTop: '3cqw', width: '10cqw', height: '0.5cqw', background: t.accent }} />
          {slide.body && <p style={{ marginTop: '3cqw', fontSize: '3.4cqw', color: t.muted }}>{slide.body}</p>}
        </div>
      )}
      {slide.kind === 'verse' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-[8cqw] text-center">
          <p style={{ fontSize: slide.body ? (slide.body.length > 220 ? '3.6cqw' : '4.8cqw') : '8cqw', fontStyle: slide.body ? 'italic' : 'normal', fontWeight: slide.body ? 400 : 700, lineHeight: 1.3 }}>{slide.body || slide.title}</p>
          {slide.body && <p style={{ marginTop: '3cqw', fontSize: '3.6cqw', fontWeight: 700, color: t.accent }}>{slide.title}</p>}
        </div>
      )}
      {(slide.kind === 'point' || slide.kind === 'text') && (
        <div className="absolute inset-0 flex flex-col px-[7cqw] py-[6cqw]">
          {slide.title && <p style={{ fontSize: '6cqw', fontWeight: 700, color: t.accent, lineHeight: 1.1 }}>{slide.title}</p>}
          <div style={{ marginTop: slide.title ? '3cqw' : 0, fontSize: lines.length > 4 ? '3.4cqw' : '4.4cqw', lineHeight: 1.35 }} className="space-y-[1.4cqw]">
            {lines.map((l, i) => <p key={i}>{slide.kind === 'point' ? '• ' : ''}{l}</p>)}
          </div>
        </div>
      )}
    </div>
  )
}
