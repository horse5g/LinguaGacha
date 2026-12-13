import { expect, it } from "vitest";
import { convert_kag } from "./kag";

it("tracks static choices across scripts and ignores script labels", () => {
  const source = Buffer.from(
    '*menu|Menu\n[link target="*go"]Go[endlink]\n[link storage="other.ks" target=*go]Other[endlink]\n[iscript]\n*fake\n[endscript]\nWait\n*go\nHere',
  );
  const { items } = convert_kag(source, "test.ks");
  expect(items.map((item) => item.extra_field)).toEqual([
    { label: "*menu", target: "*go", kind: "choice" },
    { label: "*menu", target: "*go", storage: "other.ks", kind: "choice" },
    { label: "*menu", target: "" },
    { label: "*go", target: "" },
  ]);
});

it("rejects a patch when reading it back would silently lose a line", () => {
  const source = Buffer.from("First\nSecond");
  const { items } = convert_kag(source, "test.ks");
  expect(() =>
    convert_kag(source, "test.ks", [{ ...items[0]!, status: "PROCESSED", dst: "" }]),
  ).toThrow("KAG dialogue verification failed");
});

it("edits literal choice and system captions without exposing variables or script expressions", () => {
  const script =
    '[glink storage="road.ks" text="Go" target=*start]\n@dialog text=\'Stay?\' type=ask\n[glink text="&f.variable"]';
  const { items } = convert_kag(Buffer.from(script), "menu.ks");
  expect(items.map((row) => row.src)).toEqual(["Go", "Stay?"]);
  expect(items[0]?.extra_field).toMatchObject({
    kind: "choice",
    storage: "road.ks",
    target: "*start",
  });
  expect(items[1]?.extra_field).toMatchObject({ kind: "system" });
  const change = (dst: string) =>
    convert_kag(Buffer.from(script), "menu.ks", [{ ...items[0]!, status: "PROCESSED", dst }]);
  expect(Buffer.from(change("Leave").bytes).toString()).toBe(script.replace("Go", "Leave"));
  expect(() => change('Exit" onclick="')).toThrow("KAG command");
  expect(() => change("&evil")).toThrow("KAG command");
});

it("marks repeated labels as ambiguous and preserves dynamic destinations without resolving them", () => {
  const { items } = convert_kag(
    Buffer.from('[link storage="&f.route" target=*go]Next[endlink]\n*go\nFirst\n*go\nSecond'),
    "menu.ks",
  );
  expect(items[0]?.extra_field).toMatchObject({ kind: "choice", target: "" });
  for (const item of items.slice(1))
    expect(item.extra_field).toMatchObject({ label: "*go", ambiguous: true });
});
