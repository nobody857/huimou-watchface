// Pure functions are shared by the watchface and the boundary tests.
export function themeForHour(hour) {
  if (hour >= 8 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'noon';
  if (hour >= 17 && hour < 22) return 'sunset';
  return 'night';
}
export function pad2(value) { return value < 10 ? '0' + value : '' + value; }
export function clockState(date) {
  const text = pad2(date.getHours()) + pad2(date.getMinutes());
  return {
    digits: text.split(''),
    date: (date.getMonth() + 1) + '月' + date.getDate() + '日  周' + '日一二三四五六'.charAt(date.getDay()),
    theme: themeForHour(date.getHours())
  };
}
export function batteryPercent(level) {
  if (typeof level !== 'number' || !isFinite(level) || level < 0 || level > 1) return null;
  return Math.round(level * 100);
}
// Display the last measured sample, with an age label when older than 30 minutes.
// Do not turn an absent/invalid measurement into a number.
export function heartRateValue(sample, now) {
  if (!sample || typeof sample.value !== 'number' || !isFinite(sample.value) || sample.value <= 0 || sample.value > 300) return '--';
  if (typeof sample.timeStamp !== 'number' || !isFinite(sample.timeStamp) || sample.timeStamp <= 0 || sample.timeStamp > now + 60000 || now - sample.timeStamp > 24 * 60 * 60000) return '--';
  return '' + Math.round(sample.value);
}
export function heartRateAge(sample, now) {
  if (heartRateValue(sample, now) === '--') return '';
  const minutes = Math.max(0, Math.floor((now - sample.timeStamp) / 60000));
  if (minutes < 30) return '';
  return '心率 · ' + (minutes < 60 ? minutes + '分钟前' : Math.floor(minutes / 60) + '小时前');
}
export function heartAgeKey(sample, now) {
  if (!heartRateAge(sample, now)) return 'none';
  const minutes = Math.max(0, Math.floor((now - sample.timeStamp) / 60000));
  return minutes < 60 ? 'm-' + minutes : 'h-' + Math.floor(minutes / 60);
}
export function apiFailure(data, code) {
  if (code === 400 || code === '400') return '未获授权 (400)';
  if (code === 402 || code === '402') return '权限声明错误 (402)';
  if (typeof code === 'number' || typeof code === 'string') return '读取失败 (' + code + ')';
  return '调用异常';
}

