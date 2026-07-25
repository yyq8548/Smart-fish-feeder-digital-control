import {useCurrentFrame, useVideoConfig} from "remotion";
import {ScreenshotCard} from "../components/ScreenshotCard";
import {Stage} from "../components/Stage";
import {theme} from "../theme";

export const RoutineCare: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const showSchedule = frame < 3.7 * fps;
  return (
    <Stage>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "0.42fr 1.58fr",
          gap: 54,
          alignItems: "center",
          height: "100%",
        }}
      >
        <div>
          <div style={{color: theme.deepTeal, fontSize: 22, letterSpacing: 4}}>
            ROUTINE CARE
          </div>
          <div
            style={{
              fontSize: 82,
              lineHeight: 0.96,
              fontWeight: 900,
              letterSpacing: -4,
              marginTop: 30,
            }}
          >
            {showSchedule ? "SET IT ONCE." : "KNOW THE RESULT."}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.38,
              color: theme.muted,
              marginTop: 34,
            }}
          >
            {showSchedule
              ? "Recurring schedules use the aquarium owner's local timezone."
              : "Accepted does not mean completed. The dashboard waits for the device."}
          </div>
        </div>
        <ScreenshotCard
          src={
            showSchedule
              ? "generated/media/dashboard-schedule.png"
              : "generated/media/dashboard-controls.png"
          }
          objectPosition={showSchedule ? "left top" : "left bottom"}
          label={showSchedule ? "Feeding schedule" : "Command result and alerts"}
          height={720}
        />
      </div>
    </Stage>
  );
};
