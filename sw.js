// Nhận thông báo do máy ở nhà gửi, chạy được cả khi trang đã ẩn hay đã đóng. Không giữ bản sao nào của trang web
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()))
addEventListener('push', e => e.waitUntil((async () => {
  let d = {}; try { d = e.data.json() } catch { }
  const open = (await clients.matchAll({ type: 'window' })).some(c => c.visibilityState === 'visible'); if (open && !d.hello) return // đang nhìn trang thì xem tiến độ ngay trên đó
  const bar = d.p >= 0 ? '▰'.repeat(Math.round(d.p / 10)) + '▱'.repeat(10 - Math.round(d.p / 10)) + ' ' : ''
  await registration.showNotification(d.t || 'Xưởng Sách', { body: bar + (d.b || ''), tag: 'xuong-sach', renotify: !!d.end, silent: !d.end, icon: 'icon-192.png', badge: 'badge.png', lang: 'vi' })
})()))
addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => {
  const w = (await clients.matchAll({ type: 'window' }))[0]; if (w) { await w.focus(); w.postMessage('viec') } else await clients.openWindow('./#tu-xa')
})()) })
