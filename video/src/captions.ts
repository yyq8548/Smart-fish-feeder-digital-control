import {
  createTikTokStyleCaptions,
  type Caption,
} from "@remotion/captions";

export type CaptionPage = {
  text: string;
  startMs: number;
  endMs: number;
};

export const createCaptionPages = (captions: Caption[]): CaptionPage[] => {
  const {pages} = createTikTokStyleCaptions({
    captions,
    combineTokensWithinMilliseconds: 1500,
  });
  return pages.map((page, index) => ({
    text:
      index > 0 && !page.text.startsWith(" ") ? ` ${page.text}` : page.text,
    startMs: page.startMs,
    endMs: Math.min(
      pages[index + 1]?.startMs ?? page.startMs + 2400,
      page.startMs + 2400,
    ),
  }));
};
