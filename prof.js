const rd = GPUAdapter.prototype.requestDevice; let D, Q, n = 0, rec = [], names = new WeakMap(), mods = new WeakMap(); window.on = false
GPUAdapter.prototype.requestDevice = async function (d = {}) { const f = new Set(d.requiredFeatures || []); f.add('timestamp-query'); D = await rd.call(this, { ...d, requiredFeatures: [...f] }); Q = D.createQuerySet({ type: 'timestamp', count: 4096 }); return D }
const cs = GPUDevice.prototype.createShaderModule; GPUDevice.prototype.createShaderModule = function (d) { const m = cs.call(this, d); mods.set(m, d); return m }
for (const k of ['createComputePipeline', 'createComputePipelineAsync']) { const o = GPUDevice.prototype[k]; GPUDevice.prototype[k] = function (d) { const r = o.call(this, d), set = p => { names.set(p, [d.label || mods.get(d.compute.module)?.label, mods.get(d.compute.module)?.code]); return p }; return r.then ? r.then(set) : set(r) } }
const bp = GPUCommandEncoder.prototype.beginComputePass; GPUCommandEncoder.prototype.beginComputePass = function (d) {
  if (!window.on) return bp.call(this, d)
  const enc = this; let pl; const bg = {}
  return { setPipeline: p => { pl = p }, setBindGroup: (i, g, ...r) => { bg[i] = [g, r] }, end() { }, pushDebugGroup() { }, popDebugGroup() { }, insertDebugMarker() { }, label: '', dispatchWorkgroups(x, y = 1, z = 1) {
    const w = n < 4094 ? { timestampWrites: { querySet: Q, beginningOfPassWriteIndex: n, endOfPassWriteIndex: n + 1 } } : {}; if (n < 4094) { rec.push([pl, x, y, z]); n += 2 }
    const p = bp.call(enc, w); p.setPipeline(pl); for (const i in bg) p.setBindGroup(+i, bg[i][0], ...bg[i][1]); p.dispatchWorkgroups(x, y, z); p.end() } }
}
window.prof = async (k, B, T, h) => {
  await doi(k, B, T, h, 3); n = 0; rec = []; window.on = true; const t0 = performance.now(), a = new (h ? Float16Array : Float32Array)(B * 3 * T * T).fill(.5), r = await S[k].run({ x: new ort.Tensor(h ? 'float16' : 'float32', a, [B, 3, T, T]) }); r[S[k].outputNames[0]].data; const wall = performance.now() - t0; window.on = false
  const b = D.createBuffer({ size: n * 8, usage: 0x200 | 4 }), c = D.createBuffer({ size: n * 8, usage: 9 }), e = D.createCommandEncoder(); e.resolveQuerySet(Q, 0, n, b, 0); e.copyBufferToBuffer(b, 0, c, 0, n * 8); D.queue.submit([e.finish()]); await c.mapAsync(1)
  const ts = new BigInt64Array(c.getMappedRange().slice(0)), m = {}; let tot = 0
  window.recs = rec.map(([p, ...d], i) => [names.get(p)?.[0], d.join('x'), Number(ts[i * 2 + 1] - ts[i * 2]) / 1e6, names.get(p)?.[1]])
  for (const [q, , ms] of recs) { const l = String(q).slice(0, 50); (m[l] ??= [0, 0]); m[l][0] += ms; m[l][1]++; tot += ms }
  return { wall: Math.round(wall), tot: +tot.toFixed(1), disp: rec.length, span: Number(ts[n - 1] - ts[0]) / 1e6, top: Object.entries(m).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16).map(([k, v]) => k + ' ' + v[0].toFixed(1) + '/' + v[1]) }
}
