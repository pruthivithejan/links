/* oxlint-disable anti-slop/no-unsafe-dictionary-type, anti-slop/no-unknown-parameters, anti-slop/no-runtime-typeof -- These functions validate untrusted provider responses at the network boundary. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;

export const parseActivity = (value: unknown, today: string) => {
  if (
    !isRecord(value) ||
    !Array.isArray(value.contributions) ||
    !isRecord(value.total)
  ) {
    return;
  }

  const year = today.slice(0, 4);
  const total = value.total[year];

  if (!isCount(total)) {
    return;
  }

  const days = value.contributions.filter(
    (day: unknown): day is { count: number; date: string; level: number } =>
      isRecord(day) &&
      typeof day.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/u.test(day.date) &&
      day.date.startsWith(year) &&
      day.date <= today &&
      isCount(day.count) &&
      isCount(day.level) &&
      day.level <= 4
  );

  if (!days.length) {
    return;
  }

  return {
    days: days.toSorted((a, b) => a.date.localeCompare(b.date)).slice(-119),
    total,
    year,
  };
};

export const parseXCounts = (value: unknown) => {
  if (!isRecord(value) || !isRecord(value.user)) {
    return;
  }

  return {
    followers: isCount(value.user.followers) ? value.user.followers : undefined,
    following: isCount(value.user.following) ? value.user.following : undefined,
  };
};
