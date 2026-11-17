import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { metaBrowserEventSchema, ORDER_VALUE_BDT } from "./meta-event-schema";

export const sendBrowserMetaEvent = createServerFn({ method: "POST" })
  .validator((data: unknown) => metaBrowserEventSchema.parse(data))
  .handler(async ({ data }) => {
    if (!process.env["META_CAPI_ACCESS_TOKEN"]) return { ok: false as const, error: "not_configured" as const };
    const { sendMetaEvent } = await import("./meta-capi.server");
    const ip = getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
    const ok = await sendMetaEvent({ ...data, value: ORDER_VALUE_BDT }, { ip, ua: getRequestHeader("user-agent") });
    return { ok };
  });
