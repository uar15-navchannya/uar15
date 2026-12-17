import { setScrollMode, SCROLL_MODE_FREE } from '@zos/page'
import { align } from '@zos/ui'
import { makeScreen, text, button, buzz, store, serviceState, C } from './ui'

// Облік: пострілів після чищення і всього; дні після чищення. Терміни — п. 2.8 настанови
let s

const col = v => (v === null ? C.muted : v <= 0 ? C.red : C.green)
const daysTxt = v => (v === null ? '—' : v <= 0 ? 'пора' : `${v} дн.`)
const shotsTxt = v => (v <= 0 ? 'пора' : `${v} постр.`)

function add(k) {
  store.set('svc_shots', Math.max(0, store.get('svc_shots', 0) + k))
  store.set('svc_total', Math.max(0, store.get('svc_total', 0) + k))
  buzz('mid'); draw()
}

function cleaned() {
  store.set('svc_last', Date.now()); store.set('svc_shots', 0)
  buzz('long'); draw()
}

function draw() {
  s.clear()
  const st = serviceState()
  text(s, 70, 40, 314, 44, 'Обслуговування', 30, C.orange)
  text(s, 50, 84, 354, 30, st.last ? `Чистка: ${st.days === 0 ? 'сьогодні' : st.days + ' дн. тому'}` : 'Чистку ще не відмічено', 24, C.muted)
  text(s, 50, 114, 354, 36, `Після чистки: ${st.shots} постр.`, 26)
  button(s, 42, 158, 116, 60, '+10', () => add(10), C.gray, C.grayP, 30)
  button(s, 169, 158, 116, 60, '+30', () => add(30), C.gray, C.grayP, 30)
  button(s, 296, 158, 116, 60, '+100', () => add(100), C.gray, C.grayP, 30)
  button(s, 67, 230, 320, 66, 'Почистив', cleaned, C.orange, C.orangeP, 32)
  // що й коли за настановою
  const shtoDue = st.shto.shots <= 0 || (st.shto.days !== null && st.shto.days <= 0)
  const rows = [
    ['ЩТО', shtoDue ? 'пора' : `${st.shto.shots} / ${daysTxt(st.shto.days)}`, shtoDue ? 0 : 1],
    ['ПО', daysTxt(st.po), st.po],
    ['Всього постр.', String(st.total), null],
    ['ТО-1', shotsTxt(st.to1), st.to1],
    ['ТО-2', shotsTxt(st.to2), st.to2],
    ['РТО', shotsTxt(st.rto), st.rto],
  ]
  rows.forEach(([k, v, n], j) => {
    text(s, 66, 310 + j * 44, 180, 40, k, 24, C.muted, align.LEFT)
    text(s, 214, 310 + j * 44, 174, 40, v, 24, n === null ? C.text : col(n), align.RIGHT)
  })
  text(s, 50, 578, 354, 110, 'ЩТО — 500 постр. або 14 дн.; ПО — 7 дн.; ТО-1 — 1000 постр. або 6 міс.; ТО-2 — 2000 або рік; РТО — 5000.', 22, C.muted)
  button(s, 117, 696, 220, 52, '−10', () => add(-10), C.gray, C.grayP, 26)
}

Page({
  build() {
    try { setScrollMode({ mode: SCROLL_MODE_FREE }) } catch (e) {}
    s = makeScreen(); draw()
  }
})
