import type {CommandStatus as CommandStatusValue} from "../command-status";
import {theme} from "../theme";

const STATES: CommandStatusValue[] = ["PENDING", "CLAIMED", "COMPLETED"];

export const CommandStatus: React.FC<{
  status: CommandStatusValue;
}> = ({status}) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: 10,
      padding: 10,
      border: "1px solid rgba(255,255,255,0.24)",
      borderRadius: 18,
      background: "rgba(255,255,255,0.06)",
    }}
  >
    {STATES.map((state) => {
      const active = state === status;
      return (
        <div
          key={state}
          style={{
            borderRadius: 12,
            padding: "18px 12px",
            textAlign: "center",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: active ? theme.ink : "rgba(255,255,255,0.45)",
            background: active
              ? state === "COMPLETED"
                ? theme.teal
                : theme.lime
              : "transparent",
          }}
        >
          {state}
        </div>
      );
    })}
  </div>
);
