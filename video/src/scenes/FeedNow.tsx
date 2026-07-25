import {Video} from "@remotion/media";
import {
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {getCommandStatus} from "../command-status";
import {CommandStatus} from "../components/CommandStatus";
import {ScreenshotCard} from "../components/ScreenshotCard";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

export const FeedNow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const status = getCommandStatus(frame, fps);
  const showPhysicalInsert = frame >= 8 * fps && frame < 14 * fps;
  const pulse = interpolate(
    Math.sin((frame / fps) * Math.PI * 2),
    [-1, 1],
    [0.96, 1.04],
  );
  return (
    <Stage background={theme.deepTeal}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.32fr 0.68fr",
          gap: 48,
          height: "100%",
          alignItems: "center",
        }}
      >
        <div style={{position: "relative"}}>
          <ScreenshotCard
            src="generated/media/dashboard-controls.png"
            objectPosition="left top"
            label="Authenticated device controls"
            height={704}
          />
          <div
            style={{
              position: "absolute",
              left: 252,
              top: 350,
              width: 160,
              height: 70,
              border: `5px solid ${theme.lime}`,
              borderRadius: 16,
              boxShadow: `0 0 0 14px rgba(184,255,77,0.18), 0 0 70px ${theme.lime}`,
              transform: `scale(${pulse})`,
            }}
          />
        </div>
        <div style={{display: "flex", flexDirection: "column", gap: 30}}>
          <div style={{fontSize: 22, color: theme.teal, letterSpacing: 4}}>
            CLOUD TO HARDWARE
          </div>
          <div
            style={{
              fontSize: 94,
              lineHeight: 0.92,
              letterSpacing: -4,
              fontWeight: 900,
              color: "#fff",
            }}
          >
            FEED
            <br />
            NOW
          </div>
          <CommandStatus status={status} />
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            Signed command · device result · durable history
          </div>
        </div>
      </div>
      {showPhysicalInsert ? (
        <div
          style={{
            position: "absolute",
            right: 112,
            bottom: 208,
            width: 520,
            border: `4px solid ${theme.teal}`,
            borderRadius: 24,
            overflow: "hidden",
            boxShadow: "0 28px 70px rgba(0,0,0,0.45)",
          }}
        >
          <Video
            src={staticFile("generated/media/physical-demo.mp4")}
            muted
            trimBefore={3 * fps}
            trimAfter={6 * fps}
            style={{
              width: "100%",
              aspectRatio: "16 / 9",
              objectFit: "cover",
              display: "block",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 18,
              top: 16,
              background: "rgba(8,35,48,0.86)",
              color: theme.teal,
              borderRadius: 99,
              padding: "8px 14px",
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: 2,
            }}
          >
            PHYSICAL FEEDER
          </div>
        </div>
      ) : null}
    </Stage>
  );
};
