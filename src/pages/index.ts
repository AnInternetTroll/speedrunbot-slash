/** @jsx h */
import { client } from "../client.ts";
import { DISCORD_URL, escapeHtml, renderPage, type Page } from "../utils.ts";

export default () => renderPage(Home());

export function Home(): Page {
	const id = client.id;
	return {
		body: `
		<div>
			<h1>Speedrun.bot</h1>
			<p>
				This is the home page of speedrun.bot
			</p>
			${
				id
					? `
					<a
						href=${escapeHtml(`${DISCORD_URL}/oauth2/authorize?client_id=${id}&scope=applications.commands`)}
					>
						Click here to invite the bot!
					</a>
				`
					: ""
			}
		</div>
	`,
	};
}
