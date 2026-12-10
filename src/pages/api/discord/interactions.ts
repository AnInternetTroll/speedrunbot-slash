import { STATUS_CODE } from "../../../../deps_server.ts";
import { client } from "../../../client.ts";

export default (req: Request): Promise<Response> | Response => {
	if (req.method !== "POST") {
		return Response.json(
			{
				message: "Bad method",
			},
			{
				status: STATUS_CODE.NotFound,
			},
		);
	}
	// oxlint-disable no-async-promise-executor
	return new Promise(async (res) => {
		const interaction = await client.verifyFetchEvent({
			respondWith: res,
			// @ts-expect-error Mismatch between harmony type and node types. This is probably fine
			// >Property 'duplex' is missing in type 'Request' but required in type 'import("undici@5.29.0/types/fetch").Request
			request: req,
		});
		if (interaction === false) {
			return res(new Response(null, { status: STATUS_CODE.Unauthorized }));
		}
		if (interaction.type === 1) return interaction.respond({ type: 1 });
		// oxlint-disable no-underscore-dangle
		await client._process(interaction);
	});
};
