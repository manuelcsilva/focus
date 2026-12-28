import { useEffect, useState, useRef } from 'react'
import type { TimerMode } from './types/timer'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from './components/ui/card';

const durations: Record<TimerMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const modeLabels:Record<TimerMode, string> = {
  focus: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
}

function App() {
  const sessionCompleted = useRef(false)
  const endTime = useRef<number | null>(null)
  const [mode, setMode] = useState<TimerMode>('focus')
  const [timeLeft, setTimeLeft] = useState<number>(durations[mode])
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [sessions, setSessions] = useState<number>(() => {
    return Number(localStorage.getItem('focus-sessions') ?? 0)
  })

  function resetTimer() {
    sessionCompleted.current = false
    endTime.current = null
    setIsRunning(false)
    setTimeLeft(durations[mode])
  }

  function changeMode(newMode: TimerMode) {
    sessionCompleted.current = false
    endTime.current = null
    setIsRunning(false)
    setMode(newMode)
    setTimeLeft(durations[newMode])
  }

  useEffect(() => {
    if (!isRunning || sessionCompleted.current) return
    
    const intervalId = setInterval(() => {
      if (endTime.current === null) return

      setTimeLeft(Math.max(0, 
        Math.ceil((endTime.current! - Date.now()) / 1000
      )))
    }, 250) 

    return () => clearInterval(intervalId)
  }, [isRunning])


  useEffect(() => {
    if (timeLeft !== 0 || !isRunning) return

    setIsRunning(false) // TODO: corrigir 
    sessionCompleted.current = true

    if (mode === 'focus') {
      setSessions((prev) => prev + 1)
    }
  }, [timeLeft, isRunning, mode])

  useEffect(() => {
    localStorage.setItem('focus-sessions', String(sessions))
  }, [sessions])

  return (
    <main className="flex flex-col items-center justify-center min-h-screen gap-4 bg-zinc-950 text-white">
      <h1 className='text-6xl font-semibold'>Focus</h1>
      <p className='font-semibold'>Make time for what matters most.</p>
      
      <Card className="w-full max-w-md rounded-2xl p-8 gap-4 flex flex-col items-center justify-center dark">
        <div className='bg-zinc-700 rounded-xl w-full overflow-hidden'>
          <div style={{ width: `${(durations[mode] - timeLeft) / durations[mode] * 100}%` }} className='bg-zinc-400 h-full p-2 rounded-xl'/>
        </div>
        <p className='text-5xl font-bold'>{Math.floor(timeLeft/ 60)}:{String(timeLeft % 60).padStart(2, '0')}</p>
        <h2>{modeLabels[mode]} Session</h2>
        <p>{isRunning ? 'In progress' : 'Paused'}</p>
      </Card>
      
      <Button onClick={() => {
        if (timeLeft === 0) return
        if (!isRunning) endTime.current = Date.now() + timeLeft * 1000
        setIsRunning(!isRunning)
        setTimeLeft(Math.max(0, 
          Math.ceil((endTime.current! - Date.now()) / 1000
        )))        
      }} className='w-full max-w-md rounded-xl p-6 font-semibold bg-zinc-800 '>
        {isRunning ? 'Pause' : 'Start'}
      </Button>
      <Button onClick={resetTimer} className='w-full max-w-md rounded-xl p-6 font-semibold '>
        Reset
      </Button>
      
      <Tabs value={mode} onValueChange={(value) => changeMode(value as TimerMode)} className='dark w-full max-w-md'>
        <TabsList className='w-full'>
          <TabsTrigger value='focus'>Focus</TabsTrigger>
          <TabsTrigger value='short'>Short Break</TabsTrigger>
          <TabsTrigger value='long'>Long Break</TabsTrigger>
        </TabsList>
      </Tabs>
      <p className=''>Sessions: {sessions}</p>
    </main>
  )
}

export default App