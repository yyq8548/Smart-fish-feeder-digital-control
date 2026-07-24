import {interpolate, useCurrentFrame} from "remotion";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 24], [0, 1], {
    extrapolateRight: "clamp",
  });
  return (
    <Stage>
      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          opacity,
        }}
      >
        <div style={{fontSize: 24, letterSpacing: 5, color: theme.deepTeal}}>
          SMART FISH FEEDER
        </div>
        <div
          style={{
            fontSize: 112,
            lineHeight: 0.93,
            fontWeight: 900,
            letterSpacing: -6,
            marginTop: 34,
            maxWidth: 1400,
          }}
        >
          BUILT FOR A REAL
          <br />
          REEF-KEEPING PROBLEM.
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 30,
            marginTop: 76,
            fontSize: 26,
          }}
        >
          <div
            style={{
              background: theme.lime,
              borderRadius: 18,
              padding: "24px 28px",
              fontWeight: 900,
            }}
          >
            feeder.smartfishfeeder.org
          </div>
          <div
            style={{
              border: `2px solid ${theme.ink}`,
              borderRadius: 18,
              padding: "24px 28px",
              fontWeight: 800,
            }}
          >
            github.com/yyq8548/Smart-fish-feeder-digital-control
          </div>
        </div>
        <div style={{marginTop: 42, color: theme.muted, fontSize: 24}}>
          One original in service. Ten more built for other reef hobbyists.
        </div>
      </div>
    </Stage>
  );
};
