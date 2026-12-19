import { useState } from 'react'
import Modal from './ui/Modal'
import SelectField from './ui/SelectField'
import TextField from './ui/TextField'
import Button from './ui/Button'
import { useAppData } from '../context/AppDataContext'

export default function AddToRoutineModal({ exercise, open, onClose }) {
  const { routines, addToRoutine } = useAppData()

  const [routineId, setRoutineId] = useState('')
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('8')
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState('')
  const [saving, setSaving] = useState(false)

  function validate() {
    const next = {}
    if (!routineId) next.routineId = 'Choose a routine.'
    if (!(Number(sets) >= 1 && Number(sets) <= 10)) next.sets = 'Sets must be between 1 and 10.'
    if (!(Number(reps) >= 1 && Number(reps) <= 50)) next.reps = 'Reps must be between 1 and 50.'
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSaving(true)
    try {
      await addToRoutine(Number(routineId), { exerciseId: exercise.id, sets: Number(sets), reps: Number(reps), rest: 90 })
      const name = routines.find((r) => r.id === Number(routineId)).name
      setSaved(`Added to ${name}.`)
    } catch (error) {
      setErrors({ form: error.message })
    } finally {
      setSaving(false)
    }
    
  }

  function handleClose() {
    setErrors({})
    setSaved('')
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Add to routine">
      {saved ? (
        <div className="flex flex-col gap-4">
          <p role="status" className="text-success">{saved}</p>
          <Button onClick={handleClose}>Done</Button>
        </div>
      ) : routines.length === 0 ?(
          <div className='flex flex-col justify-center items-center gap-4'>
            <p className='text-muted'>You don't have any routines yet.</p>
            <Button to="/routines/new">Build a routine</Button>
          </div>
        ) : ( 

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <p className="text-muted">{exercise.name}</p>

          <SelectField label="Routine" value={routineId} error={errors.routineId} onChange={(e) => setRoutineId(e.target.value)}>
            <option value="">Choose a routine</option>
            {routines.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </SelectField>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Sets" type="number" min="1" max="10" value={sets} error={errors.sets} onChange={(e) => setSets(e.target.value)}/>
            <TextField label="Reps" type="number" min="1" max="50" value={reps} error={errors.reps} onChange={(e) => setReps(e.target.value)}/>
          </div>
          {errors.form && <p role="alert" className="text-error">{errors.form}</p>}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Adding…' : 'Add'}</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
