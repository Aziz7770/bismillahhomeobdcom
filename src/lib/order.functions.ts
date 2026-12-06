import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { orderSchema } from "./order-schema";
import { metaClientFromHeaders } from "./meta-policy";

export type { OrderInput } from "./order-schema";

export const submitOrder = createServerFn({ method: "POST" })
  .validator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const { deliverOrder } = await import("./order-delivery.server");
    return deliverOrder(data, metaClientFromHeaders(getRequest().headers));
  });
