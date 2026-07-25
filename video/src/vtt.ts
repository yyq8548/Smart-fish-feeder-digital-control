import type {Caption} from "@remotion/captions";

const timestampToMs = (value: string): number => {
  const [hours, minutes, seconds] = value.split(":");
  return (
    Number(hours) * 3_600_000 +
    Number(minutes) * 60_000 +
    Number(seconds.replace(",", ".")) * 1000
  );
};

export const parseVttCaptions = (vtt: string): Caption[] =>
  vtt
    .replace(/\r/g, "")
    .split(/\n\n+/)
    .flatMap((block) => {
      const lines = block.split("\n").filter(Boolean);
      const timingIndex = lines.findIndex((line) => line.includes(" --> "));
      if (timingIndex < 0) return [];
      const [start, end] = lines[timingIndex].split(" --> ");
      return [
        {
          text: lines.slice(timingIndex + 1).join(" ").trim(),
          startMs: timestampToMs(start),
          endMs: timestampToMs(end),
          timestampMs: null,
          confidence: null,
        },
      ];
    })
    .filter((caption) => caption.text.length > 0);
