import type { ProviderExecutors } from "../../core/types.ts";

import { defineProviderExecutors } from "../provider-executors.ts";
import { createImsgContext } from "./process.ts";
import { imessageLocalHandlers } from "./runtime.ts";

export const executors: ProviderExecutors = defineProviderExecutors({
  service: "imessage_local",
  handlers: imessageLocalHandlers,
  createContext(context) {
    return createImsgContext(context.signal, context.transitFiles);
  },
});
