import { BuiltInTool, ToolSource } from '#lib/enums/index.ts';

/** Tools turned off by default, same key format as toolsStore.toolKey. A tool that is not listed is on. */
export const DEFAULT_DISABLED_TOOL_KEYS: string[] = [
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_READ_FILE}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_FILE_GLOB_SEARCH}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_GREP_SEARCH}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_EXEC_SHELL_COMMAND}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_WRITE_FILE}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_EDIT_FILE}`,
	`${ToolSource.SERVER}:${BuiltInTool.SERVER_GET_INFO}`,
	`${ToolSource.SERVER}:parallel_send_feedback`,
	// the browser serves this one when the server does not
	`${ToolSource.BROWSER}:${BuiltInTool.SERVER_GET_INFO}`,
	`${ToolSource.BROWSER}:${BuiltInTool.BROWSER_RUN_JAVASCRIPT}`,
	`${ToolSource.BROWSER}:${BuiltInTool.BROWSER_SEARCH_CHATS}`,
	`${ToolSource.BROWSER}:${BuiltInTool.BROWSER_READ_MEDIA}`
];

/** Tools that run without a prompt by default */
export const DEFAULT_ALWAYS_ALLOWED_TOOL_KEYS: string[] = [
	`${ToolSource.SERVER}:parallel_web_search`,
	`${ToolSource.SERVER}:parallel_web_fetch`,
	`${ToolSource.BROWSER}:${BuiltInTool.BROWSER_GET_DATETIME}`
];
