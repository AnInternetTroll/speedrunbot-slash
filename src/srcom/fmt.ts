import { bold as boldTerminal } from "../../deps_general.ts";

export const MarkupType = {
	Browser: "browser",
	Markdown: "markdown",
	Object: "object",
	Plain: "plain",
	Terminal: "terminal",
} as const;
export type MarkupType = (typeof MarkupType)[keyof typeof MarkupType];

export const MARKUP: MarkupType =
	typeof globalThis?.process?.env === "undefined"
		? MarkupType.Browser
		: process.env.NO_COLOR
			? MarkupType.Plain
			: MarkupType.Markdown;

export const markupTypes = [
	MarkupType.Browser,
	MarkupType.Markdown,
	MarkupType.Object,
	MarkupType.Plain,
	MarkupType.Terminal,
];

export function stringToMarkup(s: string | null): MarkupType | undefined {
	if (typeof s === "string") {
		switch (s.toLowerCase()) {
			case "browser":
				return MarkupType.Browser;
			case "markdown":
				return MarkupType.Markdown;
			case "object":
				return MarkupType.Object;
			case "plain":
				return MarkupType.Plain;
			case "terminal":
				return MarkupType.Terminal;
		}
	}
	return undefined;
}

export function isMarkupType(type: unknown): type is MarkupType {
	return (
		typeof type === "string" &&
		// @ts-expect-error we check the type here
		markupTypes.includes(type)
	);
}

export class Format {
	markup: MarkupType;
	constructor(markup: MarkupType) {
		this.markup = markup;
	}
	bold(string: string, markupOpt: MarkupType = MarkupType.Plain): string {
		switch (this.markup || markupOpt) {
			case MarkupType.Browser:
				return `<b>${string}</b>`;
			case MarkupType.Markdown:
				return `**${string}**`;
			case MarkupType.Terminal:
				return boldTerminal(string);
			default:
				return string;
		}
	}

	link(
		link?: string,
		name: string | null = null,
		markupOpt: MarkupType = MarkupType.Plain,
	): string {
		switch (this.markup || markupOpt) {
			case MarkupType.Markdown:
				if (name && link) return `[${name}](${link})`;
			/* falls through */
			default:
				return link || name || "";
		}
	}
}
