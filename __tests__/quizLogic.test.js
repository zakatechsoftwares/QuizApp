const { remainingSeconds, formatRemaining, hasActiveSubscription, shuffleQuestions, percentage } = require("../utils/quizLogic");

test("countdown clamps at zero and reflects elapsed wall time", () => {
  expect(remainingSeconds(10000, 1001)).toBe(9);
  expect(remainingSeconds(10000, 11000)).toBe(0);
  expect(remainingSeconds(NaN)).toBe(0);
  expect(formatRemaining(90061, true)).toBe("1d : 1h : 1m : 1s");
});
test("trial expires exactly after seven days and rejects future signup dates", () => {
  const now = 10 * 86400000;
  expect(hasActiveSubscription({ dateJoined: now - 6 * 86400000 }, now)).toBe(true);
  expect(hasActiveSubscription({ dateJoined: now - 7 * 86400000 }, now)).toBe(false);
  expect(hasActiveSubscription({ dateJoined: now + 1 }, now)).toBe(false);
  expect(hasActiveSubscription({ exempted: "false" }, now)).toBe(false);
});
test("valid payment can be anywhere in the payment history", () => {
  expect(hasActiveSubscription({ payments: [{ nextDueDate: 200 }, { nextDueDate: 50 }] }, 100)).toBe(true);
  expect(hasActiveSubscription({ payments: [] }, 100)).toBe(false);
});
test("shuffle performs all swaps without mutating the source", () => {
  const input = [1,2,3,4];
  expect(shuffleQuestions(input, () => 0)).toEqual([2,3,4,1]);
  expect(input).toEqual([1,2,3,4]);
});
test("percentage is numeric and zero-safe", () => {
  expect(percentage(3,4)).toBe(75);
  expect(percentage(0,0)).toBe(0);
  expect(percentage(-1,4)).toBe(-25);
});
