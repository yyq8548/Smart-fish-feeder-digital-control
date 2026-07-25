export type CommandStatus = "PENDING" | "CLAIMED" | "COMPLETED";

export const getCommandStatus = (
  frame: number,
  fps: number,
): CommandStatus => {
  if (frame < 6 * fps) return "PENDING";
  if (frame < 14 * fps) return "CLAIMED";
  return "COMPLETED";
};
