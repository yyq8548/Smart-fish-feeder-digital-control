import {Sequence, useVideoConfig} from "remotion";
import {createCaptionPages} from "../captions";
import {theme} from "../theme";
import type {GeneratedMediaManifest} from "../types";

export const CaptionOverlay: React.FC<{
  manifest: GeneratedMediaManifest;
}> = ({manifest}) => {
  const {fps} = useVideoConfig();
  const pages = createCaptionPages(manifest.captions);
  return (
    <>
      {pages.map((page, index) => {
        const from = Math.floor((page.startMs / 1000) * fps);
        const durationInFrames = Math.max(
          1,
          Math.ceil(((page.endMs - page.startMs) / 1000) * fps),
        );
        return (
          <Sequence
            key={`${page.startMs}-${index}`}
            from={from}
            durationInFrames={durationInFrames}
          >
            <div
              style={{
                position: "absolute",
                left: theme.safeX,
                right: theme.safeX,
                bottom: theme.safeY,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  color: "#fff",
                  background: "rgba(5,12,14,0.82)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  borderRadius: 14,
                  padding: "12px 24px 14px",
                  fontFamily: "Arial, Helvetica, sans-serif",
                  fontSize: theme.caption,
                  fontWeight: 700,
                  lineHeight: 1.18,
                  maxWidth: 1280,
                  maxHeight: theme.caption * 2 * 1.18 + 28,
                  overflow: "hidden",
                  textAlign: "center",
                  whiteSpace: "pre-wrap",
                  boxShadow: "0 12px 36px rgba(0,0,0,0.24)",
                }}
              >
                {page.text.trim()}
              </div>
            </div>
          </Sequence>
        );
      })}
    </>
  );
};
