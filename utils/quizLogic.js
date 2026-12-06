// Pure helpers shared by screens and unit tests.
const DAY_MS = 86400000;
function remainingSeconds(deadline, now = Date.now()) {
  return Number.isFinite(deadline) ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
}
function formatRemaining(seconds, includeDays = false) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(value / 86400);
  const hours = Math.floor(value / 3600) % (includeDays ? 24 : Infinity);
  const minutes = Math.floor(value / 60) % 60;
  return `${includeDays ? days + "d : " : ""}${hours}h : ${minutes}m : ${value % 60}s`;
}
function hasActiveSubscription(user, now = Date.now()) {
  const joined = Number(user?.dateJoined);
  return user?.exempted === true ||
    (Array.isArray(user?.payments) && user.payments.some(p => Number(p?.nextDueDate) > now)) ||
    (Number.isFinite(joined) && joined > 0 && joined <= now && now - joined < 7 * DAY_MS);
}
function shuffleQuestions(items, random = Math.random) {
  const result = Array.isArray(items) ? [...items] : [];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function percentage(score, total) {
  return Number.isFinite(score) && total > 0 ? score / total * 100 : 0;
}
module.exports = { remainingSeconds, formatRemaining, hasActiveSubscription, shuffleQuestions, percentage };
