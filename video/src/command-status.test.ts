import {describe, expect, it} from "vitest";
import {getCommandStatus} from "./command-status";

describe("Feed Now command animation", () => {
  it("moves through pending, claimed, and completed", () => {
    expect(getCommandStatus(0, 30)).toBe("PENDING");
    expect(getCommandStatus(6 * 30, 30)).toBe("CLAIMED");
    expect(getCommandStatus(14 * 30, 30)).toBe("COMPLETED");
  });
});
