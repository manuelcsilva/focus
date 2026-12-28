import { useEffect, useState, useRef } from 'react'
import type { TimerMode } from '@/types/timer'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Field, FieldGroup } from '@/components/ui/field';
import { Settings } from 'lucide-react'

const modeLabels:Record<TimerMode, string> = {
  focus: 'Focus',
  short: 'Short Break',
  long: 'Long Break',
}

function App() {
  const [durations, setDurations] = useState<Record<TimerMode, number>>( localStorage.getItem('focus-durations') ? JSON.parse(localStorage.getItem('focus-durations')!) : {
    focus: 25 * 60,
    short: 5 * 60,
    long: 15 * 60,
  })
  const sessionCompleted = useRef(false)
  const endTime = useRef<number | null>(null)
  const [mode, setMode] = useState<TimerMode>('focus')
  const [timeLeft, setTimeLeft] = useState<number>(durations[mode])
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [sessions, setSessions] = useState<number>(() => {
    return Number(localStorage.getItem('focus-sessions') ?? 0)
  })
  const [draftDurations, setDraftDurations] = useState<Record<TimerMode, string>>({
    focus: '25',
    short: '5',
    long: '15',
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

  // calculate time left every 250ms if the timer is running
  useEffect(() => {
    if (!isRunning || sessionCompleted.current) return
    
    const intervalId = setInterval(() => {
      if (endTime.current === null) return

      const newTimeLeft = Math.max(0, Math.ceil((endTime.current - Date.now()) / 1000))

      setTimeLeft(newTimeLeft)

      if (mode === 'focus' && newTimeLeft === 0 && !sessionCompleted.current) {
        sessionCompleted.current = true
        setIsRunning(false)
        setSessions((prev) => prev + 1)
      }
      
    }, 250) 

    return () => clearInterval(intervalId)
  }, [isRunning, mode])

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
        <p className='text-5xl font-bold tabular-nums'>{Math.floor(timeLeft/ 60)}:{String(timeLeft % 60).padStart(2, '0')}</p>
        <h2>{modeLabels[mode]} Session</h2>
        <p>{isRunning ? 'In progress' : 'Paused'}</p>
      </Card>
      
      <Button onClick={() => {
        if (timeLeft === 0) return
        if (isRunning) {
          setTimeLeft(Math.max(0, 
            Math.ceil((endTime.current! - Date.now()) / 1000
          )))           
          setIsRunning(!isRunning) 
        } else {
          endTime.current = Date.now() + timeLeft * 1000
          setIsRunning(!isRunning)
        } 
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
      <Dialog>
        <DialogTrigger className='absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-800 transition-colors'>
          <Settings className='w-5 h-5' />
        </DialogTrigger>
        <DialogContent className='dark'>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>Adjust the durations for each timer mode.</DialogDescription>
            <FieldGroup>
              <Field>
                <Label htmlFor='focus-duration'>Focus Duration (minutes)</Label>
                <Input id='focus-duration' type='number' value={draftDurations.focus} onChange={(e) => setDraftDurations((prev) => ({ ...prev, focus: e.target.value }))} min={1} max={180} />
              </Field>
              <Field>
                <Label htmlFor='short-duration'>Short Break Duration (minutes)</Label>
                <Input id='short-duration' type='number' value={draftDurations.short} onChange={(e) => setDraftDurations((prev) => ({ ...prev, short: e.target.value }))} min={1} max={180} />
              </Field>
              <Field>
                <Label htmlFor='long-duration'>Long Break Duration (minutes)</Label>
                <Input id='long-duration' type='number' value={draftDurations.long} onChange={(e) => setDraftDurations((prev) => ({ ...prev, long: e.target.value }))} min={1} max={180} />
              </Field>
              <DialogFooter>
                <Button onClick={() => {
                  if (Number(draftDurations.focus) < 1 || Number(draftDurations.short) < 1 || Number(draftDurations.long) < 1) {
                    alert('Durations must be at least 1 minute.')
                    return
                  } else if (Number(draftDurations.focus) > 180 || Number(draftDurations.short) > 180 || Number(draftDurations.long) > 180) {
                    alert('Durations must be at most 180 minutes.')
                    return
                  } else if (!Number.isFinite(Number(draftDurations.focus)) || !Number.isFinite(Number(draftDurations.short)) || !Number.isFinite(Number(draftDurations.long))) {
                    alert('Durations must be valid numbers.')
                    return
                  } else if (!Number.isInteger(Number(draftDurations.focus)) || !Number.isInteger(Number(draftDurations.short))|| !Number.isInteger(Number(draftDurations.long))) {
                    alert('Durations must be whole numbers.')
                    return
                  }
                    const newDurations: Record<TimerMode, number> = {
                      focus: Number(draftDurations.focus) * 60,
                      short: Number(draftDurations.short) * 60,
                      long: Number(draftDurations.long) * 60,
                    }
                    setDurations(newDurations)
                    setDraftDurations({
                      focus: String(newDurations.focus / 60),
                      short: String(newDurations.short / 60),
                      long: String(newDurations.long / 60),
                    })
                    localStorage.setItem('focus-durations', JSON.stringify(newDurations))
                    sessionCompleted.current = false
                    endTime.current = null
                    setIsRunning(false)
                    setTimeLeft(newDurations[mode])
                }} type='submit'>
                  Save
                </Button>
                <DialogClose onClick={() => {
                  setDraftDurations({
                    focus: String(durations.focus / 60),
                    short: String(durations.short / 60),
                    long: String(durations.long / 60),
                  })
                }}>
                  <Button variant='outline'>Cancel</Button>
                </DialogClose>
              </DialogFooter>
            </FieldGroup>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </main>
  )
}

export default App