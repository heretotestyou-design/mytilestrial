import { act, render, screen } from "@testing-library/react";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { expect, it, vi } from "vitest";
import { Navbar } from "./Navbar";
import { SoldOutPlan } from "./SoldOutPlan";

const { onAuthStateChange, unsubscribe } = vi.hoisted(() => ({
  onAuthStateChange: vi.fn(),
  unsubscribe: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { onAuthStateChange } }),
}));

it("shows the landing dashboard link only while the visitor is signed in", () => {
  onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } });
  const { unmount } = render(<Navbar paidOnly />);
  const update = onAuthStateChange.mock.calls[0][0] as (event: AuthChangeEvent, session: Session | null) => void;

  act(() => update("INITIAL_SESSION", null));
  expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull();

  act(() => update("SIGNED_IN", {} as Session));
  expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/dashboard");

  act(() => update("SIGNED_OUT", null));
  expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull();

  unmount();
  expect(unsubscribe).toHaveBeenCalledOnce();
});

it("addresses the Premium contact link to sales", () => {
  render(<SoldOutPlan />);
  expect(screen.getByRole("link", { name: "Contact us for the next slot" }))
    .toHaveAttribute("href", "mailto:sales@trinogenz.com?subject=MyTilesTrial%20Premium%20next%20slot");
});
