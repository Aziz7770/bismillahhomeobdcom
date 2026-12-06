import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { metaBrowserEventSchema, ORDER_VALUE_BDT } from "./meta-event-schema";
import { metaClientFromHeaders } from "./meta-policy";

export const sendBrowserMetaEvent = createServerFn({ method: "POST" })
  .validator((data: unknown) => metaBrowserEventSchema.parse(data))
  .handler(async ({ data }) => {
    if (!process.env["META_CAPI_ACCESS_TOKEN"]) return { ok: false as const, error: "not_configured" as const };
    const { sendMetaEvent } = await import("./meta-capi.server");
    const ok = await sendMetaEvent({ ...data, value: ORDER_VALUE_BDT }, metaClientFromHeaders(getRequest().headers));
    return { ok };
  });
