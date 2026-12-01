import { afterEach, expect, test } from "bun:test";
import { explainQorexError, qorexNative } from "../src/qorex";

/** Puts a fake `window.qorex.native` with the given capability list on the global object. */
function injectQorex(capabilities: readonly string[] | undefined): object {
  const native = { capabilities, signAndBroadcast: async () => ({ txHash: "", code: 0, shield: "shielded" }) };
  Object.assign(globalThis, { window: { qorex: { native } } });
  return native;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

test("QoreX is found only when it can sign and broadcast", () => {
  expect(qorexNative()).toBeNull();
  const able = injectQorex(["listAccounts", "signAndBroadcast"]);
  expect<unknown>(qorexNative()).toBe(able);
  injectQorex(["listAccounts"]);
  expect(qorexNative()).toBeNull();
});

test("an older QoreX build without a capability list is accepted", () => {
  const old = injectQorex(undefined);
  expect<unknown>(qorexNative()).toBe(old);
});

test("a QoreX network mismatch tells the user how to switch to testnet", () => {
  const text = explainQorexError(new Error("QoreX: chain qorechain-diana does not match the active network qorechain-vladi"));
  expect(text).toContain("Use testnet (developers)");
});

test("a cancelled request says nothing was sent, and other errors pass through", () => {
  expect(explainQorexError(new Error("Request rejected by user"))).toContain("Nothing was sent");
  expect(explainQorexError("Insufficient funds")).toBe("Insufficient funds");
});
