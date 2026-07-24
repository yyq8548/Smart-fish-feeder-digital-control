import {Video} from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {theme} from "../theme";

export const PhysicalHook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reveal = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{background: "#050806"}}>
      <Video
        src={staticFile("generated/media/physical-demo.mp4")}
        muted
        trimBefore={0}
        trimAfter={6 * fps}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "saturate(0.88) contrast(1.08) brightness(0.72)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(3,8,8,0.78), rgba(3,8,8,0.08) 66%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: theme.safeX,
          top: theme.safeY,
          color: theme.lime,
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 4,
          opacity: reveal,
        }}
      >
        REAL DEVICE · ATLANTA
      </div>
      <div
        style={{
          position: "absolute",
          left: theme.safeX,
          top: 310,
          width: 930,
          color: "#fff",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: 104,
          fontWeight: 900,
          lineHeight: 0.92,
          letterSpacing: -5,
          opacity: reveal,
          transform: `translateY(${interpolate(reveal, [0, 1], [34, 0])}px)`,
        }}
      >
        FEEDING,
        <br />
        BUILT FOR REAL LIFE.
      </div>
    </AbsoluteFill>
  );
};
