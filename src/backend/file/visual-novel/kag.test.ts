import { expect, it } from "vitest";
import { convert_kag } from "./kag";

it("tracks static local choices and ignores remote links and script labels", () => {
  const source = Buffer.from(
    '*menu|Menu\n[link target="*go"]Go[endlink]\n[link storage="other.ks" target=*go]Other[endlink]\n[iscript]\n*fake\n[endscript]\nWait\n*go\nHere',
  );
  const { items } = convert_kag(source, "test.ks");
  expect(items.map((item) => item.extra_field)).toEqual([
    { label: "*menu", target: "*go" },
    { label: "*menu", target: "" },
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
