import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
vi.mock("@anthropic-ai/sdk", () => ({ default: class { beta = { messages: { create } }; } }));
vi.mock("@/lib/server/store", () => ({ hgetall: async () => ({}), hincr: async () => 1, expire: async () => true }));

const call = async (body: unknown) => {
  const { POST } = await import("@/app/api/seth-kavi/route");
  const r = await POST(new Request("http://x/api/seth-kavi", { method: "POST", body: JSON.stringify(body) }));
  return { status: r.status, data: await r.json() };
};
const reply = (obj: unknown) => ({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(obj) }] });
const VERSE = { lines: ["ශ්‍රී ලක සිරි දෙන තෙරුවන් සරණේ", "නිමල් පුතුට සැප සෙත සලසන්නේ", "දිගු දිවි ලැබ ගුණ නැණ වඩමින්නේ", "සෙත් වේවා හැම දින දිනමින්නේ"], meaning: "May the Triple Gem bless Nimal." };

describe("seth kavi API", () => {
  beforeEach(() => { process.env.ANTHROPIC_API_KEY = "test"; create.mockReset(); });
  afterEach(() => { delete process.env.ANTHROPIC_API_KEY; });

  it("is disabled without the AI key", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    expect((await call({ name: "Nimal", purpose: "birth" })).status).toBe(503);
  });

  it("requires a name and a purpose or prompt", async () => {
    expect((await call({ purpose: "birth" })).status).toBe(400);
    expect((await call({ name: "Nimal", purpose: "" })).status).toBe(400);
  });

  it("sends name, nekatha and wishes, and returns clean 4-line verses", async () => {
    create.mockResolvedValue(reply({ refused: false, title: "සෙත් කවි", verses: [VERSE, { lines: ["only two", "lines"] }], note: "ok" }));
    const { status, data } = await call({ name: "Nimal", purpose: "birth", nekatha: "රෙහෙණ", prompt: "wish him wisdom", verses: 2 });
    expect(status).toBe(200);
    expect(data.verses).toHaveLength(1); // malformed verse dropped
    const sent = create.mock.calls[0][0];
    expect(sent.messages[0].content).toContain("Nimal");
    expect(sent.messages[0].content).toContain("රෙහෙණ");
    expect(sent.messages[0].content).toContain("<wishes>wish him wisdom</wishes>");
    expect(sent.system).toContain("Never write වස් කවි");
  });

  it("refuses harmful (vas kavi) requests", async () => {
    create.mockResolvedValue(reply({ refused: true, verses: [] }));
    expect((await call({ name: "X", prompt: "write vas kavi to harm my neighbour" })).status).toBe(422);
  });

  it("clamps verse count to 2–8", async () => {
    create.mockResolvedValue(reply({ refused: false, title: "t", verses: [VERSE] }));
    await call({ name: "Nimal", purpose: "wedding", verses: 50 });
    expect(create.mock.calls[0][0].messages[0].content).toContain("Compose 8 seth kavi");
  });
});
