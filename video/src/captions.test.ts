import type {Caption} from "@remotion/captions";
import {describe, expect, it} from "vitest";
import {createCaptionPages} from "./captions";

describe("caption pages", () => {
  it("keeps phrases ordered and limits each page window", () => {
    const captions: Caption[] = [
      {
        text: "Liquid reef",
        startMs: 0,
        endMs: 600,
        timestampMs: null,
        confidence: null,
      },
      {
        text: " food",
        startMs: 700,
        endMs: 1300,
        timestampMs: null,
        confidence: null,
      },
      {
        text: " stays cold",
        startMs: 1500,
        endMs: 2200,
        timestampMs: null,
        confidence: null,
      },
      {
        text: " when away",
        startMs: 3200,
        endMs: 3900,
        timestampMs: null,
        confidence: null,
      },
    ];
    const pages = createCaptionPages(captions);
    expect(pages.map((page) => page.text).join("")).toContain(
      "Liquid reef food stays cold when away",
    );
    expect(pages.every((page) => page.endMs - page.startMs <= 2400)).toBe(
      true,
    );
    expect(pages.length).toBeGreaterThan(1);
  });

  it("splits sentence-level Edge TTS cues into readable pages", () => {
    const pages = createCaptionPages([
      {
        text: "Liquid reef food is tricky to automate.",
        startMs: 100,
        endMs: 3137,
        timestampMs: null,
        confidence: null,
      },
      {
        text: "It needs to stay cold, but it still has to reach the tank when nobody is home.",
        startMs: 6100,
        endMs: 10950,
        timestampMs: null,
        confidence: null,
      },
      {
        text: "The pump line also has to be cleared afterward.",
        startMs: 10900,
        endMs: 14250,
        timestampMs: null,
        confidence: null,
      },
    ]);

    expect(pages.length).toBeGreaterThan(3);
    expect(pages.every((page) => page.text.trim().split(/\s+/).length <= 10))
      .toBe(true);
  });
});
