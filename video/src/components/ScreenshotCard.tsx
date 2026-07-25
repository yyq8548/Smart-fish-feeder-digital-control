import {Img, staticFile} from "remotion";

export const ScreenshotCard: React.FC<{
  src: string;
  objectPosition: string;
  label: string;
  height?: number;
}> = ({src, objectPosition, label, height = 720}) => (
  <div
    style={{
      borderRadius: 28,
      overflow: "hidden",
      background: "#fff",
      border: "1px solid rgba(12,13,11,0.16)",
      boxShadow: "0 26px 80px rgba(8,35,48,0.18)",
    }}
  >
    <div
      style={{
        height: 46,
        padding: "14px 22px",
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: 1,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <span style={{color: "#ff5f57"}}>●</span>
      <span style={{color: "#ffbd2e"}}>●</span>
      <span style={{color: "#28c840"}}>●</span>
      <span style={{marginLeft: 10}}>{label}</span>
    </div>
    <Img
      src={staticFile(src)}
      style={{
        width: "100%",
        height,
        objectFit: "cover",
        objectPosition,
        display: "block",
      }}
    />
  </div>
);
