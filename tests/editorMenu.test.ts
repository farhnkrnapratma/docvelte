// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, describe, expect, test } from 'bun:test';
import {
    ariaKeys,
    comboText,
    contextMenu,
    findShortcut,
    matchesCombo,
    menuBar,
    type EditorCommands,
    type EditorMenuContext,
    type EditorMenuGroup,
    type EditorMenuItem
} from '../packages/editor/src/menu.ts';
import { EditorPreferences } from '../packages/editor/src/preferences.svelte.ts';

const press = (code: string, init: KeyboardEventInit = {}) =>
    new KeyboardEvent('keydown', { code, key: init.key ?? '', ...init });

function context(overrides: Partial<EditorMenuContext> = {}) {
    const calls: string[] = [];
    const log =
        (name: string) =>
        (...args: unknown[]) =>
            calls.push([name, ...args].join(' ').trim());
    const commands: EditorCommands = {
        insert: log('insert'),
        prefixLines: log('prefix'),
        insertBlock: log('block'),
        insertDefine: log('define'),
        insertLiteral: log('literal'),
        undo: log('undo'),
        redo: log('redo'),
        cut: log('cut'),
        copy: log('copy'),
        paste: log('paste'),
        selectAll: log('selectAll'),
        hasSelection: () => true
    };
    const value: EditorMenuContext = {
        commands,
        canUndo: true,
        canRedo: false,
        preferences: new EditorPreferences(),
        mode: 'editor',
        setMode: log('mode'),
        importFile: log('import'),
        showAutosave: true,
        image: log('image'),
        video: log('video'),
        ...overrides
    };
    return { value, calls };
}

function all(groups: EditorMenuGroup[]): EditorMenuItem[] {
    return groups.flatMap(group =>
        group.items.flatMap(item => [item, ...(item.submenu ? all(item.submenu) : [])])
    );
}

afterEach(() => localStorage.clear());

describe('editor menu shortcuts', () => {
    test('matchesCombo checks the modifiers and the physical key', () => {
        expect(matchesCombo(press('KeyB', { ctrlKey: true }), 'Mod+B')).toBe(true);
        expect(matchesCombo(press('KeyB', { metaKey: true }), 'Mod+B')).toBe(true);
        expect(matchesCombo(press('KeyB', { ctrlKey: true, metaKey: true }), 'Mod+B')).toBe(false);
        expect(matchesCombo(press('KeyB'), 'Mod+B')).toBe(false);
        expect(matchesCombo(press('KeyZ', { ctrlKey: true }), 'Mod+Shift+Z')).toBe(false);
        expect(matchesCombo(press('KeyZ', { altKey: true }), 'Alt+Z')).toBe(true);
        expect(matchesCombo(press('KeyZ', { altKey: true, ctrlKey: true }), 'Alt+Z')).toBe(false);
        expect(
            matchesCombo(press('Digit2', { ctrlKey: true, altKey: true, key: '2' }), 'Mod+Alt+2')
        ).toBe(true);
        expect(
            matchesCombo(press('KeyQ', { ctrlKey: true, altKey: true, key: '@' }), 'Mod+Alt+Q')
        ).toBe(false);
        expect(
            matchesCombo(press('Period', { ctrlKey: true, shiftKey: true }), 'Mod+Shift+.')
        ).toBe(true);
        expect(matchesCombo(press('Enter', { ctrlKey: true, altKey: true }), 'Mod+Alt+Enter')).toBe(
            true
        );
    });

    test('findShortcut searches submenus and alternates and skips native items', () => {
        const groups: EditorMenuGroup[] = [
            { items: [{ label: 'Copy', combo: 'Mod+C', native: true }, { label: 'Plain' }] },
            {
                items: [
                    {
                        label: 'More',
                        submenu: [
                            {
                                items: [
                                    { label: 'Redo', combo: 'Mod+Shift+Z', alternates: ['Mod+Y'] }
                                ]
                            }
                        ]
                    },
                    { label: 'Empty', submenu: [{ items: [] }] }
                ]
            }
        ];
        expect(findShortcut(press('KeyY', { ctrlKey: true }), groups)?.label).toBe('Redo');
        expect(findShortcut(press('KeyC', { ctrlKey: true }), groups)).toBeUndefined();
    });

    test('comboText and ariaKeys name the keys for each platform', () => {
        expect(comboText('Mod+Shift+Z', 'mac')).toBe('⇧⌘Z');
        expect(comboText('Mod+Shift+Z', 'windows')).toBe('Ctrl+Shift+Z');
        expect(ariaKeys('Mod+B', 'mac')).toBe('Meta+B');
        expect(ariaKeys('Mod+B', 'linux')).toBe('Control+B');
    });
});

describe('editor menus', () => {
    test('the menu bar lists File, the editing menus and View, and every item runs', () => {
        const { value, calls } = context();
        const menus = menuBar(value);
        expect(menus.map(menu => menu.name)).toEqual([
            'File',
            'Edit',
            'Format',
            'Paragraph',
            'Insert',
            'Blocks',
            'View'
        ]);
        for (const item of all(menus.flatMap(menu => menu.groups))) item.run?.();
        expect(calls).toContain('import');
        expect(calls).toContain('undo');
        expect(calls).toContain('paste');
        expect(calls).toContain('insert ** **');
        expect(calls).toContain('prefix ######');
        expect(calls).toContain('block ```\n \n```');
        expect(calls).toContain('define');
        expect(calls).toContain('literal');
        expect(calls).toContain('image');
        expect(calls).toContain('video');
        expect(calls).toContain('mode preview');
        expect(calls).toContain('mode editor');
        expect(value.preferences.indentMode).toBe('tabs');
        expect(value.preferences.indentSize).toBe(8);
    });

    test('preview mode keeps File and View, and the menus follow the editor state', () => {
        const { value, calls } = context({
            mode: 'preview',
            importFile: undefined,
            showAutosave: false,
            canUndo: false
        });
        expect(menuBar(value).map(menu => menu.name)).toEqual(['View']);
        const view = all(menuBar(value)[0].groups);
        view.find(item => item.label === 'Preview')?.run?.();
        expect(calls).toEqual(['mode editor']);

        const editing = context({ canUndo: false, canRedo: true });
        editing.value.commands.hasSelection = () => false;
        const edit = all(menuBar(editing.value).find(menu => menu.name === 'Edit')!.groups);
        expect(edit.filter(item => item.disabled).map(item => item.label)).toEqual([
            'Undo',
            'Cut',
            'Copy'
        ]);
        expect(menuBar(editing.value).map(menu => menu.name)).toContain('File');
    });

    test('the context menu offers editing, quick formats and the menus as submenus', () => {
        const groups = contextMenu(context().value);
        expect(groups.map(group => group.items.map(item => item.label))).toEqual([
            ['Undo', 'Redo'],
            ['Cut', 'Copy', 'Paste', 'Select all'],
            ['Bold', 'Italic', 'Inline code', 'Link'],
            ['Format', 'Paragraph', 'Insert', 'Blocks']
        ]);
    });
});
