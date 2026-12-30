import { bindings, defineConfig, triggers } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "arc-outbox-drain-cron",
		compatibilityDate: "2026-05-29",
		entrypoint: "src/index.ts",
		workersDev: true,
		previewUrls: false,
		triggers: [
			triggers.scheduled({
				schedule: "*/5 * * * *",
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
			DRAIN_TIMEOUT_MS: bindings.text("90000"),
		},
	},
});
