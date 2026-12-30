import { bindings, defineConfig, triggers } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars, .dev.vars.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "arc-fx-sync-cron",
		compatibilityDate: "2026-05-29",
		entrypoint: "src/index.ts",
		workersDev: true,
		previewUrls: false,
		triggers: [
			triggers.scheduled({
				schedule: "0 * * * *",
			}),
		],
		observability: {
			logs: {
				enabled: true,
				invocationLogs: true,
				persist: true,
			},
		},
		env: {
			FX_SYNC_TIMEOUT_MS: bindings.text("30000"),
		},
	},
});
