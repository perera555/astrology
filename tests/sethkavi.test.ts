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

  it("reads an uploaded PDF or image and sends it to the AI with the prompt", async () => {
    create.mockResolvedValue(reply({ refused: false, understood: "An old seth kavi for a child.", title: "t", verses: [VERSE] }));
    const { status, data } = await call({ prompt: "rewrite this for Nethmi", file: { type: "application/pdf", data: "JVBERi0xLjQ=" } });
    expect(status).toBe(200);
    expect(data.understood).toContain("old seth kavi");
    const content = create.mock.calls[0][0].messages[0].content;
    expect(content[0]).toMatchObject({ type: "document", source: { media_type: "application/pdf" } });
    expect(content[1].text).toContain("A file is attached");
    await call({ file: { type: "image/jpeg", data: "/9j/4AAQ" } });
    expect(create.mock.calls[1][0].messages[0].content[0].type).toBe("image");
  });

  it("rejects other file types and oversized files", async () => {
    expect((await call({ name: "N", file: { type: "text/html", data: "PGh0bWw+" } })).status).toBe(400);
    expect((await call({ name: "N", file: { type: "image/png", data: "A".repeat(4_200_000) } })).status).toBe(413);
  });

  it("compose again sends the earlier lines to avoid and asks for an original poem", async () => {
    create.mockResolvedValue(reply({ refused: false, title: "t", verses: [VERSE] }));
    await call({ name: "Nimal", purpose: "birth", avoid: VERSE.lines });
    const sent = create.mock.calls[0][0];
    expect(sent.messages[0].content).toContain("<earlier>" + VERSE.lines[0]);
    expect(sent.system).toContain("ORIGINAL");
  });

  it("manual prompt works without name or purpose; deities can be invoked", async () => {
    create.mockResolvedValue(reply({ refused: false, title: "t", verses: [VERSE] }));
    expect((await call({ prompt: "Seth kavi for my mother Kusuma, 70th birthday", invoke: "kataragama" })).status).toBe(200);
    expect(create.mock.calls[0][0].messages[0].content).toContain("Kataragama");
    expect(create.mock.calls[0][0].system).toContain("පින් අනුමෝදන්");
  });
});
