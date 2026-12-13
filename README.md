# iMessage History for OpenConnector

Read local Messages chats, conversation history and attachments on macOS.

This community provider runs inside [OpenConnector](https://github.com/oomol-lab/open-connector) under the service ID `imessage_local`. The host supplies the server, shared modules and action catalog.

## Install and test

Use Node.js 24.22.1 and npm. Run these commands from the root of this repository in a POSIX shell. They create a new sibling checkout of the [tested host revision](https://github.com/oomol-lab/open-connector/commit/f7a2eb3eb691d8be87ca50d34407946ce394f058). Choose an unused directory for the host.

```sh
host="../open-connector-imessage-host"
git clone --no-checkout --filter=blob:none https://github.com/oomol-lab/open-connector.git "$host"
git -C "$host" checkout --detach f7a2eb3eb691d8be87ca50d34407946ce394f058
cp -R src/providers/imessage_local "$host/src/providers/"
cd "$host"
npm ci
npm run generate:catalog
npx vitest run src/providers/imessage_local
```

## Set up iMessage History

Install [imsg 0.19.0](https://github.com/openclaw/imsg/tree/v0.19.0) separately and make it available on your path. Use the following settings in the shell that will launch the host.

```sh
export IMESSAGE_LOCAL_CLI_PATH="$(command -v imsg)"
export IMESSAGE_LOCAL_DB_PATH="$HOME/Library/Messages/chat.db"
```

Choose the database explicitly and grant Full Disk Access only to the trusted process hosting the reader if macOS requires it. Anyone with access to these actions can read sensitive messages. The provider exposes no message sending action.

To include the optional CLI tests, run `IMESSAGE_TEST_CLI="$IMESSAGE_LOCAL_CLI_PATH" npx vitest run src/providers/imessage_local`. They use a synthetic database.

## Try it

Start the host from the same checkout. Keep the server on loopback and restrict access to trusted clients. See the [host settings](https://github.com/oomol-lab/open-connector/blob/f7a2eb3eb691d8be87ca50d34407946ce394f058/docs/quickstart.md#runtime-settings) for access tokens and storage.

```sh
HOST=127.0.0.1 npm start
```

In another terminal, try this read on a default local installation. If you configured runtime authentication, include your bearer token.

```sh
curl -sS -X POST http://127.0.0.1:3000/v1/actions/imessage_local.get_status \
  -H 'content-type: application/json' \
  -d '{"input":{}}'
```

Check `get_status` before calling `list_chats`. Use `read_messages` for recent history or `list_messages` for pagination. `get_message` and `download_attachment` resolve specific records using the identifiers in the results.

See the [provider source](src/providers/imessage_local) and the [local API reference](http://127.0.0.1:3000/docs) for the full input and output schemas.

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.
