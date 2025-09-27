import { rest } from 'msw'

export const handlers = [
  rest.get('http://localhost:3000/api/layouts', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json([
      { id: 'strip3', name: '3‑photo strip', price: 5.0, shots: 3 },
      { id: 'strip4', name: '4‑photo strip', price: 6.0, shots: 4 }
    ]))
  }),
  rest.get('http://localhost:3000/api/products', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json([{ id: 'digital', name: 'Digital', price: 0 }, { id: 'print', name: 'Print', price: 5 }]))
  }),
  rest.post('http://localhost:3000/api/payments', (req, res, ctx) => {
    return res(ctx.status(200), ctx.json({ ok: true, id: 'pay_123' }))
  })
]
