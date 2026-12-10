export interface Config {
	TOKEN?: string;
	CLIENT_SECRET?: string;
	TEST_SERVER?: string;
	PUBLIC_KEY?: string;
}

export const config = {
	TOKEN: process?.env?.TOKEN,
	CLIENT_SECRET: process?.env?.CLIENT_SECRET,
	TEST_SERVER: process?.env?.TEST_SERVER,
	PUBLIC_KEY: process?.env?.PUBLIC_KEY,
} as Config;
