import { push } from '@zos/router'
import { makeScreen, text, button, C, serviceState, store, fmt } from './ui'

Page({
  build() {
    const s = makeScreen()
    text(s, 60, 28, 334, 50, 'UAR-15S', 40, C.orange)
    // Коротко про обслуговування — щоб бачити одразу
    const st = serviceState()
    let line = 'Обслуговування: натисни «Почистив»', col = C.muted
    if (st.last) {
      const d = Math.min(st.shto.shots / 500 * 14, st.shto.days)
      const due = st.shto.shots <= 0 || st.shto.days <= 0
      line = due ? 'Час на ЩТО!' : `ЩТО: ${st.shto.days} дн. / ${st.shto.shots} постр.`
      col = due ? C.red : d <= 3 ? C.orange : C.green
    }
    text(s, 50, 78, 354, 36, line, 24, col)
    const bd = store.get('best_dis', 0), ba = store.get('best_as', 0)
    button(s, 62, 122, 330, 64, 'ТТХ-тест', () => push({ url: 'page/quiz' }), C.orange, C.orangeP)
    button(s, 52, 196, 350, 64, 'Розбирання' + (bd ? ' · ' + fmt(bd) : ''), () => push({ url: 'page/drill', params: 'dis' }))
    button(s, 52, 270, 350, 64, 'Збирання' + (ba ? ' · ' + fmt(ba) : ''), () => push({ url: 'page/drill', params: 'as' }))
    button(s, 87, 344, 280, 62, 'Обслуговування', () => push({ url: 'page/service' }))
  }
})
