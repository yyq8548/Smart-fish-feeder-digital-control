import {interpolate, useCurrentFrame} from "remotion";
import {ScreenshotCard} from "../components/ScreenshotCard";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

const Metric: React.FC<{
  label: string;
  value: string;
  accent: string;
}> = ({label, value, accent}) => (
  <div
    style={{
      background: "#fff",
      borderLeft: `8px solid ${accent}`,
      borderRadius: 16,
      padding: "24px 28px",
      boxShadow: "0 14px 42px rgba(8,35,48,0.12)",
    }}
  >
    <div style={{fontSize: 18, letterSpacing: 2, color: theme.muted}}>
      {label}
    </div>
    <div style={{fontSize: 54, fontWeight: 900, marginTop: 8}}>{value}</div>
  </div>
);

export const LiveConditions: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 40], [0.94, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <Stage>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.38fr 0.62fr",
          gap: 48,
          height: "100%",
          alignItems: "center",
        }}
      >
        <div style={{transform: `scale(${scale})`, transformOrigin: "left"}}>
          <ScreenshotCard
            src="generated/media/dashboard-telemetry.png"
            objectPosition="left top"
            label="Live control board"
            height={710}
          />
        </div>
        <div style={{display: "flex", flexDirection: "column", gap: 22}}>
          <div
            style={{
              color: theme.deepTeal,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 3,
              marginBottom: 12,
            }}
          >
            LIVE CONDITIONS
          </div>
          <Metric label="RESERVOIR" value="4.6°C" accent={theme.lime} />
          <Metric label="PUMP STATE" value="IDLE" accent={theme.teal} />
          <Metric label="HEARTBEAT" value="ONLINE" accent={theme.deepTeal} />
        </div>
      </div>
    </Stage>
  );
};
