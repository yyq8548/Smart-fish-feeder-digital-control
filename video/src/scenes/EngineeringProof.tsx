import {interpolate, useCurrentFrame} from "remotion";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

const NODES = [
  {label: "DASHBOARD", note: "Authenticated action"},
  {label: "FASTAPI", note: "Short-lived command"},
  {label: "MQTT / TLS", note: "Signed delivery"},
  {label: "ESP32", note: "Replay-safe actuation"},
  {label: "SIGNED RESULT", note: "Completed"},
];

export const EngineeringProof: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage background={theme.ink}>
      <div style={{color: theme.lime, fontSize: 22, letterSpacing: 4}}>
        ENGINEERING PROOF
      </div>
      <div
        style={{
          marginTop: 34,
          fontSize: 78,
          lineHeight: 0.98,
          color: "#fff",
          fontWeight: 900,
          letterSpacing: -4,
        }}
      >
        A COMMAND IS ONLY DONE
        <br />
        WHEN HARDWARE SAYS SO.
      </div>
      <div
        style={{
          marginTop: 82,
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 20,
        }}
      >
        {NODES.map((node, index) => {
          const opacity = interpolate(
            frame,
            [index * 22, index * 22 + 18],
            [0.2, 1],
            {extrapolateRight: "clamp"},
          );
          return (
            <div key={node.label} style={{position: "relative", opacity}}>
              <div
                style={{
                  height: 180,
                  borderRadius: 20,
                  border: `1px solid ${
                    index === 4 ? theme.teal : "rgba(255,255,255,0.2)"
                  }`,
                  background:
                    index === 4
                      ? "rgba(104,224,198,0.12)"
                      : "rgba(255,255,255,0.05)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    color: index === 4 ? theme.teal : "#fff",
                    fontSize: 25,
                    fontWeight: 900,
                    lineHeight: 1.05,
                  }}
                >
                  {node.label}
                </div>
                <div
                  style={{
                    marginTop: 22,
                    color: "rgba(255,255,255,0.55)",
                    fontSize: 20,
                    lineHeight: 1.3,
                  }}
                >
                  {node.note}
                </div>
              </div>
              {index < NODES.length - 1 ? (
                <div
                  style={{
                    position: "absolute",
                    right: -23,
                    top: 80,
                    color: theme.lime,
                    fontSize: 34,
                    zIndex: 2,
                  }}
                >
                  →
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 60,
          display: "flex",
          gap: 16,
          color: "rgba(255,255,255,0.72)",
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        {["HMAC", "IDEMPOTENCY", "EXPIRATION", "NVS REPLAY PROTECTION"].map(
          (item) => (
            <span
              key={item}
              style={{
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: 99,
                padding: "12px 20px",
              }}
            >
              {item}
            </span>
          ),
        )}
      </div>
    </Stage>
  );
};
