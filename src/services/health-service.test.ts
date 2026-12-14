import { describe, expect, it, vi } from "vitest";
import { getHealthStatus } from "@/services/health-service";

describe("getHealthStatus", () => {
  it("informa ok cuando la base de datos responde", async () => {
    const pingDatabase = vi.fn().mockResolvedValue(undefined);

    await expect(getHealthStatus({ pingDatabase })).resolves.toEqual({ status: "ok", database: "up" });
    expect(pingDatabase).toHaveBeenCalledOnce();
  });

  it("informa error y registra la causa cuando la base de datos falla", async () => {
    const connectionError = new Error("connect ECONNREFUSED 127.0.0.1:5432");
    const pingDatabase = vi.fn().mockRejectedValue(connectionError);
    const logError = vi.fn();

    const healthStatus = await getHealthStatus({ pingDatabase, logError });

    expect(healthStatus).toEqual({ status: "error", database: "down" });
    expect(JSON.stringify(healthStatus)).not.toContain("ECONNREFUSED");
    expect(logError).toHaveBeenCalledWith(expect.any(String), connectionError);
  });
});
