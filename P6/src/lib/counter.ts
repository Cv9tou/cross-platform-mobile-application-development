import { useState } from 'react'

// Лічильник «запитів»: інструмент самоперевірки, не зразок архітектури:
// сира глобальна змінна і жодного стану батька. З debounce із P5 він
// показує 1 на «Dnipro», без нього: 6. На захисті його можна прибрати,
// але не обов'язково.

let requests = 0

export function useRequestCounter() {
  const [count, setCount] = useState(requests)
  return {
    count,
    bump: () => setCount(++requests),
  }
}
