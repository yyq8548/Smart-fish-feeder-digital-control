import {describe, expect, it} from "vitest";
import {parseVttCaptions} from "./vtt";

describe("parseVttCaptions", () => {
  it("parses Edge TTS cues into Remotion Caption objects", () => {
    const captions = parseVttCaptions(`WEBVTT

00:00:00.100 --> 00:00:00.900
Liquid reef food

00:00:01.000 --> 00:00:02.200
is tricky to automate.
`);
    expect(captions).toEqual([
      {
        text: "Liquid reef food",
        startMs: 100,
        endMs: 900,
        timestampMs: null,
        confidence: null,
      },
      {
        text: "is tricky to automate.",
        startMs: 1000,
        endMs: 2200,
        timestampMs: null,
        confidence: null,
      },
    ]);
  });
});
