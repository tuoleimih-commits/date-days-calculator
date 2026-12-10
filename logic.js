(function (root) {
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
  const MS_PER_DAY = 86400000;

  function toUtcMillis(isoDate) {
    if (typeof isoDate !== 'string') {
      throw new TypeError('日期必須是 YYYY-MM-DD 格式的字串。');
    }
    const match = ISO_PATTERN.exec(isoDate.trim());
    if (!match) {
      throw new TypeError('日期格式需為 YYYY-MM-DD，例如 2026-12-11。');
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const millis = Date.UTC(year, month - 1, day);
    const check = new Date(millis);
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
      throw new TypeError('日期 ' + isoDate + ' 不存在，請確認月份與日期。');
    }
    return millis;
  }

  function toIsoDate(millis) {
    const date = new Date(millis);
    const pad = value => String(value).padStart(2, '0');
    return date.getUTCFullYear() + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
  }

  function todayIso(now) {
    let date;
    if (now === undefined || now === null) {
      date = new Date();
    } else if (typeof now.getTime === 'function') {
      // 用 getTime() 取值，跨執行環境（例如測試用的 vm）也能正確判讀。
      date = new Date(now.getTime());
    } else {
      throw new TypeError('無法取得今天的日期。');
    }
    if (Number.isNaN(date.getTime())) throw new TypeError('無法取得今天的日期。');
    const pad = value => String(value).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function diffDays(fromDate, toDate) {
    return Math.round((toUtcMillis(toDate) - toUtcMillis(fromDate)) / MS_PER_DAY);
  }

  function addDays(isoDate, days) {
    if (!Number.isSafeInteger(days)) {
      throw new TypeError('要加減的天數請輸入整數。');
    }
    return toIsoDate(toUtcMillis(isoDate) + days * MS_PER_DAY);
  }

  function weekday(isoDate) {
    return WEEKDAYS[new Date(toUtcMillis(isoDate)).getUTCDay()];
  }

  function summarizeDiff(fromDate, toDate) {
    const days = diffDays(fromDate, toDate);
    const absoluteDays = Math.abs(days);
    return {
      days,
      absoluteDays,
      weeks: Math.floor(absoluteDays / 7),
      remainderDays: absoluteDays % 7,
      fromWeekday: weekday(fromDate),
      toWeekday: weekday(toDate),
      direction: days === 0 ? 'same' : days > 0 ? 'after' : 'before'
    };
  }

  root.DateTool = Object.freeze({ todayIso, diffDays, addDays, weekday, summarizeDiff });
})(globalThis);
