#!/usr/bin/env node
import { config } from "./src/config.ts";
import { handler } from "./src/pages/mod.ts";
import { commands as srcCommands } from "./src/srcom/slash_commands.ts";
import { commands as generalCommands } from "./src/general/slash_commands.ts";
import { SpeedRunBot } from "./src/standalone_client.ts";
import { configToOpts, isDeployed } from "./src/utils.ts";
import { serve } from "./deps_server.ts";
import { argv, exit } from "node:process";

if (import.meta.main) {
	let client: SpeedRunBot | null = null;
	if (!isDeployed) {
		client = new SpeedRunBot(configToOpts(config));
		console.log("Connecting...");
		await client.connect();
		console.log("Connected!");
		console.log("Editing commands...");
		await client.interactions.commands.bulkEdit(
			[...srcCommands, ...generalCommands],
			config.TEST_SERVER,
		);

		console.log("Edited!");

		if (argv.includes("--update") || argv.includes("-u")) {
			console.log("Goodbye!");
			await client.destroy();
			exit(0);
		}
	}
	serve({ fetch: handler, gracefulShutdown: false });
}
