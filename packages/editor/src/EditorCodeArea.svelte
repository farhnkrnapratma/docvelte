<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import { tick } from 'svelte';
    import { cn } from '@docvelte/docvelte/ui/utils/cn.ts';
    import { toastStore } from '@docvelte/docvelte/ui/stores/toastStore.svelte.ts';
    import { splitHighlightedHtmlLines } from '@docvelte/docvelte/dom/codeBlocks.ts';
    import { highlightCode } from './highlight';
    import { hoverAt, suggestionsAt, type Suggestion } from './language';
    import EditorAssist from './EditorAssist.svelte';
    import EditorGutter from './EditorGutter.svelte';
    import EditorLines from './EditorLines.svelte';
    import EditorContextMenu from './EditorContextMenu.svelte';
    import { EditHistory } from './history.svelte';
    import type { EditorMenuGroup } from './menu';
    import type { EditorPreferences } from './preferences.svelte';
    import type { ProblemSeverity } from './problems';
    import {
        continueBlock,
        cursorPosition,
        offsetAt,
        placeBlock,
        placeDefine,
        literalFence,
        replaceRange,
        shiftLines,
        toggleLinePrefix,
        wrapSelection,
        type CursorPosition,
        type TextEdit
    } from './textEdits';

    interface Props {
        value?: string;
        language?: string;
        label?: string;
        readonly?: boolean;
        preferences: EditorPreferences;
        theme: 'light' | 'dark';
        placeholder: string;
        minHeight: string;
        cursor?: CursorPosition;
        problemLines?: Map<number, ProblemSeverity>;
        id?: string;
        history?: EditHistory;
        contextMenu?: () => EditorMenuGroup[];
        onblur?: () => void;
    }

    let {
        value = $bindable(''),
        language = 'mdrs',
        label = 'Markdown content',
        readonly = false,
        preferences,
        theme,
        placeholder,
        minHeight,
        cursor = $bindable({ line: 1, column: 1 }),
        problemLines = new Map(),
        id,
        history = new EditHistory(),
        contextMenu,
        onblur
    }: Props = $props();

    const PROBLEM_LINE_NUMBER = { error: 'text-fg-danger', warning: 'text-fg-warning' } as const;

    function lineNumberClass(line: number) {
        const problem = problemLines.get(line);
        if (problem) return cn('font-medium', PROBLEM_LINE_NUMBER[problem]);
        return cursor.line === line ?
                'editor-line-number-active font-medium'
            :   'editor-gutter-muted';
    }

    let textarea = $state<HTMLTextAreaElement | null>(null);
    let pre = $state<HTMLPreElement | null>(null);
    let suggestions = $state<Suggestion[]>([]);
    let selected = $state(0);
    let info = $state('');
    let scroll = $state({ top: 0, left: 0 });
    let infoTimer: ReturnType<typeof setTimeout> | undefined;
    let menu = $state<{ x: number; y: number } | null>(null);
    let known = value;

    $effect.pre(() => {
        if (value === known) return;
        known = value;
        if (value !== textarea?.value) history.clear();
    });

    const TRIGGERS = new Set([':', '$', '{', '.']);
    const assistId = $props.id();
    const assisted = $derived(language === 'mdrs' && !readonly);
    const caretStyle = $derived(
        `top: calc(${cursor.line} * 1.5rem - ${scroll.top}px); left: calc(${cursor.column - 1}ch + 0.5rem - ${scroll.left}px);`
    );

    function suggest() {
        if (!textarea || !assisted) return;
        suggestions = suggestionsAt(value || '', cursorPosition(value || '', textarea.selectionStart));
        selected = 0;
        info = '';
    }

    function closeAssist() {
        suggestions = [];
        info = '';
        clearTimeout(infoTimer);
    }

    function accept(suggestion: Suggestion) {
        const text = value || '';
        closeAssist();
        applyEdit(
            {
                value: text.slice(0, suggestion.from) + suggestion.text + text.slice(suggestion.to),
                selectionStart: suggestion.cursor,
                selectionEnd: suggestion.cursor
            },
            true
        );
    }

    function explain() {
        clearTimeout(infoTimer);
        if (suggestions.length || !assisted) return;
        const text = value || '';
        const position = cursor;
        infoTimer = setTimeout(() => {
            info = hoverAt(text, position);
        }, 300);
    }

    function handleAssistKey(event: KeyboardEvent) {
        if (event.key === ' ' && event.ctrlKey) {
            event.preventDefault();
            suggest();
            return true;
        }
        if (event.key === 'Escape' && (suggestions.length || info)) {
            event.preventDefault();
            closeAssist();
            return true;
        }
        if (!suggestions.length) return false;
        const moves: Record<string, number> = {
            ArrowDown: (selected + 1) % suggestions.length,
            ArrowUp: (selected - 1 + suggestions.length) % suggestions.length
        };
        if (event.key in moves) {
            event.preventDefault();
            selected = moves[event.key];
            return true;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
            event.preventDefault();
            accept(suggestions[selected]);
            return true;
        }
        return false;
    }

    const lineCount = $derived(
        (value || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').length
    );
    const gutterWidth = $derived(
        preferences.showLineNumbers ?
            `calc(${Math.max(2, String(lineCount).length)}ch + 1.25rem)`
        :   '0px'
    );
    const highlightedLines = $derived(splitHighlightedHtmlLines(highlightCode(value || '', language)));

    function syncScroll() {
        if (!textarea || !pre) return;
        pre.scrollTop = textarea.scrollTop;
        pre.scrollLeft = textarea.scrollLeft;
        scroll = { top: textarea.scrollTop, left: textarea.scrollLeft };
    }

    function updateCursor() {
        if (!textarea) return;
        cursor = cursorPosition(value || '', textarea.selectionStart);
        explain();
    }

    function snapshot(): TextEdit {
        return {
            value: value || '',
            selectionStart: textarea?.selectionStart ?? 0,
            selectionEnd: textarea?.selectionEnd ?? 0
        };
    }

    function applyEdit(edit: TextEdit, focus = false) {
        history.record(snapshot());
        show(edit, focus);
    }

    function show(edit: TextEdit, focus: boolean) {
        known = edit.value;
        value = edit.value;
        tick().then(() => {
            if (!textarea) return;
            if (focus) textarea.focus();
            textarea.selectionStart = edit.selectionStart;
            textarea.selectionEnd = edit.selectionEnd;
            syncScroll();
            updateCursor();
        });
    }

    export function insert(prefix: string, suffix = '') {
        if (!textarea) return;
        applyEdit(
            wrapSelection(
                value || '',
                textarea.selectionStart,
                textarea.selectionEnd,
                prefix,
                suffix
            ),
            true
        );
    }

    export function insertBlock(opening: string, closing = '') {
        if (!textarea) return;
        applyEdit(
            placeBlock(value || '', textarea.selectionStart, textarea.selectionEnd, opening, closing),
            true
        );
    }

    export function insertLiteral() {
        if (!textarea) return;
        const { selectionStart, selectionEnd } = textarea;
        const fence = literalFence((value || '').substring(selectionStart, selectionEnd));
        applyEdit(
            placeBlock(value || '', selectionStart, selectionEnd, `${fence}literal\n`, `\n${fence}`),
            true
        );
    }

    export function insertDefine() {
        if (!textarea) return;
        applyEdit(placeDefine(value || ''), true);
    }

    export function prefixLines(prefix: string) {
        if (!textarea) return;
        applyEdit(
            toggleLinePrefix(value || '', textarea.selectionStart, textarea.selectionEnd, prefix),
            true
        );
    }

    export function focus() {
        textarea?.focus();
    }

    export function undo() {
        const previous = history.undo(snapshot());
        if (previous) show(previous, true);
    }

    export function redo() {
        const next = history.redo(snapshot());
        if (next) show(next, true);
    }

    async function copySelection(cut: boolean) {
        if (!textarea) return;
        const { selectionStart, selectionEnd } = textarea;
        const text = (value || '').substring(selectionStart, selectionEnd);
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            toastStore.error('The browser blocked clipboard access. Use the keyboard shortcut.');
            return;
        }
        if (cut) applyEdit(replaceRange(value || '', selectionStart, selectionEnd, ''), true);
        else textarea.focus({ preventScroll: true });
    }

    export function cut() {
        void copySelection(true);
    }

    export function copy() {
        void copySelection(false);
    }

    export function hasSelection() {
        return Boolean(textarea && textarea.selectionStart !== textarea.selectionEnd);
    }

    export async function paste() {
        if (!textarea) return;
        let text: string;
        try {
            text = await navigator.clipboard.readText();
        } catch {
            toastStore.error('The browser blocked clipboard access. Use the keyboard shortcut.');
            return;
        }
        applyEdit(replaceRange(value || '', textarea.selectionStart, textarea.selectionEnd, text), true);
    }

    export function selectAll() {
        textarea?.focus({ preventScroll: true });
        textarea?.select();
        updateCursor();
    }

    function openMenu(event: MouseEvent) {
        if (event.shiftKey || !textarea || !contextMenu) return;
        event.preventDefault();
        menu = { x: event.clientX, y: event.clientY };
    }

    function closeMenu() {
        menu = null;
        textarea?.focus({ preventScroll: true });
    }

    export function goTo(position: CursorPosition) {
        if (!textarea) return;
        const offset = offsetAt(value || '', position);
        textarea.focus({ preventScroll: true });
        textarea.setSelectionRange(offset, offset);
        updateCursor();
        pre?.querySelectorAll('.editor-code-line')[position.line - 1]?.scrollIntoView({
            block: 'center'
        });
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (readonly || handleAssistKey(event)) return;
        const target = event.currentTarget as HTMLTextAreaElement;
        if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
            const { selectionStart, selectionEnd } = target;
            const multiline = (value || '').substring(selectionStart, selectionEnd).includes('\n');
            if (event.shiftKey && !multiline) return;
            event.preventDefault();
            applyEdit(
                multiline ?
                    shiftLines(
                        value || '',
                        selectionStart,
                        selectionEnd,
                        preferences.indent,
                        event.shiftKey
                    )
                :   replaceRange(value || '', selectionStart, selectionEnd, preferences.indent)
            );
            return;
        }
        if (
            assisted
            && event.key === 'Enter'
            && !event.shiftKey
            && !event.altKey
            && !event.ctrlKey
            && !event.metaKey
        ) {
            const edit = continueBlock(value || '', target.selectionStart, target.selectionEnd);
            if (!edit) return;
            event.preventDefault();
            applyEdit(edit);
        }
    }

    function handleBeforeInput(event: InputEvent) {
        if (event.inputType === 'historyUndo' || event.inputType === 'historyRedo') {
            event.preventDefault();
            if (event.inputType === 'historyUndo') undo();
            else redo();
            return;
        }
        const typing =
            (event.inputType === 'insertText' && !/\s/.test(event.data ?? ''))
            || event.inputType.startsWith('deleteContent');
        history.record(snapshot(), typing ? event.inputType : '');
    }

    function handleInput(event: Event) {
        syncScroll();
        updateCursor();
        const typed = (event as InputEvent).data ?? '';
        if (suggestions.length || TRIGGERS.has(typed.slice(-1))) suggest();
    }

    function handleBlur() {
        closeAssist();
        onblur?.();
    }
</script>

{#snippet input(className: string, paddingLeft?: string)}
    <textarea
        bind:this={textarea}
        id={id ?? `${assistId}-input`}
        aria-label={label}
        aria-autocomplete={assisted ? 'list' : undefined}
        {readonly}
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        aria-controls={suggestions.length ? `${assistId}-list` : undefined}
        aria-activedescendant={suggestions.length ? `${assistId}-${selected}` : undefined}
        {placeholder}
        bind:value
        onscroll={syncScroll}
        onbeforeinput={handleBeforeInput}
        oninput={handleInput}
        onpointerdown={() => history.breakMerge()}
        oncontextmenu={openMenu}
        onclick={updateCursor}
        onkeyup={updateCursor}
        onfocus={updateCursor}
        onblur={handleBlur}
        onkeydown={handleKeyDown}
        class={className}
        style:padding-left={paddingLeft}></textarea>
    <EditorAssist
        id={assistId}
        {suggestions}
        {selected}
        {info}
        style={caretStyle}
        onaccept={accept} />
{/snippet}


{#if preferences.lineWrapMode === 'none'}
    <div
        class="editor-lines relative flex min-h-full w-full flex-row font-mono"
        style:min-height={minHeight || undefined}
        style:--editor-tab-size={preferences.indentSize}
        style:--editor-gutter-width={gutterWidth}>
        {#if preferences.showLineNumbers}
            <EditorGutter
                {lineCount}
                {lineNumberClass} />
        {/if}
        <div
            class="relative grid min-h-full min-w-0 flex-1 overflow-hidden [grid-template-areas:'editor']">
            <EditorLines
                bind:pre
                lines={highlightedLines}
                {language}
                activeLine={cursor.line}
                wrap={false}
                {lineNumberClass}
                {theme} />

            {@render input("editor-textarea m-0! box-border! h-full! min-h-full! w-full! resize-none! overflow-x-auto! overflow-y-hidden! border-0! bg-transparent! pt-0! pr-5! pb-5! pl-2! break-normal! wrap-normal! [word-break:normal]! whitespace-pre! text-transparent caret-fg outline-hidden! [grid-area:editor] placeholder:text-fg-muted/60 focus:border-transparent! focus:shadow-none! focus:ring-0 focus:outline-none focus-visible:border-transparent! focus-visible:shadow-none! focus-visible:ring-0! focus-visible:outline-hidden!")}
        </div>
    </div>
{:else}
    <div
        class="editor-lines relative flex min-h-full w-full flex-col font-mono"
        style:min-height={minHeight || undefined}
        style:--editor-tab-size={preferences.indentSize}
        style:--editor-gutter-width={gutterWidth}>
        {#if preferences.showLineNumbers}
            <div
                class="editor-gutter-track pointer-events-none absolute inset-y-0 left-0 z-10 box-border border-r font-mono text-xs"
                style:width="var(--editor-gutter-width)"
                style:min-width="var(--editor-gutter-width)"
                style:max-width="var(--editor-gutter-width)"
                aria-hidden="true">
            </div>
        {/if}
        <div class="relative grid min-h-full w-full flex-1 [grid-template-areas:'editor']">
            <EditorLines
                bind:pre
                lines={highlightedLines}
                {language}
                activeLine={cursor.line}
                wrap
                showLineNumbers={preferences.showLineNumbers}
                {lineNumberClass}
                {theme} />

            {@render input(
                "editor-textarea m-0! box-border! h-full! min-h-full! w-full! resize-none! overflow-hidden! border-0! bg-transparent! pt-0! pr-5! pb-5! break-normal! wrap-break-word! whitespace-pre-wrap! text-transparent caret-fg outline-hidden! [grid-area:editor] placeholder:text-fg-muted/60 focus:border-transparent! focus:shadow-none! focus:ring-0 focus:outline-none focus-visible:border-transparent! focus-visible:shadow-none! focus-visible:ring-0! focus-visible:outline-hidden!",
                preferences.showLineNumbers ? 'calc(var(--editor-gutter-width) + 0.5rem)' : '0.5rem'
            )}
        </div>
    </div>
{/if}

{#if menu && textarea}
    <EditorContextMenu
        x={menu.x}
        y={menu.y}
        source={textarea}
        groups={contextMenu?.() ?? []}
        onclose={closeMenu} />
{/if}
