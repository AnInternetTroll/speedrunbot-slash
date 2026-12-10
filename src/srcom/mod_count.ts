#!/usr/bin/env node
import { Format, MarkupType } from "./fmt.ts";
import {
	CommandError,
	getAll,
	getArgs,
	getUser,
	SRC_API,
	standardOpts,
	terminalOpts,
} from "./utils.ts";
import type { Opts } from "./utils.ts";
import type { SpeedrunCom } from "./types.d.ts";

export async function modCount(
	username?: string,
	{ outputType = MarkupType.Markdown, signal }: Opts = standardOpts,
): Promise<string> {
	const fmt = new Format(outputType);
	const output: string[] = [];

	const user = await getUser(username, { signal });
	if (!user) throw new CommandError(`${username} user not found.`);

	const games = (await getAll(`${SRC_API}/games?moderator=${user.id}&_bulk=true`, {
		signal,
	})) as SpeedrunCom.Game[];
	const series = (await getAll(`${SRC_API}/series?moderator=${user.id}&_bulk=true`, {
		signal,
	})) as SpeedrunCom.Game[];
	output.push(`Mod Count: ${user.names.international}`);
	if (games.length) output.push(`${fmt.bold("Games")}: ${games.length}`);
	if (series.length) output.push(`${fmt.bold("Series")}: ${series.length}`);
	if (output.length === 1) {
		output.push(`${user.names.international} does not moderate any games`);
	}
	return output.join("\n");
}

if (import.meta.main) {
	console.log(await modCount(getArgs()[0], terminalOpts));
}
