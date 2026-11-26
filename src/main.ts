import { Plugin } from "obsidian";
import type { MultistateCheckboxesSettings } from "./types";
import {
	ALL_STATES,
	defaultStateSettings,
	makeDefaultSettings,
	DEFAULT_CYCLE_ORDER,
} from "./states";
import MultistateCheckboxesSettingTab from "./settings";
import { registerCycleCommands } from "./commands/cycle";
import { registerClickHandler } from "./click";

export default class MultistateCheckboxesPlugin extends Plugin {
	settings!: MultistateCheckboxesSettings;

	async onload() {
		await this.loadSettings();

		this.addSettingTab(
			new MultistateCheckboxesSettingTab(this.app, this),
		);

		registerCycleCommands(this);
		registerClickHandler(this);
	}

	// ─── Настройки ───────────────────────────────────────────────────────────

	async loadSettings() {
		const data = await this.loadData() as Partial<MultistateCheckboxesSettings> | null;
		if (data?.states) {
			// Миграция: добавляем отсутствующие состояния
			for (const s of ALL_STATES) {
				if (!data.states[s.task]) {
					data.states[s.task] = defaultStateSettings(s.task);
				}
			}
			if (!data.cycleOrder) {
				data.cycleOrder = DEFAULT_CYCLE_ORDER;
			}
			if (data.clickBehavior === undefined) {
				data.clickBehavior = "native";
			}
			this.settings = data as MultistateCheckboxesSettings;
		} else {
			this.settings = makeDefaultSettings();
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
