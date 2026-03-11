// src/stores/trading.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../services/api'
import { io } from 'socket.io-client'

export const useTradingStore = defineStore('trading', () => {
  const me = ref(null)
  const stocks = ref([])          // [{symbol, name, currentPrice}]
  const positions = ref([])       // мои позиции
  const currentDate = ref(null)
  const socket = ref(null)

  const participants = ref([])    // ← все брокеры для админки

  const balance = computed(() => {
    if (!me.value) return 0
    const cash = me.value.cash ?? 0
    const stocksValue = positions.value.reduce((sum, p) => {
      const price = stocks.value.find(s => s.symbol === p.symbol)?.currentPrice ?? 0
      return sum + p.qty * price
    }, 0)
    return +(cash + stocksValue).toFixed(2)
  })

  const totalPL = computed(() => {
    return positions.value.reduce((sum, p) => {
      const cur = stocks.value.find(s => s.symbol === p.symbol)?.currentPrice ?? 0
      return sum + (cur - p.avgPrice) * p.qty
    }, 0)
  })

  async function loadInitialData(brokerName) {
    const data = await api.get(`/api/trading/bootstrap?name=${encodeURIComponent(brokerName)}`)
    me.value = data.me
    stocks.value = data.stocks || []
    positions.value = data.positions || []
    currentDate.value = data.currentDate || null
  }

  // вот это для админа
  async function loadParticipants() {
    const data = await api.get('/api/trading/participants')
    // это массив: [{ brokerId, name, cash, positions: [...] }]
    participants.value = data
  }

  function connectSocket() {
    if (socket.value) return
    const s = io('http://localhost:3000', {
      transports: ['websocket'],
    })

    s.on('tick', (msg) => {
      if (msg.date) currentDate.value = msg.date
      if (Array.isArray(msg.prices)) {
        msg.prices.forEach(p => {
          const found = stocks.value.find(s => s.symbol === p.symbol)
          if (found) {
            found.currentPrice = p.price
          } else {
            stocks.value.push({
              symbol: p.symbol,
              name: p.symbol,
              currentPrice: p.price,
            })
          }
        })
      }
      // когда прилетает тик — можно обновить P/L на админке за счёт текущих цен
    })

    s.on('disconnect', () => {
      socket.value = null
    })

    socket.value = s
  }

  async function buy(symbol, qty) {
    const res = await api.post('/api/trading/buy', {
      brokerId: String(me.value.id),
      symbol,
      qty,
    })
    positions.value = res.positions
    me.value.cash = res.cash
  }

  async function sell(symbol, qty) {
    const res = await api.post('/api/trading/sell', {
      brokerId: String(me.value.id),
      symbol,
      qty,
    })
    positions.value = res.positions
    me.value.cash = res.cash
  }

  return {
    me,
    stocks,
    positions,
    currentDate,
    participants,
    balance,
    totalPL,
    loadInitialData,
    loadParticipants,
    connectSocket,
    buy,
    sell,
  }
})
