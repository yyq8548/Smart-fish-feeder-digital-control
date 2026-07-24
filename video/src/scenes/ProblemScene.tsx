import {Video} from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

export const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const slide = interpolate(frame, [0, 28], [60, 0], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <Video
        src={staticFile("generated/media/aquarium.mp4")}
        muted
        loop
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "saturate(0.78) brightness(0.48)",
        }}
      />
      <Stage background="rgba(4,17,20,0.36)">
        <div style={{color: theme.teal, fontSize: 21, letterSpacing: 4}}>
          THE PROBLEM
        </div>
        <div
          style={{
            marginTop: 120,
            color: "#fff",
            fontSize: theme.headline,
            lineHeight: 0.92,
            fontWeight: 900,
            letterSpacing: -5,
            transform: `translateY(${slide}px)`,
          }}
        >
          KEEP IT COLD.
          <br />
          DELIVER ON TIME.
          <br />
          CLEAR THE LINE.
        </div>
        <div
          style={{
            marginTop: 54,
            color: "rgba(255,255,255,0.72)",
            fontSize: 30,
            maxWidth: 930,
            lineHeight: 1.35,
          }}
        >
          Liquid reef food demands reliable unattended care.
        </div>
      </Stage>
    </AbsoluteFill>
  );
};
