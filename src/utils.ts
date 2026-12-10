import type { SpeedRunBot } from "./standalone_client.ts";
import type { Config } from "./config.ts";
import { isNode } from "./srcom/utils.ts";

export const DISCORD_URL = "https://discord.com/api/v9";

export const isDeployed = isNode() && process.env.NODE_ENV !== "development";

export interface Page {
	body?: string;
	footer?: string;
	head?: string;
	attributes?: {
		html?: string;
		body?: string;
	};
}

export function renderPage({ attributes, head, body, footer }: Page, init?: ResponseInit) {
	return new Response(
		`
<!DOCTYPE html>
<html ${attributes?.html ?? ""}>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${head ?? ""}
    </head>
    <body ${attributes?.body ?? ""}>
        ${body ?? ""}
        ${footer ?? ""}
    </body>
</html>
`,
		{
			...init,
			headers: {
				"content-type": "text/html",
				...init?.headers,
			},
		},
	);
}
export type Json<T> = T extends boolean | number | string | null
	? T
	: T extends Array<infer U>
		? JsonArray<U>
		: T extends object
			? { [K in keyof T]: Json<T[K]> }
			: never;

interface JsonArray<T> extends Array<Json<T>> {}

export function apiResponse(obj: JSON | string) {
	let output: string;
	if (typeof obj === "string") output = JSON.stringify({ message: obj });
	else if (typeof obj === "object") output = JSON.stringify(obj);
	else throw new Error("Unexpected output");

	return new Response(output, {
		headers: {
			"Content-Type": "application/json",
		},
	});
}

export class ApiError extends Error {
	readonly status: number;
	constructor(msg?: string, options?: ErrorOptions & { status: number }) {
		super(msg, options);
		console.log(options);
		this.status = options?.status || 500;
	}
}

export function escapeHtml(value?: string | null): string {
	return (value ?? "").replace(/[&<>"']/g, (character) => {
		switch (character) {
			case "&":
				return "&amp;";
			case "<":
				return "&lt;";
			case ">":
				return "&gt;";
			case '"':
				return "&quot;";
			case "'":
				return "&#39;";
			default:
				return character;
		}
	});
}

type Opts = ConstructorParameters<typeof SpeedRunBot>[0];

export function configToOpts(config: Config): Opts {
	const opts: Opts = {
		intents: [],
	};
	if (config.TOKEN) opts.token = config.TOKEN;

	return opts;
}
