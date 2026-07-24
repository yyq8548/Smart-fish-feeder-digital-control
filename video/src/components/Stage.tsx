import type {ReactNode} from "react";
import {AbsoluteFill} from "remotion";
import {theme} from "../theme";

export const Stage: React.FC<{
  children: ReactNode;
  background?: string;
}> = ({children, background = theme.background}) => (
  <AbsoluteFill
    style={{
      background,
      padding: `${theme.safeY}px ${theme.safeX}px`,
      fontFamily: "Arial, Helvetica, sans-serif",
      color: theme.ink,
      overflow: "hidden",
    }}
  >
    {children}
  </AbsoluteFill>
);
