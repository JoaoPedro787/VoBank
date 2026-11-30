import { generateWeakEtag, isEtagMatch, sha256Hex } from "../utils/etag";

describe("ETag & SHA-256 Utilities (TDD)", () => {
  describe("sha256Hex", () => {
    it("should match official NIST SHA-256 test vectors", () => {
      expect(sha256Hex("")).toBe(
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      );
      expect(sha256Hex("abc")).toBe(
        "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
      );
      expect(sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).toBe(
        "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
      );
    });

    it("should encode multi-byte UTF-8 characters deterministically", () => {
      const a = sha256Hex("Cartão VóBank 💳");
      const b = sha256Hex("Cartão VóBank 💳");
      const c = sha256Hex("Cartao VoBank");

      expect(a).toHaveLength(64);
      expect(a).toBe(b);
      expect(a).not.toBe(c);
    });
  });

  describe("generateWeakEtag", () => {
    it("should generate deterministic Weak ETag using UTF-8 byte length and sha256 prefix", () => {
      const payload = JSON.stringify({ title: "Ação", value: 123.45 });
      const etag1 = generateWeakEtag(payload);
      const etag2 = generateWeakEtag(payload);

      const expectedByteLen = new TextEncoder().encode(payload).length;
      expect(etag1).toBe(etag2);
      expect(etag1).toMatch(new RegExp(`^W/"${expectedByteLen}-[0-9a-f]{32}"$`));
    });

    it("should produce different ETags when payload changes", () => {
      const etagA = generateWeakEtag(JSON.stringify({ total: 100 }));
      const etagB = generateWeakEtag(JSON.stringify({ total: 101 }));

      expect(etagA).not.toBe(etagB);
    });
  });

  describe("isEtagMatch (RFC 9110 §13.1.2 weak comparison)", () => {
    const current = 'W/"42-0123456789abcdef0123456789abcdef"';

    it("should match exact weak ETag", () => {
      expect(isEtagMatch(current, current)).toBe(true);
    });

    it("should match weak vs strong opaque tag representation", () => {
      expect(isEtagMatch('"42-0123456789abcdef0123456789abcdef"', current)).toBe(true);
    });

    it("should match when present inside a comma-separated If-None-Match list", () => {
      const header = `W/"10-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", ${current}, W/"20-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"`;
      expect(isEtagMatch(header, current)).toBe(true);
    });

    it("should match wildcard *", () => {
      expect(isEtagMatch("*", current)).toBe(true);
    });

    it("should return false for mismatch, null, or empty header", () => {
      expect(isEtagMatch('W/"42-ffffffffffffffffffffffffffffffff"', current)).toBe(false);
      expect(isEtagMatch(null, current)).toBe(false);
      expect(isEtagMatch("", current)).toBe(false);
      expect(isEtagMatch("   ", current)).toBe(false);
    });
  });
});
