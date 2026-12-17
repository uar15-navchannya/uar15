import { back } from '@zos/router'
import { setPageBrightTime } from '@zos/display'
import { onKey, offKey, KEY_SELECT, KEY_UP, KEY_DOWN, KEY_SHORTCUT, KEY_EVENT_CLICK } from '@zos/interaction'
import { makeScreen, text, button, setText, buzz, store, fmt, C } from './ui'
import { DIS, ASM } from './data'

// Розбирання / збирання на час: кроки по черзі, «Готово» — екраном або фізичною кнопкою (зручно в рукавицях)
let s, kind, steps, n, t0, tick, clock, running

function intro() {
  s.clear(); running = false
  const best = store.get('best_' + kind, 0)
  text(s, 60, 52, 334, 44, kind === 'dis' ? 'Неповне розбирання' : 'Збирання', 30, C.orange)
  text(s, 50, 100, 354, 116, `${steps.length} кроків. Тисни «Готово» після кожного — екраном або будь-якою кнопкою праворуч.`, 24, C.muted)
  text(s, 50, 222, 354, 40, best ? `Рекорд: ${fmt(best)}` : 'Рекорду ще немає', 28)
  button(s, 77, 280, 300, 70, 'Старт', begin, C.orange, C.orangeP, 34)
}

function begin() {
  n = 0; t0 = Date.now(); running = true
  buzz('mid'); step()
  tick = setInterval(() => { if (clock) setText(clock, fmt(Math.floor((Date.now() - t0) / 1000))) }, 1000)
}

function step() {
  s.clear()
  clock = text(s, 127, 30, 200, 60, fmt(Math.floor((Date.now() - t0) / 1000)), 48, C.orange)
  text(s, 100, 92, 254, 34, `Крок ${n + 1} з ${steps.length}`, 24, C.muted)
  text(s, 40, 128, 374, 190, steps[n], 30)
  button(s, 87, 330, 280, 74, 'Готово ›', done, C.green, 0x1f6d33, 34)
}

function done() {
  if (!running) return
  n++
  if (n < steps.length) { buzz('mid'); step(); return }
  running = false; clearInterval(tick)
  const sec = Math.floor((Date.now() - t0) / 1000), old = store.get('best_' + kind, 0)
  const record = !old || sec < old
  if (record) store.set('best_' + kind, sec)
  buzz('long')
  s.clear(); clock = null
  text(s, 60, 60, 334, 50, record ? 'Новий рекорд!' : 'Готово', 34, record ? C.green : C.orange)
  text(s, 60, 120, 334, 90, fmt(sec), 72)
  text(s, 60, 214, 334, 36, old ? `Попередній рекорд: ${fmt(old)}` : 'Перша спроба', 24, C.muted)
  button(s, 77, 270, 300, 62, 'Ще раз', intro, C.orange, C.orangeP)
  button(s, 97, 344, 260, 58, 'Меню', () => back())
}

Page({
  onInit(params) { kind = params === 'as' ? 'as' : 'dis'; steps = kind === 'as' ? ASM : DIS },
  build() {
    try { setPageBrightTime({ brightTime: 600000 }) } catch (e) {}   // екран не гасне 10 хв, поки тренуєшся
    s = makeScreen(); intro()
    try {
      onKey({ callback: (key, ev) => {
        if (running && ev === KEY_EVENT_CLICK && (key === KEY_SELECT || key === KEY_UP || key === KEY_DOWN || key === KEY_SHORTCUT)) { done(); return true }
        return false
      } })
    } catch (e) {}
  },
  onDestroy() { if (tick) clearInterval(tick); try { offKey() } catch (e) {} }
})
