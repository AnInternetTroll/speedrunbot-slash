import {
	ApplicationCommandInteraction,
	ApplicationCommandsModule,
	AutocompleteInteraction,
	Embed,
	MessageComponentType,
	SlashCommandOptionType,
	ApplicationCommandType,
} from "../../deps_server.ts";

import type {
	ApplicationCommandChoice,
	ApplicationCommandOption,
	MessageComponentInteraction,
	SlashCommandPartial,
	MessageComponentData,
	ApplicationCommandHandler,
} from "../../deps_server.ts";

import { games } from "./games.ts";
import { posts } from "./posts.ts";
import { examinedLeaderboard } from "./examined_leaderboard.ts";
import { categories } from "./categories.ts";
import { runs } from "./runs.ts";
import { whois } from "./whois.ts";
import { worldRecords } from "./world_records.ts";
import { worldRecord } from "./world_record.ts";
import { categoriesPlayed } from "./categories_played.ts";
import { podiums } from "./podiums.ts";
import { modCount } from "./mod_count.ts";
import { runsCount } from "./runs_count.ts";
import {
	CommandError,
	fetchWithCache,
	getGame,
	markdownOpts,
	searchGames,
	searchUsers,
	SpeedrunComError,
	SRC_API,
	type SpeedrunComData,
} from "./utils.ts";
import { runInfo } from "./run_info.ts";
import { levelInfo } from "./level_info.ts";
import { categoryInfo } from "./category_info.ts";
import { leaderboard } from "./leaderboard.ts";

import type { SpeedrunCom as ISpeedrunCom } from "./types.d.ts";
import gameInfo from "./game_info.ts";
import { Moogle } from "../../deps_general.ts";
import { MarkupType } from "./fmt.ts";
import { latestActivity } from "./latest_activity.ts";

const srcUser: ApplicationCommandOption = {
	name: "username",
	type: SlashCommandOptionType.STRING,
	description: "A speedrun.com username",
	autocomplete: true,
};
const srcGame: ApplicationCommandOption = {
	name: "game",
	description: "A game abbreviation.",
	type: SlashCommandOptionType.STRING,
	autocomplete: true,
};
const srcStatus: ApplicationCommandOption = {
	name: "status",
	description: "The status of a run.",
	type: SlashCommandOptionType.STRING,
	choices: [
		{
			name: "Verified",
			value: "verified",
		},
		{
			name: "Rejected",
			value: "rejected",
		},
		{
			name: "Pending",
			value: "new",
		},
	],
};
const srcExaminer: ApplicationCommandOption = {
	name: "examiner",
	description: "The examiner/reviewer of a run.",
	type: SlashCommandOptionType.STRING,
	autocomplete: true,
};
const srcEmulated: ApplicationCommandOption = {
	name: "emulated",
	description: "If a run is emulated",
	type: SlashCommandOptionType.BOOLEAN,
};
const srcLevel: ApplicationCommandOption = {
	name: "level",
	description: "A level's name.",
	type: SlashCommandOptionType.STRING,
	autocomplete: true,
};
const srcCategory = {
	name: "category",
	description: "A game's category",
	type: SlashCommandOptionType.STRING,
	autocomplete: true,
};
const srcSubcategory = {
	name: "subcategory",
	description: "A game's variable, such as a sub category",
	type: SlashCommandOptionType.STRING,
};

export const commands: SlashCommandPartial[] = [
	{
		name: "games",
		description: "See how many games a player has submitted runs to.",
		options: [
			{
				...srcUser,
				required: true,
			},
		],
	},
	// TODO: Disabled due to speedrun.com api v2 changes
	/*
	{
		name: "posts",
		description: "See how many posts a player has posted on the site.",
		options: [
			{
				...srcUser,
				required: true,
			},
		],
	},
	*/
	{
		name: "mod-count",
		description: "See how many games and series a user moderates.",
		options: [
			{
				...srcUser,
				required: true,
			},
		],
	},
	{
		name: "categories",
		description: "See the categories of a game.",
		options: [
			{
				...srcGame,
				required: true,
			},
		],
	},
	{
		name: "categories-played",
		description: "See how many categories a player has submitted runs to.",
		options: [
			{
				...srcUser,
				required: true,
			},
			srcGame,
			{
				...srcGame,
				name: "game2",
			},
		],
	},
	{
		name: "podiums",
		description: "See how many runs a player has on the podium of leaderboards.",
		options: [
			{
				...srcUser,
				required: true,
			},
			srcGame,
			{
				...srcGame,
				name: "game2",
			},
		],
	},
	{
		name: "examined-leaderboard",
		description: "See how many runs all moderators of a game have examined.",
		options: [
			{
				...srcGame,
				required: true,
			},
			srcStatus,
		],
	},
	{
		name: "runs",
		description: "See all runs given the parameters.",
		options: [srcUser, srcGame, srcStatus, srcExaminer, srcEmulated],
	},
	{
		name: "latest-activity",
		description: "See when a game or examiner has last submitted a run.",
		options: [srcGame, srcStatus, srcExaminer],
	},
	{
		name: "pending",
		description: "DEPRECATED: Use /runs status:Pending instead.",
		options: [srcGame, srcUser, srcEmulated],
	},
	{
		name: "runsqueue",
		description: "DEPRECATED: Use /runs-count status:Pending instead.",
		options: [srcGame, srcUser, srcExaminer, srcEmulated],
	},
	{
		name: "verified",
		description: "DEPRECATED: Use /runs-count status:Verified instead.",
		options: [srcUser, srcGame, srcExaminer, srcEmulated],
	},
	{
		name: "runs-count",
		description: "See how many runs given the parameters.",
		options: [srcUser, srcGame, srcStatus, srcExaminer, srcEmulated],
	},
	{
		name: "whois",
		description: "See info about a speedrun.com user.",
		options: [
			{
				...srcUser,
				required: true,
			},
		],
	},
	{
		name: "world-records",
		description: "See how many world records a player has on `speedrun.com`.",
		options: [
			{
				...srcUser,
				required: true,
			},
			srcGame,
			{
				...srcGame,
				name: "game2",
			},
		],
	},
	{
		name: "world-record",
		description: "See the world record of a given game, category, and sub-category.",
		options: [
			{
				...srcGame,
				required: true,
			},
			srcCategory,
			srcSubcategory,
		],
	},
	{
		name: "run-info",
		description: "Get info about a run.",
		options: [
			{
				name: "run",
				description: "A run ID or link",
				type: SlashCommandOptionType.STRING,
				required: true,
			},
		],
	},
	{
		name: "game-info",
		description: "Get info about a game.",
		options: [
			{
				...srcGame,
				required: true,
			},
		],
	},
	{
		name: "level-info",
		description: "Get info about a game's level.",
		options: [
			{
				...srcGame,
				required: true,
			},
			{
				...srcLevel,
				required: true,
			},
		],
	},
	{
		name: "category-info",
		description: "Get info about a game's category.",
		options: [
			{
				...srcGame,
				required: true,
			},
			{
				...srcCategory,
				required: true,
			},
		],
	},
	{
		name: "leaderboard",
		description: "Get the top 10 for a given game, category and subcategory",
		options: [
			{
				...srcGame,
				required: true,
			},
			srcCategory,
			srcSubcategory,
		],
	},
];

function splitIntoChunks(array: string[], perChunk: number): string[][] {
	const result = array.reduce<string[][]>((resultArray, item, index) => {
		const chunkIndex = Math.floor(index / perChunk);

		if (!resultArray[chunkIndex]) {
			resultArray[chunkIndex] = []; // start a new chunk
		}

		resultArray[chunkIndex].push(item);

		return resultArray;
	}, []);

	return result;
}

async function sendCommand(
	i: ApplicationCommandInteraction,
	func: (i: ApplicationCommandInteraction, signal: AbortSignal) => Promise<string>,
) {
	const controller = new AbortController();
	const cancelButtonId = crypto.randomUUID();

	controller.signal.addEventListener("abort", () => i.deleteResponse());

	runningTasks.set(`cancel.${cancelButtonId}`, {
		signal: controller,
		user: i.user.id,
	});

	const CancelButton: MessageComponentData[] = [
		{
			type: MessageComponentType.ACTION_ROW,
			components: [
				{
					type: MessageComponentType.BUTTON,
					label: "Cancel",
					style: "DANGER",
					customID: `cancel.${cancelButtonId}`,
				},
			],
		},
	];

	await i
		.reply("Loading, please wait...", {
			components: CancelButton,
		})
		.catch(console.error);

	try {
		const [title = "TODO", ...description] = (await func(i, controller.signal)).split("\n");
		controller.signal.throwIfAborted();

		if (description.join("\n").length > 4000) {
			await i.editResponse(
				"This message will be sent into many small and hidden chunks to prevent spam.",
			);
			const chunks = splitIntoChunks(description, 10);
			for (let ii = 0; ii < chunks.length; ii++) {
				controller.signal.throwIfAborted();
				// oxlint-disable no-await-in-loop
				await i.send({
					embeds: [
						new Embed({
							title: `${title}: ${ii + 1}/${chunks.length}`,
							description: chunks[ii]?.join("\n") ?? "TODO",
						}),
					],
					components: CancelButton,
					ephemeral: true,
				});
			}
		} else {
			controller.signal.throwIfAborted();
			const embed = new Embed({
				title,
				description: description.join("\n"),
			});
			await i.editResponse({ embeds: [embed], components: [] }).catch(console.error);
		}
	} catch (err: unknown) {
		const command = `/${i.data.name} ${i.data.options?.map((opt) => `${opt.name}:${opt.value}`)}`;
		if (err instanceof DOMException && err.name === "AbortError") {
			// Command canceled so just don't do anything
		} else if (err instanceof CommandError) {
			console.debug(err);
			await i.editResponse({
				content: `Error: ${err.message}`,
				components: [],
			});
		} else if (err instanceof SpeedrunComError) {
			await i.editResponse({ content: err.message, components: [] });
		} else if (err instanceof Error) {
			console.error("Generic Error", err);
			await i.editResponse({
				embeds: [
					new Embed({
						description: `Unexpected Error, please report this to a developer: \`${command}\``,
						color: 16711680,
					}),
				],
				components: [],
				ephemeral: true,
			});
		} else {
			console.error("Unknown error", err);
			await i.editResponse({
				content: `Critical error, please report this to a developer: \`${command}\``,
				components: [],
			});
		}
	}
	runningTasks.delete(cancelButtonId);
}

const runningTasks = new Map<string, { signal: AbortController; user: string }>();

export function buildCategoryAutocompleteChoices(
	categories: Pick<ISpeedrunCom.Category, "name" | "type">[],
	levels: Pick<ISpeedrunCom.Level, "name">[],
	query: string,
	useLevelsForILs: boolean,
): ApplicationCommandChoice[] {
	const searchService = new Moogle<{ name: string }>();

	const filteredCategories = useLevelsForILs
		? categories.filter((cat) => cat.type === "per-game")
		: categories;

	for (const cat of filteredCategories) {
		searchService.addItem([cat.name.toLowerCase()], cat);
	}

	if (useLevelsForILs) {
		for (const level of levels) {
			searchService.addItem([level.name.toLowerCase()], level);
		}
	}

	const searchResult = searchService.search(query.toLowerCase());
	return [...searchResult].map((res) => ({
		name: res[1].item.name,
		value: res[1].item.name,
	}));
}

export class SpeedrunCom extends ApplicationCommandsModule {
	constructor() {
		super();
		this.autocomplete.push({ cmd: "*", option: "*", handler: this.#autoComplete });
		this.commands.push(
			this.#slashGames,
			this.#slashPosts,
			this.#slashModCount,
			this.#slashCategories,
			this.#slashCategoriesPlayed,
			this.#slashPodiums,
			this.#slashExaminedLeaderboard,
			this.#slashRuns,
			this.#slashLatestActivity,
			this.#slashPending,
			this.#slashRunsqueue,
			this.#slashVerified,
			this.#slashRunsCount,
			this.#slashWhois,
			this.#slashWorldRecords,
			this.#slashWorldRecord,
			this.#slashRunInfo,
			this.#slashGameInfo,
			this.#slashLevelInfo,
			this.#slashCategoryInfo,
			this.#slashLeaderboard,
		);
	}

	static async handleCancelButton(i: MessageComponentInteraction): Promise<void> {
		const task = runningTasks.get(i.customID);
		try {
			if (!task) {
				await i.respond({
					content: "Sorry, but I couldn't find the running task to cancel.",
					ephemeral: true,
				});
				return;
			}
			if (task.user !== i.user.id) {
				await i.respond({
					content: "You are not allowed to cancel this.",
					ephemeral: true,
				});
				return;
			}
			task.signal.abort();
			await i.respond({
				content: "Canceled",
				ephemeral: true,
			});
			runningTasks.delete(i.customID);
		} catch (err) {
			console.error(err);
		}
	}

	static async #userCompletions(d: AutocompleteInteraction): Promise<ApplicationCommandChoice[]> {
		const query = d.focusedOption.value || d.member?.nick || d.user.username;
		const users = await searchUsers(query);

		return users.map((user) => ({
			name: user.name,
			value: user.name,
		}));
	}

	static async #gamesCompletions(d: AutocompleteInteraction): Promise<ApplicationCommandChoice[]> {
		const games = await searchGames(d.focusedOption.value);
		return games.map((game) => ({ name: game.name, value: game.abbreviation }));
	}

	static async #levelCompletions(d: AutocompleteInteraction): Promise<ApplicationCommandChoice[]> {
		const game = d.option("game");
		const level = d.option("level");
		if (typeof game === "string" && game.length && typeof level === "string") {
			const gameObj = await getGame(d.option("game"));
			if (gameObj) {
				const levels = (
					(await (
						await fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`)
					).json()) as SpeedrunComData<ISpeedrunCom.Level[]>
				)?.data;
				if (!levels || !levels.length) return [];
				const searchService = new Moogle<ISpeedrunCom.Level>();
				levels.forEach((level) => searchService.addItem([level.name.toLowerCase()], level));

				const searchResult = searchService.search(level.toLowerCase());
				return [...searchResult].map((res) => ({
					name: res[1].item.name,
					value: res[1].item.name,
				}));
			}
		}
		return [];
	}

	static async #categoryCompletion(
		d: ApplicationCommandInteraction,
	): Promise<ApplicationCommandChoice[]> {
		const game = d.option("game");
		const category = d.option("category");
		if (typeof game === "string" && game.length && typeof category === "string") {
			const gameObj = await getGame(d.option("game"));
			if (gameObj) {
				const useLevelsForILs = d.name === "leaderboard" || d.name === "world-record";
				const [categoriesRes, levelsRes] = await Promise.all([
					fetchWithCache(`${SRC_API}/games/${gameObj.id}/categories`),
					useLevelsForILs ? fetchWithCache(`${SRC_API}/games/${gameObj.id}/levels`) : null,
				]);
				const categories =
					((await categoriesRes.json()) as SpeedrunComData<ISpeedrunCom.Category[]>)?.data ?? [];
				const levels =
					((await levelsRes?.json()) as SpeedrunComData<ISpeedrunCom.Level[]>)?.data ?? [];

				return buildCategoryAutocompleteChoices(categories, levels, category, useLevelsForILs);
			}
		}
		return [];
	}

	async #autoComplete(d: AutocompleteInteraction) {
		const completions: ApplicationCommandChoice[] = [];
		if (
			d.focusedOption.name.includes("user") ||
			d.focusedOption.name.includes("username") ||
			d.focusedOption.name.includes("examiner")
		) {
			completions.push(...(await SpeedrunCom.#userCompletions(d)));
		} else if (d.focusedOption.name.includes("game")) {
			completions.push(...(await SpeedrunCom.#gamesCompletions(d)));
		} else if (d.focusedOption.name.includes("level")) {
			completions.push(...(await SpeedrunCom.#levelCompletions(d)));
		} else if (d.focusedOption.name.includes("category")) {
			completions.push(...(await SpeedrunCom.#categoryCompletion(d)));
		}
		// Discord limits the autocomplete list to 25
		return d.autocomplete(completions.slice(0, 25));
	}

	readonly #slashGames: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#games,
		name: "games",
	};

	#games(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			games(i.option("username"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashPosts: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#posts,
		name: "posts",
	};

	async #posts(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) => posts(i.option("username"), { ...markdownOpts, signal }));
	}

	readonly #slashModCount: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#modCount,
		name: "mod-count",
	};

	#modCount(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			modCount(i.option("username"), { outputType: MarkupType.Markdown, signal }),
		);
	}

	readonly #slashCategories: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#categories,
		name: "categories",
	};

	#categories(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			categories(i.option("game"), { outputType: MarkupType.Markdown, signal }),
		);
	}

	readonly #slashCategoriesPlayed: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#categoriesPlayed,
		name: "categories-played",
	};

	#categoriesPlayed(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			categoriesPlayed(i.option("username"), [i.option("game"), i.option("game2")], {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashPodiums: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#podiums,
		name: "podiums",
	};

	#podiums(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			podiums(i.option("username"), [i.option("game"), i.option("game2")], {
				...markdownOpts,
				signal,
			}),
		);
	}

	readonly #slashExaminedLeaderboard: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#examinedLeaderboard,
		name: "examined-leaderboard",
	};

	#examinedLeaderboard(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			examinedLeaderboard(i.option("game"), i.option("status"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashRuns: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#runs,
		name: "runs",
	};

	#runs(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runs(
				i.option("username"),
				i.option("game"),
				i.option("status"),
				i.option("examiner"),
				i.option<string | undefined>("emulated"),
				{ outputType: MarkupType.Markdown, signal },
			),
		);
	}

	readonly #slashLatestActivity: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#latestActivity,
		name: "latest-activity",
	};

	#latestActivity(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			latestActivity(i.option("game"), i.option("status"), i.option("examiner"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashPending: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#pending,
		name: "pending",
	};
	#pending(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runs(
				i.option("username"),
				i.option("game"),
				"new",
				undefined,
				i.option<string | undefined>("emulated"),
				{ outputType: MarkupType.Markdown, signal },
			),
		);
	}

	readonly #slashRunsqueue: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#runsqueue,
		name: "runsqueue",
	};
	#runsqueue(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runsCount(
				i.option("username"),
				i.option("game"),
				"new",
				i.option("examiner"),
				i.option<string | undefined>("emulated"),
				{ outputType: MarkupType.Markdown, signal },
			),
		);
	}

	readonly #slashVerified: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#verified,
		name: "verified",
	};
	#verified(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runsCount(
				i.option("username"),
				i.option("game"),
				"verified",
				i.option("examiner"),
				i.option<string | undefined>("emulated"),
				{ outputType: MarkupType.Markdown, signal },
			),
		);
	}

	readonly #slashRunsCount: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#runsCount,
		name: "runs-count",
	};

	#runsCount(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runsCount(
				i.option("username"),
				i.option("game"),
				i.option("status"),
				i.option("examiner"),
				i.option<string | undefined>("emulated"),
				{ outputType: MarkupType.Markdown, signal },
			),
		);
	}

	readonly #slashWhois: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#whois,
		name: "whois",
	};

	#whois(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			whois(i.option("username"), { outputType: MarkupType.Markdown, signal }),
		);
	}

	readonly #slashWorldRecords: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#worldRecords,
		name: "world-records",
	};

	#worldRecords(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			worldRecords(i.option("username"), [i.option("game"), i.option("game2")], {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashWorldRecord: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#worldRecord,
		name: "world-record",
	};
	#worldRecord(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			worldRecord(i.option("game"), i.option("category"), i.option("subcategory"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashRunInfo: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#runInfo,
		name: "run-info",
	};
	#runInfo(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			runInfo(i.option("run"), { outputType: MarkupType.Markdown, signal }),
		);
	}

	readonly #slashGameInfo: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#gameInfo,
		name: "game-info",
	};
	#gameInfo(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			gameInfo(i.option("game"), { outputType: MarkupType.Markdown, signal }),
		);
	}
	readonly #slashLevelInfo: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#levelInfo,
		name: "level-info",
	};

	#levelInfo(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			levelInfo(i.option("game"), i.option("level"), { outputType: MarkupType.Markdown, signal }),
		);
	}

	readonly #slashCategoryInfo: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#categoryInfo,
		name: "category-info",
	};
	#categoryInfo(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			categoryInfo(i.option("game"), i.option("category"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}

	readonly #slashLeaderboard: ApplicationCommandHandler = {
		type: ApplicationCommandType.CHAT_INPUT,
		handler: this.#leaderboard,
		name: "leaderboard",
	};
	#leaderboard(i: ApplicationCommandInteraction) {
		return sendCommand(i, (i, signal) =>
			leaderboard(i.option("game"), i.option("category"), i.option("subcategory"), {
				outputType: MarkupType.Markdown,
				signal,
			}),
		);
	}
}
