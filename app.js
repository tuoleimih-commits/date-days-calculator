const diffForm = document.querySelector('#diff-form');
const diffResult = document.querySelector('#diff-result');
const shiftForm = document.querySelector('#shift-form');
const shiftResult = document.querySelector('#shift-result');

const today = DateTool.todayIso();
document.querySelectorAll('input[type="date"]').forEach(input => input.max = '2999-12-31');

function showDiff() {
  try {
    const from = document.querySelector('#diff-from').value;
    const to = document.querySelector('#diff-to').value;
    const info = DateTool.summarizeDiff(from, to);
    const relation = info.direction === 'same'
      ? '兩個日期是同一天'
      : `結束日期在起始日期之${info.direction === 'after' ? '後' : '前'}`;
    const weeks = info.weeks ? `${info.weeks} 週 ${info.remainderDays} 天` : `${info.remainderDays} 天`;
    diffResult.innerHTML = `<h3>相差 ${info.absoluteDays} 天</h3><p class="big">${from}（${info.fromWeekday}）</p><p>到 ${to}（${info.toWeekday}）</p><p>${relation}，約等於 ${weeks}。</p>`;
  } catch (error) {
    diffResult.innerHTML = `<p class="alert" role="alert">${error.message}</p>`;
  }
}

function showShift() {
  try {
    const base = document.querySelector('#shift-base').value;
    const days = Number(document.querySelector('#shift-days').value);
    const result = DateTool.addDays(base, days);
    const action = days === 0 ? '不增不減' : days > 0 ? `加上 ${days} 天` : `減去 ${Math.abs(days)} 天`;
    shiftResult.innerHTML = `<h3>結果日期</h3><p class="big">${result}（${DateTool.weekday(result)}）</p><p>由 ${base}（${DateTool.weekday(base)}）${action}。</p>`;
  } catch (error) {
    shiftResult.innerHTML = `<p class="alert" role="alert">${error.message}</p>`;
  }
}

diffForm.addEventListener('submit', event => { event.preventDefault(); showDiff(); });
shiftForm.addEventListener('submit', event => { event.preventDefault(); showShift(); });
document.querySelector('#diff-today').addEventListener('click', () => {
  document.querySelector('#diff-to').value = today;
  showDiff();
});
document.querySelector('#shift-today').addEventListener('click', () => {
  document.querySelector('#shift-base').value = today;
  showShift();
});
document.querySelector('#diff-from').value = today;
document.querySelector('#shift-base').value = today;
