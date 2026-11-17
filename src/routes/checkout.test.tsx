import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => send, createServerFn: () => ({ validator: () => ({ handler: () => vi.fn() }) }) }));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options, Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
import { Route } from "./checkout";

afterEach(() => { vi.clearAllMocks(); });
it("keeps a delivered order successful when browser tracking throws", async () => {
  send.mockResolvedValue({ ok: true, trackingAccepted: false });
  Object.assign(window, { fbq: () => { throw new Error("blocked"); } });
  const Component = (Route as unknown as { component: () => React.ReactNode }).component;
  render(<Component />);
  fireEvent.change(screen.getByLabelText("মোবাইল নম্বর *"), { target: { value: "12345678901" } });
  fireEvent.change(screen.getByLabelText("জেলা *"), { target: { value: "ঢাকা" } });
  fireEvent.change(screen.getByLabelText("থানা / উপজেলা *"), { target: { value: "সাভার" } });
  fireEvent.click(screen.getByRole("button", { name: "অর্ডার কনফার্ম করুন" }));
  await waitFor(() => expect(screen.getByRole("heading", { name: "অর্ডার সম্পন্ন হয়েছে" })).toBeInTheDocument());
  expect(send).toHaveBeenCalledOnce();
  expect(screen.queryByRole("alert")).toBeNull();
});