import { hasCapability, type QorexNativeProvider } from "@qorechain/qorex-types";

export type { QorexEncodedMessage, QorexSignAndBroadcastResult } from "@qorechain/qorex-types";

/**
 * The QoreX native provider, or null when the extension is not installed or cannot sign and broadcast.
 * A QoreX build without a capability list is accepted, because older builds do not send one.
 */
export function qorexNative(): QorexNativeProvider | null {
  const native = typeof window === "undefined" ? undefined : window.qorex?.native;
  if (!native) return null;
  if (native.capabilities && !hasCapability(native, "signAndBroadcast")) return null;
  return native;
}

/**
 * A message a person can act on for a QoreX error. QoreX refuses a request for another
 * network than the active one, and only the user can switch it (mobile: Settings › Use
 * testnet (developers); the extension has no testnet switch).
 */
export function explainQorexError(reason: unknown): string {
  const message = reason instanceof Error ? reason.message : String(reason);
  if (/does not match the active network|unsupported chain/i.test(message)) {
    return "QoreX is on mainnet. Bellaso runs on testnet: in the QoreX app, open Settings › Use testnet (developers), then try again.";
  }
  if (/reject|denied|cancel/i.test(message)) return "You cancelled the request in QoreX. Nothing was sent.";
  return message;
}

/** Asks QoreX to connect to `chainId` and returns the payer address. */
export async function connectQorex(chainId: string): Promise<string> {
  const native = qorexNative();
  if (!native) throw new Error("QoreX is not installed in this browser.");
  await native.enable(chainId);
  return (await native.getKey(chainId)).bech32Address;
}
