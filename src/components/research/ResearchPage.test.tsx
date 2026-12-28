// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ResearchPage, { type SourceEntry } from "./ResearchPage";

const entries: SourceEntry[] = Array.from({ length: 51 }, (_, i) => ({
  id: "study-" + i, title: "Study " + i, publisher: "Example",
  datePublished: "2025-05-01", evidenceTier: 1, usedIn: [],
}));

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
const scroll = vi.fn();
const previous = HTMLElement.prototype.scrollIntoView;
const url = location.href;

beforeEach(() => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  HTMLElement.prototype.scrollIntoView = scroll;
});

afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  history.replaceState(null, "", url);
  HTMLElement.prototype.scrollIntoView = previous;
  scroll.mockClear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("moves focus to a deferred source once and follows subsequent permalinks", async () => {
  history.replaceState(null, "", "/research#source-study-50");
  await act(async () => root.render(<ResearchPage chartTitles={{}} entries={entries} />));
  expect(document.activeElement?.id).toBe("source-study-50");
  expect(scroll).toHaveBeenCalledOnce();
  const search = host.querySelector<HTMLInputElement>('input[type="text"]')!;
  search.focus();
  await act(async () => root.render(<ResearchPage chartTitles={{}} entries={[...entries]} />));
  expect(document.activeElement).toBe(search);
  expect(scroll).toHaveBeenCalledOnce();
  await act(async () => {
    history.replaceState(null, "", "/research#source-study-3");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  expect(document.activeElement?.id).toBe("source-study-3");
  expect(scroll).toHaveBeenCalledTimes(2);
});

it("still reveals the requested source after retrying a failed catalog lookup", async () => {
  vi.useFakeTimers();
  const fetchCatalog = vi.fn()
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockResolvedValueOnce({ ok: true, json: async () => ({ sources: entries, nextOffset: null }) });
  vi.stubGlobal("fetch", fetchCatalog);
  history.replaceState(null, "", "/research?q=Study#source-study-50");
  await act(async () => root.render(<ResearchPage chartTitles={{}} entries={entries} />));
  await act(async () => { await vi.runOnlyPendingTimersAsync(); });
  const retry = Array.from(host.querySelectorAll("button")).find(b => b.textContent === "Try again");
  expect(retry).toBeDefined();
  expect(scroll).not.toHaveBeenCalled();
  await act(async () => retry!.click());
  await act(async () => { await vi.runOnlyPendingTimersAsync(); });
  expect(fetchCatalog).toHaveBeenCalledTimes(2);
  expect(document.activeElement?.id).toBe("source-study-50");
  expect(scroll).toHaveBeenCalledOnce();
});
