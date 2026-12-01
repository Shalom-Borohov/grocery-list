import { useRef, useState } from 'react'
import { COMMON_COPY } from '../copy/common'
import { NoteField } from './NoteField'

type NoteOpening = { isAlwaysOpen: true } | { addButtonClassName: string }

type AddableNoteProps = NoteOpening & {
  note: string | undefined
  onSave: (note: string | undefined) => void
}

export function AddableNote({ note, onSave, ...opening }: AddableNoteProps) {
  const [isNoteOpen, setNoteOpen] = useState(note !== undefined)
  const lastSavedNote = useRef(note)

  function saveNote(typed: string) {
    const trimmed = typed.trim() || undefined

    if (trimmed !== lastSavedNote.current) {
      lastSavedNote.current = trimmed
      onSave(trimmed)
    }
  }

  if (isNoteOpen || 'isAlwaysOpen' in opening) {
    return (
      <NoteField
        label={COMMON_COPY.note}
        defaultValue={note}
        autoFocus={note === undefined}
        onChange={(event) => saveNote(event.target.value)}
      />
    )
  }

  return (
    <button type="button" className={`quiet-button ${opening.addButtonClassName}`} onClick={() => setNoteOpen(true)}>
      {COMMON_COPY.addNote}
    </button>
  )
}
