'use client'

import { useState, type ReactNode } from 'react'
import { Bunny } from './Bunny'
import { Gate } from './Gate'
import { MusicButton, MusicProvider, useMusic } from './Music'

const Scene = ({ title, children }: { title: string; children: ReactNode }) => {
  const [phase, setPhase] = useState<'gated' | 'opening' | 'open'>('gated')
  const { start } = useMusic()
  return (
    <div data-gated={phase === 'gated'}>
      {phase !== 'open' && (
        <Gate
          title={title}
          onEnter={() => { start(); window.scrollTo(0, 0); setPhase('opening') }}
          onDone={() => setPhase('open')}
        />
      )}
      <main inert={phase === 'gated'}>{children}</main>
      <Bunny released={phase !== 'gated'} />
      {phase === 'open' && <MusicButton />}
    </div>
  )
}

export const Stage = ({ music, ...scene }: { music: string | null; title: string; children: ReactNode }) => (
  <MusicProvider src={music}><Scene {...scene} /></MusicProvider>
)
