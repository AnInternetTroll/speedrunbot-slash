import { Client, MessageComponentType } from "../deps_server.ts";
import type { Interaction, ClientOptions } from "../deps_server.ts";

import { General } from "./general/slash_commands.ts";
import { SpeedrunCom } from "./srcom/slash_commands.ts";

export class SpeedRunBot extends Client {
	constructor(options?: ClientOptions) {
		super(options);

		this.on("ready", this.#ready);
		this.on("interactionCreate", this.#handleCancelButton);
	}

	#handleCancelButton(e: Interaction) {
		if (e.isMessageComponent()) {
			if (
				e.componentType === MessageComponentType.BUTTON &&
				e.data.custom_id.startsWith("cancel.")
			) {
				SpeedrunCom.handleCancelButton(e);
			}
		}
	}

	#ready = () => {
		this.interactions.loadModule(new General());
		this.interactions.loadModule(new SpeedrunCom());
	};
}
