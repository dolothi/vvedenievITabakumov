/* Страница транзакций: кнопки «+5» пополняют баланс и обновляют историю. */
const toastEl = document.getElementById('toast');
const topupButtons = document.querySelectorAll('.js-topup');
let toastTimer;

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

async function topUp() {
  topupButtons.forEach((btn) => { btn.disabled = true; });
  try {
    const res = await fetch('/api/balance/topup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.status === 401) {
      window.location = '/login';
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Не удалось пополнить баланс');
    }
    toast('Баланс пополнен на ' + data.amount + ' кредитов');
    setTimeout(() => window.location.reload(), 450);
  } catch (err) {
    toast(err.message);
    topupButtons.forEach((btn) => { btn.disabled = false; });
  }
}

topupButtons.forEach((btn) => btn.addEventListener('click', topUp));

const clearBtn = document.getElementById('clearHistoryBtn');

async function clearHistory() {
  if (!clearBtn) return;
  const ok = confirm('Очистить историю транзакций? Баланс не изменится, статистика по истории обнулится.');
  if (!ok) return;
  clearBtn.disabled = true;
  try {
    const res = await fetch('/api/transactions', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.status === 401) {
      window.location = '/login';
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Не удалось очистить историю');
    }
    toast('История транзакций очищена');
    setTimeout(() => window.location.reload(), 450);
  } catch (err) {
    toast(err.message);
    clearBtn.disabled = false;
  }
}

if (clearBtn) clearBtn.addEventListener('click', clearHistory);
