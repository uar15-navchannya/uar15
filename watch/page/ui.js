import { createWidget, deleteWidget, widget, align, text_style, prop } from '@zos/ui'
import { localStorage } from '@zos/storage'
import { Vibrator, VIBRATOR_SCENE_SHORT_MIDDLE, VIBRATOR_SCENE_SHORT_STRONG, VIBRATOR_SCENE_DURATION } from '@zos/sensor'

export const W = 454
export const C = { bg: 0x000000, orange: 0xf25c05, orangeP: 0xa63f03, green: 0x2f9e4a, red: 0xd2402f, gray: 0x262b22, grayP: 0x3a4135, text: 0xffffff, muted: 0x9aa08f, violet: 0x8f7bff }

// Віджети поточного екрана — щоб легко очистити й перемалювати
export function makeScreen() {
  const list = []
  return {
    add(type, opt) { const w = createWidget(type, opt); list.push(w); return w },
    clear() { while (list.length) { try { deleteWidget(list.pop()) } catch (e) {} } }
  }
}

export function text(scr, x, y, w, h, t, size = 30, color = C.text, alignH = align.CENTER_H) {
  return scr.add(widget.TEXT, { x, y, w, h, text: t, text_size: size, color, align_h: alignH, align_v: align.CENTER_V, text_style: text_style.WRAP })
}

export function button(scr, x, y, w, h, t, onClick, color = C.gray, press = C.grayP, size = 30) {
  return scr.add(widget.BUTTON, { x, y, w, h, text: t, text_size: size, color: C.text, normal_color: color, press_color: press, radius: Math.round(h / 2), click_func: onClick })
}

export function setText(wd, t) { wd.setProperty(prop.TEXT, t) }

let vib = null
export function buzz(kind = 'mid') {
  try {
    if (!vib) vib = new Vibrator()
    const mode = kind === 'strong' ? VIBRATOR_SCENE_SHORT_STRONG : kind === 'long' ? VIBRATOR_SCENE_DURATION : VIBRATOR_SCENE_SHORT_MIDDLE
    vib.stop()
    vib.start({ mode })
  } catch (e) {}
}

export const store = {
  get(k, d) { try { const v = localStorage.getItem(k, d); return v === undefined || v === null ? d : v } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
}

export const pad = n => (n < 10 ? '0' : '') + n
export const fmt = s => Math.floor(s / 60) + ':' + pad(s % 60)
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t } return a }

// Обслуговування (п. 2.8 настанови): ЩТО — 500 пострілів або 14 днів; ПО — 7 днів; ТО-1 — 1000; ТО-2 — 2000; РТО — 5000
export const DAY = 864e5
export function serviceState() {
  const now = Date.now()
  const last = store.get('svc_last', 0), shots = store.get('svc_shots', 0), total = store.get('svc_total', 0)
  const days = last ? Math.floor((now - last) / DAY) : null
  const left = (every, done) => every - (done % every)
  return {
    last, shots, total, days,
    shto: { shots: 500 - shots, days: last ? 14 - days : null },
    po: last ? 7 - days : null,
    to1: left(1000, total), to2: left(2000, total), rto: left(5000, total)
  }
}
