import { useEffect, useState } from 'react'

export function useDebouncedValue(value, delayMs = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    // Clearing a search input should feel immediate rather than waiting for the timer.
    if (value === '') {
      setDebouncedValue('')
      return undefined
    }

    const timerId = window.setTimeout(() => {
      setDebouncedValue(value)
    }, delayMs)

    return () => window.clearTimeout(timerId)
  }, [value, delayMs])

  return debouncedValue
}
