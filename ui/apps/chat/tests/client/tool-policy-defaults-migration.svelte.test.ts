// the default tool policy is for browsers without tool picks of their own

import {
	ALWAYS_ALLOWED_TOOLS_LOCALSTORAGE_KEY,
	DISABLED_TOOL_CATEGORIES_LOCALSTORAGE_KEY,
	DISABLED_TOOL_KEYS_LOCALSTORAGE_KEY
} from '#lib/constants/index.ts';
import { MigrationService } from '#lib/services/migration.service.ts';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SEARCH_CHATS_MIGRATION_ID = 'search-chats-default-disabled-v1';
const MIGRATION_ID = 'tool-policy-defaults-v1';
const STORAGE_KEYS = [
	ALWAYS_ALLOWED_TOOLS_LOCALSTORAGE_KEY,
	DISABLED_TOOL_CATEGORIES_LOCALSTORAGE_KEY,
	DISABLED_TOOL_KEYS_LOCALSTORAGE_KEY
];
// persisted contract, so independent literals
const DISABLED = [
	'browser:get_info',
	'browser:read_media',
	'browser:run_javascript',
	'browser:search_chats',
	'server:edit_file',
	'server:exec_shell_command',
	'server:file_glob_search',
	'server:get_info',
	'server:grep_search',
	'server:parallel_send_feedback',
	'server:read_file',
	'server:write_file'
];
const ALWAYS_ALLOWED = [
	'browser:get_datetime',
	'server:parallel_web_fetch',
	'server:parallel_web_search'
];

async function runMigration(id: string) {
	const migration = MigrationService.getMigrations().find((m) => m.id === id);

	if (!migration) throw new Error(`no migration ${id}`);

	await migration.run();
}

function stored(key: string): string[] | null {
	const parsed = JSON.parse(localStorage.getItem(key) ?? 'null');

	return Array.isArray(parsed) ? parsed.sort() : null;
}

function clear() {
	for (const key of STORAGE_KEYS) localStorage.removeItem(key);
}

describe('default tool policy migration', () => {
	beforeEach(clear);
	afterEach(clear);

	it('runs after the search_chats migration', () => {
		const ids = MigrationService.getMigrations().map((m) => m.id);

		expect(ids.indexOf(MIGRATION_ID)).toBeGreaterThan(ids.indexOf(SEARCH_CHATS_MIGRATION_ID));
	});

	it('applies on a fresh install', async () => {
		await runMigration(SEARCH_CHATS_MIGRATION_ID);
		await runMigration(MIGRATION_ID);

		expect(stored(DISABLED_TOOL_KEYS_LOCALSTORAGE_KEY)).toEqual(DISABLED);
		expect(stored(ALWAYS_ALLOWED_TOOLS_LOCALSTORAGE_KEY)).toEqual(ALWAYS_ALLOWED);
		expect(stored(DISABLED_TOOL_CATEGORIES_LOCALSTORAGE_KEY)).toBeNull();
	});

	it.each([
		[
			'a tool turned off',
			DISABLED_TOOL_KEYS_LOCALSTORAGE_KEY,
			['browser:search_chats', 'server:read_file']
		],
		['every tool turned on', DISABLED_TOOL_KEYS_LOCALSTORAGE_KEY, []],
		['a category turned off', DISABLED_TOOL_CATEGORIES_LOCALSTORAGE_KEY, ['server']],
		['a tool always allowed', ALWAYS_ALLOWED_TOOLS_LOCALSTORAGE_KEY, ['server:read_file']]
	])('leaves the browser alone with %s', async (_, key, value) => {
		await runMigration(SEARCH_CHATS_MIGRATION_ID);
		localStorage.setItem(key, JSON.stringify(value));

		const before = STORAGE_KEYS.map((k) => localStorage.getItem(k));

		await runMigration(MIGRATION_ID);

		expect(STORAGE_KEYS.map((k) => localStorage.getItem(k))).toEqual(before);
	});
});
