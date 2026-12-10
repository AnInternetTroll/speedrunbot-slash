import { SpeedrunCom } from "./srcom/slash_commands.ts";
import { InteractionsClient, MessageComponentType } from "../deps_server.ts";
import { config } from "./config.ts";
import { General } from "./general/slash_commands.ts";

const opts: ConstructorParameters<typeof InteractionsClient>[0] = {};
if (config.TOKEN) opts.token = config.TOKEN;
if (config.PUBLIC_KEY) opts.publicKey = config.PUBLIC_KEY;

export const client = new InteractionsClient(opts);
client.loadModule(new General());
client.loadModule(new SpeedrunCom());

client.on("interaction", (e) => {
	if (e.isMessageComponent()) {
		if (e.componentType === MessageComponentType.BUTTON && e.data.custom_id.startsWith("cancel.")) {
			SpeedrunCom.handleCancelButton(e);
		}
	}
});
