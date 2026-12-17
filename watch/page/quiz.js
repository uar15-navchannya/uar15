import { back } from '@zos/router'
import { setScrollMode, SCROLL_MODE_FREE } from '@zos/page'
import { makeScreen, text, button, buzz, store, shuffle, C } from './ui'
import { FACTS } from './data'

const N = 10
let s, qs, i, score, timer, opts, chosen

// Малює питання; після відповіді (chosen !== null) — правильна зелена, хибна червона
function draw() {
  s.clear()
  const f = qs[i]
  text(s, 90, 24, 274, 36, `${i + 1} / ${qs.length}`, 26, C.muted)
  text(s, 40, 62, 374, 140, f.q, 28)
  opts.forEach((o, k) => {
    const c = chosen === null ? C.gray : o === f.a ? C.green : k === chosen ? C.red : C.gray
    button(s, 37, 212 + k * 72, 380, 62, o, () => pick(k), c, chosen === null ? C.grayP : c, 26)
  })
  text(s, 0, 500, 454, 60, '', 20)   // запас знизу, щоб останній варіант прокручувався до центру
}

function pick(k) {
  if (chosen !== null) return
  chosen = k
  const right = opts[k] === qs[i].a
  if (right) score++; else buzz('strong')
  draw()
  timer = setTimeout(() => { i++; ask() }, right ? 900 : 2200)
}

function ask() {
  if (i >= qs.length) return finish()
  const f = qs[i]
  opts = shuffle([f.a].concat(f.w)); chosen = null
  draw()
}

function finish() {
  s.clear()
  const best = Math.max(store.get('quiz_best', 0), score)
  store.set('quiz_best', best)
  buzz(score === N ? 'long' : 'mid')
  text(s, 60, 70, 334, 50, 'Результат', 34, C.orange)
  text(s, 60, 130, 334, 90, `${score} з ${N}`, 64, score >= 8 ? C.green : score < 5 ? C.red : C.text)
  text(s, 60, 226, 334, 36, `Найкраще: ${best} з ${N}`, 24, C.muted)
  button(s, 77, 280, 300, 62, 'Ще раз', start, C.orange, C.orangeP)
  button(s, 97, 354, 260, 58, 'Меню', () => back())
}

function start() {
  qs = shuffle(FACTS).slice(0, N); i = 0; score = 0; ask()
}

Page({
  build() {
    try { setScrollMode({ mode: SCROLL_MODE_FREE }) } catch (e) {}
    s = makeScreen(); start()
  },
  onDestroy() { if (timer) clearTimeout(timer) }
})
