import type { ProviderExecutors } from "./types.ts";

import { defineProviderExecutors } from "@oomol-lab/open-connector/provider";
import { createImsgContext } from "./process.ts";
import { imessageLocalHandlers } from "./runtime.ts";

export const executors: ProviderExecutors = defineProviderExecutors({
  service: "imessage_local",
  handlers: imessageLocalHandlers,
  createContext(context) {
    return createImsgContext(context.signal, context.transitFiles);
  },
});
