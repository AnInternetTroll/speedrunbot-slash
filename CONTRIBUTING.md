# Setup

```sh
. # General files, not code.
├── README.md
└── src # Where all the code goes
	├── client.ts # Discord bot
	└── srcom # Where speedrun.com commands go
		├── slash_commands.ts # Commands definitons and a `ApplicationCommandsModule` to be loaded by `client.ts` or `deploy.ts`
		├── types.d.ts # Types of the REST API of speedrun.com
		├── utils.ts # General utilities, such as `SRC_API` or functions used in other commands
```

If you want to add a new website support just make a new folder in `src` with a
preferred abbreviation of the site, such as `srcom` or `mkr` or `halo`.

It is strongly preferred that commands can be executed outside of the context of
a discord bot, such as `./src/srcom/whois.ts aninternettroll`.

It is strongly preferred that commands don't use any `node` APIs, as most
commands could be executed in the context of a browser.

# Running the code

Before running the bot you must first make a `.env` file in the root of the
project and put in the following

```sh
TOKEN="YOUR BOT'S DISCORD TOKEN"
TEST_SERVER="12345" # Optional discord guild/server ID
# For the website part
CLIENT_SECRET="abcd"
PUBLIC_KEY="abcd"
```

To run the discord bot development mode use the following command

```sh
pnpm start
# Or if on unix
./mod.ts
```

# Code Styles

This project uses the formatting rules used by default by `oxfmt` with the
exception of tabs instead of spaces. To format your code accordingly you can run
the following command:

```sh
pnpm fmt
```

# Linting rules

`oxlint` is used for linting. It can fix some rules by itself.

```sh
pnpm lint:fix
```

# Testing

Before pushing your code it is recommended to test it to see if everything is
all right. There are a couple of tasks for this

## Formatting

```sh
pnpm fmt:check
```

## Linting

```sh
pnpm lint
```

## Type checking

```sh
pnpm types:check
```

## Tests

```sh
pnpm test
```

## Ci

This is the command ran on the CI pipeline for every PR and push action

```sh
pnpm check
```
