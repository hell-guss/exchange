<template>
  <div class="admin-page">
    <div class="glass-card admin-head">
      <div>
        <h2 class="title">Администратор</h2>
        <p class="muted small">
          все брокеры, их баланс и позиции; цены берём из текущих котировок
        </p>
      </div>
      <button class="btn btn-secondary" @click="refresh">Обновить</button>
    </div>

    <div v-if="participants.length" class="glass-card admin-body">
      <div class="table-glass">
        <table class="table">
          <thead>
            <tr>
              <th>Брокер</th>
              <th>Денег (cash)</th>
              <th>Позиции</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in participants" :key="b.brokerId">
              <td class="broker-cell">
                <strong>{{ b.name }}</strong><br />
                <span class="muted small">id: {{ b.brokerId }}</span>
              </td>
              <td style="vertical-align: top;">
                {{ b.cash }}
              </td>
              <td>
                <div class="inner-table-wrap">
                  <table class="table inner-table">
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
                      <tr v-for="p in b.positions" :key="p.symbol">
                        <td>{{ p.symbol }}</td>
                        <td>{{ p.qty }}</td>
                        <td>{{ p.avgPrice }}</td>
                        <td>{{ priceOf(p.symbol) }}</td>
                        <td :class="pl(p) >= 0 ? 'text-green' : 'text-red'">
                          {{ pl(p).toFixed(2) }}
                        </td>
                      </tr>
                      <tr v-if="!b.positions || !b.positions.length">
                        <td colspan="5" class="muted">без позиций</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="glass-card admin-body" style="text-align: center;">
      Данных пока нет (или сервер не отдал участников).
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useTradingStore } from '../stores/trading'

const trading = useTradingStore()

const participants = computed(() => trading.participants)
const stocks = computed(() => trading.stocks)

function priceOf(symbol) {
  return stocks.value.find((s) => s.symbol === symbol)?.currentPrice ?? 0
}

function pl(pos) {
  const cur = priceOf(pos.symbol)
  return (cur - pos.avgPrice) * pos.qty
}

async function refresh() {
  await trading.loadParticipants()
}

onMounted(async () => {
  trading.connectSocket()
  await trading.loadParticipants()
})
</script>

<style scoped>
.admin-page {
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

.admin-head {
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.admin-body {
  padding: 14px 14px 10px;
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
  vertical-align: top;
}

.table thead {
  background: rgba(255, 255, 255, 0.25);
}

.table tbody tr:nth-child(even) {
  background: rgba(255, 255, 255, 0.08);
}

.broker-cell {
  min-width: 130px;
}

.inner-table-wrap {
  border-radius: 12px;
  overflow: hidden;
}

.inner-table {
  margin: 0;
  background: rgba(255, 255, 255, 0.02);
}

.btn {
  border: none;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.75rem;
  cursor: pointer;
  backdrop-filter: blur(10px);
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

@media (max-width: 900px) {
  .admin-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .table {
    font-size: 0.7rem;
  }
}
</style>
