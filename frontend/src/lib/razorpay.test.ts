import { afterEach, expect, it, vi } from "vitest";
import { openRazorpay } from "./razorpay";

afterEach(() => vi.unstubAllGlobals());

it.each([undefined, { contact: "+919999999999" }])("hides the Razorpay contact field with prefill %j", async (prefill) => {
  const checkout = vi.fn(function (options: { modal: { ondismiss: () => void } }) {
    return { open: options.modal.ondismiss, on: vi.fn() };
  });
  vi.stubGlobal("Razorpay", checkout);

  await expect(openRazorpay({
    key: "rzp_test_key",
    order_id: "order_test",
    amount: 176882,
    currency: "INR",
    name: "MyTilesTrial",
    prefill,
  })).resolves.toEqual({ kind: "dismissed" });

  expect(checkout).toHaveBeenCalledWith(expect.objectContaining({ hidden: { contact: true }, prefill }));
});
