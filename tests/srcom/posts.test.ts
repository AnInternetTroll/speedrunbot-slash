import { test, strictEqual } from "../../deps_testing.ts";
import { posts } from "../../src/srcom/posts.ts";
import { MarkupType } from "../../src/srcom/fmt.ts";
import { standardOpts } from "../../src/srcom/utils.ts";

test(
	"Get user posts by username",
	{
		// FIXME: This is broken right now.
		skip: true,
	},
	async () => {
		const res = await posts("7h3", { ...standardOpts, outputType: MarkupType.Plain });
		const expected = `Posts: 7H3
Site Forums: 1
Game Forums: 4
Total: 5`;
		strictEqual(res, expected);
	},
);
