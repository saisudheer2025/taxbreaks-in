import { describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimiterForTests } from "./rate-limit";
import {
  generateRandomToken,
  hashToken,
  stripCrlf,
  timingSafeEqualHex,
} from "./tokens";

describe("API Security Helpers", () => {
  it("enforces sliding-window rate limits cleanly", () => {
    resetRateLimiterForTests();
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit("ip:1.2.3.4", 5, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("ip:1.2.3.4", 5, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);
  });

  it("strips CRLF injection characters and validates HMAC tokens timing-safely", () => {
    expect(stripCrlf("user@example.com\r\nBcc: evil@attacker.com")).toBe(
      "user@example.com Bcc: evil@attacker.com"
    );

    const token = generateRandomToken();
    const secret = "test-secret-32-bytes-minimum-key";
    const h1 = hashToken(token, secret);
    const h2 = hashToken(token, secret);
    const wrong = hashToken("tampered-token", secret);

    expect(timingSafeEqualHex(h1, h2)).toBe(true);
    expect(timingSafeEqualHex(h1, wrong)).toBe(false);
  });
});
