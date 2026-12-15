# iMessage History for OpenConnector

Read local Messages chats, conversation history and attachments on macOS.

This [OpenConnector custom provider](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md#custom-providers) registers as `imessage_local`. It loads the executor on first use. The host keeps its built-in providers and action catalog.

## Install

Use Node.js 24.22.1 or later, npm and Git. In your Node application, install the provider directly from GitHub. The package builds during installation.

```sh
npm install @oomol-lab/open-connector@1.12.0 github:hrdwdmrbl/open-connector-imessage
```

In an existing host, import `imessage` and add it to the `customProviders` array passed to `createConnectorRuntime`. Register each service ID once. If you previously copied this provider into the host's source, start with a clean upstream host to avoid a duplicate ID.

## Check registration

Save this as [example.mjs](example.mjs) and run `node example.mjs` in your application directory. It lists the actions in process, without opening a port or reading personal records.

```js
import { createConnectorRuntime } from "@oomol-lab/open-connector";
import imessage from "open-connector-imessage";

const publicOrigin = "http://127.0.0.1:3000";
const host = await createConnectorRuntime({
  dataDir: process.env.OOMOL_CONNECT_DATA_DIR ?? "./data",
  publicOrigin,
  customProviders: [imessage],
});

try {
  const response = await host.fetch(new Request(publicOrigin + "/v1/actions?service=imessage_local"));
  if (!response.ok) throw new Error("Catalog request failed");
  const { data } = await response.json();
  console.log(data.map((action) => action.id));
} finally {
  await host.close();
}
```

## Set up iMessage History

Install [imsg 0.19.0](https://github.com/openclaw/imsg/tree/v0.19.0) separately and make it available on your path. Use the following settings in the shell that will launch the host.

```sh
export IMESSAGE_LOCAL_CLI_PATH="$(command -v imsg)"
export IMESSAGE_LOCAL_DB_PATH="$HOME/Library/Messages/chat.db"
```

Choose the database explicitly and grant Full Disk Access only to the trusted process hosting the reader if macOS requires it. Anyone with access to these actions can read sensitive messages. The provider exposes no message sending action.

The optional integration tests use a synthetic database. Set `IMESSAGE_TEST_CLI` to the pinned executable when running `npm test`.

## Make a first request

After setup, replace the body of the example's `try` block with the following read. The response may contain private data. Inspect `result.data` only in a trusted environment.

```js
const response = await host.fetch(new Request(publicOrigin + "/v1/actions/imessage_local.get_status", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ input: {} }),
}));
const result = await response.json();
console.log(response.status, result.success);
```

Check `get_status` before calling `list_chats`. Use `read_messages` for recent history or `list_messages` for pagination. `get_message` and `download_attachment` resolve specific records using the identifiers in the results.

The [action definitions](src/actions.ts) describe the inputs and outputs. For a long-running server, follow the [Node host guide](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md). Restrict both management and runtime access. The provider uses the host user's local permissions.

## Development

From a clone of this repository, run the following commands. Tests use fixtures.

```sh
npm ci
npm run check
npm test
node example.mjs
```

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.
