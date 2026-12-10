import {
	ApplicationCommandInteraction,
	ApplicationCommandsModule,
	ApplicationCommandType,
} from "../../deps_server.ts";
import type { SlashCommandPartial } from "../../deps_server.ts";

export const commands: SlashCommandPartial[] = [
	{
		name: "ping",
		description: "Mesure the latency between the bot and discord.",
	},
];

export class General extends ApplicationCommandsModule {
	constructor() {
		super();
		this.commands.push({
			name: "ping",
			handler: this.#ping,
			type: ApplicationCommandType.CHAT_INPUT,
		});
	}
	async #ping(i: ApplicationCommandInteraction) {
		// https://developer.mozilla.org/en-US/docs/Web/API/Performance/now#examples
		const t1 = performance.now();
		await i.respond({ content: "Pong!" });
		const t2 = performance.now();
		const result = t2 - t1;
		await i.editResponse(`Pong! ${result.toFixed(2)}ms`);
	}
}
