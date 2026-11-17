import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { orderSchema } from "./order-schema";

export type { OrderInput } from "./order-schema";

export const submitOrder = createServerFn({ method: "POST" })
  .validator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const { deliverOrder } = await import("./order-delivery.server");
    const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
    return deliverOrder(data, { ip, ua: getRequestHeader("user-agent") });
  });
