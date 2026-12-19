import {
  parseActivity,
  parseXCounts,
} from "@/features/link-previews/live-data.ts";

const interval = 5 * 60_000;
let lastRefresh = 0;

const formatCount = new Intl.NumberFormat("en", {
  maximumFractionDigits: 1,
  notation: "compact",
});

const fetchResponse = async (url: string): Promise<Response> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });

  if (!response.ok) {
    throw new Error(`Preview request failed: ${response.status}`);
  }

  return response;
};

const updateGithub = async (card: HTMLElement, username: string) => {
  const today = new Date().toISOString().slice(0, 10);
  const year = today.slice(0, 4);

  const response = await fetchResponse(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${year}`
  );

  const activity = parseActivity(await response.json(), today);
  const grid = card.querySelector<HTMLElement>("[data-gh-grid]");
  const total = card.querySelector<HTMLElement>("[data-gh-total]");

  if (!activity || !grid || !total) {
    return;
  }

  const cells = activity.days.map((day) => {
    const cell = document.createElement("div");
    cell.className = "gh-cell size-3 rounded-xs";
    cell.dataset.ghCell = "";
    cell.dataset.level = String(day.level);
    cell.title = `${day.count} contributions on ${day.date}`;

    return cell;
  });

  grid.replaceChildren(...cells);
  grid.hidden = false;
  total.textContent = `${activity.total.toLocaleString()} contributions in ${activity.year}`;
  total.hidden = false;
};

const updateX = async (card: HTMLElement, username: string) => {
  const response = await fetchResponse(
    `https://api.fxtwitter.com/${encodeURIComponent(username)}`
  );

  const counts = parseXCounts(await response.json());

  for (const metric of ["followers", "following"] as const) {
    const count = counts?.[metric];
    const value = card.querySelector<HTMLElement>(`[data-x-${metric}]`);
    const wrapper = card.querySelector<HTMLElement>(`[data-x-${metric}-wrap]`);

    if (count !== undefined && value && wrapper) {
      value.textContent = formatCount.format(count);
      wrapper.hidden = false;
    }
  }
};

const updateSafely = async (card: HTMLElement, username: string) => {
  try {
    const update = card.dataset.kind === "github" ? updateGithub : updateX;
    await update(card, username);
  } catch {
    // Keep the build-time preview when a provider is unavailable.
  }
};

const refresh = () => {
  if (document.hidden || Date.now() - lastRefresh < interval) {
    return;
  }

  lastRefresh = Date.now();

  for (const card of document.querySelectorAll<HTMLElement>(
    '[data-card][data-kind="github"], [data-card][data-kind="x"]'
  )) {
    const { username } = card.dataset;

    if (username === undefined || username === "") {
      continue;
    }

    void updateSafely(card, username);
  }
};

refresh();

window.setInterval(refresh, interval);

document.addEventListener("visibilitychange", refresh);
