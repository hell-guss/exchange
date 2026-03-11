<template>
  <div v-if="me" class="trader-page">
    <!-- верхняя стеклянная панель с инфой -->
    <div class="glass-card header-block">
      <div>
        <h2 class="title">Торги</h2>
        <p class="muted small">данные бегут по сокету из 5-й лабы</p>
      </div>
      <div class="header-stats">
        <div class="stat-pill">
          брокер: <strong>{{ me.name }}</strong>
        </div>
        <div class="stat-pill">
          дата: <strong>{{ currentDate || '—' }}</strong>
        </div>
        <div class="stat-pill">
          баланс: <strong>{{ balance }}</strong>
        </div>
        <div
          class="stat-pill"
          :class="totalPL >= 0 ? 'pill-green' : 'pill-red'"
        >
          P/L: <strong>{{ totalPL.toFixed(2) }}</strong>
        </div>
      </div>
    </div>

    <!-- две колонки: акции и мои позиции -->
    <div class="columns">
      <!-- левая колонка -->
      <section class="glass-card panel">
        <h3 class="panel-title">Акции</h3>
        <div class="table-glass">
          <table class="table">
            <thead>
              <tr>
                <th>Тикер</th>
                <th>Название</th>
                <th>Цена</th>
                <th>Кол-во</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in stocks" :key="s.symbol">
                <td>{{ s.symbol }}</td>
                <td>{{ s.name }}</td>
                <td>{{ s.currentPrice }}</td>
                <td>
                  <input
                    v-model.number="amount[s.symbol]"
                    type="number"
                    min="1"
                    class="input small-input"
                  />
                </td>
                <td class="actions">
                  <button class="btn btn-primary" @click="doBuy(s.symbol)">
                    Купить
                  </button>
                  <button class="btn btn-secondary" @click="doSell(s.symbol)">
                    Продать
                  </button>
                </td>
              </tr>
              <tr v-if="!stocks.length">
                <td colspan="5" class="muted">нет подключённых акций</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- правая колонка -->
      <section class="glass-card panel">
        <h3 class="panel-title">Мои позиции</h3>
        <div class="table-glass">
          <table class="table">
            <thead>
              <tr>
                <th>Тикер</th>
                <th>Кол-во</th>
                <th>Средняя</th>
                <th>Текущая</th>
                <th>P/L</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in positions" :key="p.symbol">
                <td>{{ p.symbol }}</td>
                <td>{{ p.qty }}</td>
                <td>{{ p.avgPrice }}</td>
                <td>{{ priceOf(p.symbol) }}</td>
                <td :class="pl(p) >= 0 ? 'text-green' : 'text-red'">
                  {{ pl(p).toFixed(2) }}
                </td>
              </tr>
              <tr v-if="!positions.length">
                <td colspan="5" class="muted">Пока нет купленных акций</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ИТОГ ПО МОИМ ПОЗИЦИЯМ -->
        <div class="positions-summary">
          <div class="positions-summary-label">
            Итого по моим позициям:
          </div>
          <div class="positions-summary-values">
            <span>
              Вложено:
              <strong>{{ positionsInvestedTotal.toFixed(2) }}</strong>
            </span>
            <span>
              Текущая стоимость:
              <strong>{{ positionsCurrentTotal.toFixed(2) }}</strong>
            </span>
            <span
              class="positions-summary-pnl"
              :class="positionsPnL >= 0 ? 'text-green' : 'text-red'"
            >
              Результат:
              <strong>{{ positionsPnL.toFixed(2) }}</strong>
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>

  <div v-else style="padding: 16px;">
    <p>Нет данных брокера. Зайдите через страницу входа.</p>
  </div>
</template>

<script setup>
import { reactive, computed } from 'vue'
import { useTradingStore } from '../stores/trading'

const trading = useTradingStore()

const me = computed(() => trading.me)
const stocks = computed(() => trading.stocks)
const positions = computed(() => trading.positions)
const currentDate = computed(() => trading.currentDate)
const balance = computed(() => trading.balance)
const totalPL = computed(() => trading.totalPL)

const amount = reactive({})

function priceOf(symbol) {
  return stocks.value.find((s) => s.symbol === symbol)?.currentPrice ?? 0
}

function pl(pos) {
  const cur = priceOf(pos.symbol)
  return (cur - pos.avgPrice) * pos.qty
}

// --- ИТОГИ ПО ПОЗИЦИЯМ ---
// сколько суммарно потратили на все открытые позиции
const positionsInvestedTotal = computed(() =>
  positions.value.reduce((sum, p) => {
    const qty = Number(p.qty ?? 0)
    const avg = Number(p.avgPrice ?? 0)
    return sum + qty * avg
  }, 0)
)

// сколько стоят все позиции по текущим ценам
const positionsCurrentTotal = computed(() =>
  positions.value.reduce((sum, p) => {
    const qty = Number(p.qty ?? 0)
    const cur = Number(priceOf(p.symbol) ?? 0)
    return sum + qty * cur
  }, 0)
)

// результат: текущая стоимость минус вложено
const positionsPnL = computed(
  () => positionsCurrentTotal.value - positionsInvestedTotal.value
)

async function doBuy(symbol) {
  const qty = amount[symbol] || 1
  await trading.buy(symbol, qty)
}

async function doSell(symbol) {
  const qty = amount[symbol] || 1
  await trading.sell(symbol, qty)
}
</script>

<style scoped>
.trader-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.title {
  margin: 0;
}

.small {
  font-size: 0.75rem;
}

.header-block {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
}

.header-stats {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.stat-pill {
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 0.85rem;
}

.pill-green {
  background: rgba(43, 164, 117, 0.25);
}

.pill-red {
  background: rgba(197, 61, 61, 0.28);
}

.columns {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 16px;
}

.panel {
  padding: 14px 14px 10px;
}

.panel-title {
  margin-top: 0;
  margin-bottom: 8px;
}

.table-glass {
  background: rgba(255, 255, 255, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 16px;
  backdrop-filter: blur(18px);
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.78rem;
}

.table th,
.table td {
  padding: 7px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
  text-align: left;
}

.table thead {
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(10px);
}

.table tbody tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.08);
}

.input {
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  padding: 4px 6px;
  outline: none;
  width: 100%;
}

.small-input {
  width: 70px;
}

.actions {
  display: flex;
  gap: 6px;
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.75rem;
  cursor: pointer;
  backdrop-filter: blur(10px);
}

.btn-primary {
  background: rgba(80, 120, 255, 0.9);
  color: #fff;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.25);
  color: #11141a;
}

.text-green {
  color: #1b875f;
}

.text-red {
  color: #c53d3d;
}

.muted {
  color: rgba(17, 20, 26, 0.6);
}

/* задание на защиту */
.positions-summary {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.18);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.1);
}

.positions-summary-label {
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 4px;
}

.positions-summary-values {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 0.8rem;
}

.positions-summary-pnl {
  font-weight: 600;
}

@media (max-width: 960px) {
  .columns {
    grid-template-columns: 1fr;
  }
  .header-block {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
