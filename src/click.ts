import type { EditorView } from "@codemirror/view";
import { MarkdownView, TFile } from "obsidian";
import type MultistateCheckboxesPlugin from "./main";
import { computeNextTask, parseCheckboxLine } from "./commands/cycle";

// ─── Ротация чекбокса по клику ──────────────────────────────────────────

export function registerClickHandler(plugin: MultistateCheckboxesPlugin): void {
	const doc = plugin.app.workspace.containerEl.ownerDocument;

	// Obsidian вешает нативный toggle на mousedown (в Live Preview), поэтому
	// перехватываем именно его, а trailing click глушим, чтобы браузер не
	// перевернул состояние обратно.
	plugin.registerDomEvent(
		doc,
		"mousedown",
		(evt: MouseEvent) => onCheckboxMousedown(plugin, evt),
		{ capture: true },
	);
	plugin.registerDomEvent(
		doc,
		"click",
		(evt: MouseEvent) => onCheckboxClickSuppress(plugin, evt),
		{ capture: true },
	);
}

function checkboxFromEvent(evt: MouseEvent): HTMLInputElement | null {
	const target = evt.target;
	if (!(target instanceof HTMLInputElement)) return null;
	if (!target.classList.contains("task-list-item-checkbox")) return null;
	return target;
}

function onCheckboxMousedown(
	plugin: MultistateCheckboxesPlugin,
	evt: MouseEvent,
) {
	if (plugin.settings.clickBehavior !== "cycle") return;
	if (evt.button !== 0) return;
	const checkbox = checkboxFromEvent(evt);
	if (!checkbox) return;
	evt.preventDefault();
	evt.stopImmediatePropagation();
	cycleAtCheckbox(plugin, checkbox, 1);
}

function onCheckboxClickSuppress(
	plugin: MultistateCheckboxesPlugin,
	evt: MouseEvent,
) {
	if (plugin.settings.clickBehavior !== "cycle") return;
	if (evt.button !== 0) return;
	if (!checkboxFromEvent(evt)) return;
	evt.preventDefault();
	evt.stopImmediatePropagation();
}

function viewFromElement(
	plugin: MultistateCheckboxesPlugin,
	el: HTMLElement,
): MarkdownView | null {
	let found: MarkdownView | null = null;
	plugin.app.workspace.iterateAllLeaves((leaf) => {
		if (found) return;
		const view = leaf.view;
		if (view instanceof MarkdownView && view.containerEl.contains(el)) {
			found = view;
		}
	});
	return found;
}

function cycleAtCheckbox(
	plugin: MultistateCheckboxesPlugin,
	checkbox: HTMLInputElement,
	direction: 1 | -1,
) {
	const view = viewFromElement(plugin, checkbox);
	if (!view) return;
	if (view.getMode() === "source") {
		cycleAtCheckboxInEditor(plugin, view, checkbox, direction);
	} else {
		cycleAtCheckboxInPreview(plugin, view, checkbox, direction);
	}
}

/** Live Preview: позицию берём из CodeMirror и пишем через editor. */
function cycleAtCheckboxInEditor(
	plugin: MultistateCheckboxesPlugin,
	view: MarkdownView,
	checkbox: HTMLInputElement,
	direction: 1 | -1,
) {
	// cm — недокументированное, но стабильное поле CodeMirror EditorView.
	const editorView = (view.editor as unknown as { cm: EditorView }).cm;
	let pos: number;
	try {
		pos = editorView.posAtDOM(checkbox);
	} catch {
		return;
	}
	const line = editorView.state.doc.lineAt(pos).number - 1;
	const lineText = view.editor.getLine(line);
	const parsed = parseCheckboxLine(lineText);
	if (!parsed) return;
	const nextTask = computeNextTask(plugin, parsed.currentTask, direction);
	if (nextTask === null || nextTask === parsed.currentTask) return;
	const newLine =
		lineText.substring(0, parsed.ch) +
		nextTask +
		lineText.substring(parsed.ch + 1);
	view.editor.setLine(line, newLine);
}

/** Reading: считаем порядковый номер чекбокса и переписываем N-й в файле. */
function cycleAtCheckboxInPreview(
	plugin: MultistateCheckboxesPlugin,
	view: MarkdownView,
	checkbox: HTMLInputElement,
	direction: 1 | -1,
) {
	const file = view.file;
	if (!file) return;
	const container = checkbox.closest(
		".markdown-preview-view, .markdown-reading-view",
	);
	if (!container) return;
	const checkboxes = Array.from(
		container.querySelectorAll<HTMLInputElement>(
			"input.task-list-item-checkbox",
		),
	);
	const idx = checkboxes.indexOf(checkbox);
	if (idx === -1) return;
	void cycleNthCheckbox(plugin, file, idx, direction);
}

async function cycleNthCheckbox(
	plugin: MultistateCheckboxesPlugin,
	file: TFile,
	idx: number,
	direction: 1 | -1,
) {
	await plugin.app.vault.process(file, (content) => {
		const lines = content.split("\n");
		let count = 0;
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			if (line === undefined) continue;
			const parsed = parseCheckboxLine(line);
			if (!parsed) continue;
			if (count === idx) {
				const nextTask = computeNextTask(
					plugin,
					parsed.currentTask,
					direction,
				);
				if (nextTask === null || nextTask === parsed.currentTask) {
					return content;
				}
				lines[i] =
					line.substring(0, parsed.ch) +
					nextTask +
					line.substring(parsed.ch + 1);
				return lines.join("\n");
			}
			count++;
		}
		return content;
	});
}
