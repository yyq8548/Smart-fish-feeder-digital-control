import type {Caption} from "@remotion/captions";

export type CaptionPage = {
  text: string;
  startMs: number;
  endMs: number;
};

export const createCaptionPages = (captions: Caption[]): CaptionPage[] => {
  const pages: CaptionPage[] = [];
  for (const caption of captions) {
    const words = caption.text.trim().split(/\s+/).filter(Boolean);
    const durationMs = Math.max(1, caption.endMs - caption.startMs);
    const pageCount = Math.max(
      1,
      Math.ceil(words.length / 10),
      Math.ceil(durationMs / 2400),
    );
    const pageDurationMs = durationMs / pageCount;
    let wordOffset = 0;
    for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
      const pagesRemaining = pageCount - pageIndex;
      const wordsRemaining = words.length - wordOffset;
      const wordCount = Math.ceil(wordsRemaining / pagesRemaining);
      const pageWords = words.slice(wordOffset, wordOffset + wordCount);
      wordOffset += wordCount;
      const leadingSpace = pages.length > 0 ? " " : "";
      pages.push({
        text: `${leadingSpace}${pageWords.join(" ")}`,
        startMs: caption.startMs + pageIndex * pageDurationMs,
        endMs:
          pageIndex === pageCount - 1
            ? caption.endMs
            : caption.startMs + (pageIndex + 1) * pageDurationMs,
      });
    }
  }
  return pages;
};
