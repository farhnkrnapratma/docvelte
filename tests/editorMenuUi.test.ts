// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { flushSync, mount, tick, unmount } from 'svelte';
import { toastStore } from '../packages/docvelte/src/ui/stores/toastStore.svelte.ts';
import { reactiveProps } from './reactiveProps.svelte.ts';

const MarkdownEditor = (
    (await import('../packages/editor/src/MarkdownEditor.svelte')) as { default: never }
).default;

const mounted: object[] = [];
const nativeClick = HTMLInputElement.prototype.click;
let clicked: string[] = [];
let clipboard = '';
let clipboardFails = false;

const settle = async () => {
    for (let round = 0; round < 3; round++) {
        flushSync();
        await tick();
        await new Promise(resolve => setTimeout(resolve, 0));
    }
    flushSync();
};

beforeEach(() => {
    clicked = [];
    clipboard = '';
    clipboardFails = false;
    HTMLInputElement.prototype.click = function click(this: HTMLInputElement) {
        clicked.push(this.name);
    };
    Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
            writeText: async (text: string) => {
                if (clipboardFails) throw new Error('denied');
                clipboard = text;
            },
            readText: async () => {
                if (clipboardFails) throw new Error('denied');
                return clipboard;
            }
        }
    });
});

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
    localStorage.clear();
    HTMLInputElement.prototype.click = nativeClick;
});

function render(extra: Record<string, unknown> = {}) {
    const props = reactiveProps({
        value: 'hello world',
        render: (source: string) => `<p>${source}</p>`,
        ...extra
    });
    const target = document.createElement('div');
    document.body.append(target);
    mounted.push(mount(MarkdownEditor, { target, props: props as never }));
    flushSync();
    const area = () => target.querySelector('textarea')!;
    const select = (start: number, end = start) => area().setSelectionRange(start, end);
    const key = (node: Element, init: KeyboardEventInit) => {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
        node.dispatchEvent(event);
        flushSync();
        return event;
    };
    const input = async (inputType: string, value: string, data: string | null = null) => {
        const before = new InputEvent('beforeinput', {
            inputType,
            data,
            bubbles: true,
            cancelable: true
        });
        area().dispatchEvent(before);
        if (before.defaultPrevented) return settle();
        area().value = value;
        area().setSelectionRange(value.length, value.length);
        area().dispatchEvent(new InputEvent('input', { inputType, data, bubbles: true }));
        await settle();
    };
    return { props, target, area, select, key, input };
}

const triggers = () => [
    ...document.querySelectorAll<HTMLButtonElement>('[role="menubar"] [role="menuitem"]')
];
const trigger = (name: string) => triggers().find(button => button.textContent?.trim() === name)!;
const menus = () => [...document.querySelectorAll<HTMLElement>('[data-editor-menu]')];
const item = (label: string, menu = menus().at(-1)) =>
    [...(menu?.querySelectorAll<HTMLButtonElement>(':scope > [role^="menuitem"]') ?? [])].find(
        button => button.querySelector('span.flex-1')?.textContent === label
    )!;

async function choose(menu: string, label: string) {
    trigger(menu).click();
    await settle();
    item(label).click();
    await settle();
}

function upload(name: string, files: File[]) {
    const node = document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    Object.defineProperty(node, 'files', { configurable: true, value: files });
    node.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('MarkdownEditor menus', () => {
    test('has no menu bar or context menu unless asked', async () => {
        const { area } = render();
        expect(document.querySelector('[role="menubar"]')).toBeNull();
        const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
        area().dispatchEvent(event);
        await settle();
        expect(event.defaultPrevented).toBe(false);
        expect(menus()).toEqual([]);
    });

    test('the menu bar runs formatting and block commands', async () => {
        const { area, select } = render({ menu: true });
        expect(triggers().map(button => button.textContent?.trim())).toEqual([
            'Edit',
            'Format',
            'Paragraph',
            'Insert',
            'Blocks',
            'View'
        ]);
        select(0, 5);
        await choose('Format', 'Bold');
        expect(area().value).toBe('**hello** world');
        expect(menus()).toEqual([]);
        await choose('Paragraph', 'Blockquote');
        expect(area().value).toBe('> **hello** world');
        await choose('Insert', 'Horizontal rule');
        expect(area().value).toContain('---');
        await choose('Blocks', 'Variables');
        expect(area().value).toContain('define');
        await choose('Blocks', 'Literal');
        expect(area().value).toContain(':::literal');
        await choose('Edit', 'Undo');
        expect(area().value).not.toContain(':::literal');
        await choose('Edit', 'Redo');
        expect(area().value).toContain(':::literal');
    });

    test('the menu bar moves with the arrow keys, pointer and Escape', async () => {
        const { key } = render({ menu: true });
        const bar = document.querySelector('[role="menubar"]')!;
        key(bar, { key: 'ArrowRight' });
        trigger('Edit').focus();
        key(bar, { key: 'ArrowRight' });
        expect(document.activeElement).toBe(trigger('Format'));
        key(bar, { key: 'ArrowLeft' });
        key(bar, { key: 'ArrowLeft' });
        expect(document.activeElement).toBe(trigger('View'));
        key(bar, { key: 'Enter' });
        key(bar, { key: 'ArrowDown' });
        await settle();
        expect(menus()[0].getAttribute('aria-label')).toBe('View');

        const surface = menus()[0];
        const enabled = () => [
            ...surface.querySelectorAll<HTMLElement>(':scope > [role^="menuitem"]:not(:disabled)')
        ];
        expect(document.activeElement).toBe(enabled()[0]);
        key(surface, { key: 'ArrowDown' });
        expect(document.activeElement).toBe(enabled()[1]);
        key(surface, { key: 'ArrowUp' });
        key(surface, { key: 'ArrowUp' });
        expect(document.activeElement).toBe(enabled()[enabled().length - 1]);
        key(surface, { key: 'Home' });
        expect(document.activeElement).toBe(enabled()[0]);
        key(surface, { key: 'End' });
        key(surface, { key: 'x' });
        key(surface, { key: 'ArrowRight' });
        await settle();
        expect(menus().map(menu => menu.getAttribute('aria-label'))).toEqual([
            'View',
            'Indentation'
        ]);
        key(menus()[1], { key: 'ArrowLeft' });
        await settle();
        key(surface, { key: 'Home' });
        key(surface, { key: 'ArrowRight' });
        await settle();
        expect(menus()[0].getAttribute('aria-label')).toBe('Edit');
        key(menus()[0], { key: 'ArrowLeft' });
        await settle();
        expect(menus()[0].getAttribute('aria-label')).toBe('View');

        trigger('Format').dispatchEvent(new PointerEvent('pointerenter'));
        await settle();
        expect(menus()[0].getAttribute('aria-label')).toBe('Format');
        trigger('Format').dispatchEvent(new PointerEvent('pointerenter'));
        key(menus()[0], { key: 'Escape' });
        await settle();
        expect(menus()).toEqual([]);
        expect(document.activeElement).toBe(trigger('Format'));
        trigger('Insert').dispatchEvent(new PointerEvent('pointerenter'));
        await settle();
        expect(menus()).toEqual([]);

        trigger('Insert').click();
        await settle();
        key(menus()[0], { key: 'Tab' });
        await settle();
        expect(menus()).toEqual([]);
        trigger('Insert').click();
        trigger('Insert').click();
        await settle();
        expect(menus()).toEqual([]);
    });

    test('submenus open with the pointer and the keyboard and close back to their item', async () => {
        const { key } = render({ menu: true });
        trigger('View').click();
        await settle();
        const view = menus()[0];
        item('Indentation', view).dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
        await settle();
        expect(menus().length).toBe(2);
        item('Indentation', view).dispatchEvent(new PointerEvent('pointermove', { bubbles: true }));
        item('Line numbers', view).dispatchEvent(
            new PointerEvent('pointermove', { bubbles: true })
        );
        await settle();
        expect(menus().length).toBe(1);

        item('Indentation', view).focus();
        key(view, { key: 'ArrowRight' });
        await settle();
        const indentation = menus()[1];
        expect(document.activeElement).toBe(item('Spaces', indentation));
        item('Tabs', indentation).click();
        await settle();
        const sizes = menus()[2];
        expect(sizes.getAttribute('aria-label')).toBe('Tabs');
        expect(item('4 columns wide', sizes).getAttribute('role')).toBe('menuitemradio');
        key(sizes, { key: 'ArrowLeft' });
        await settle();
        expect(menus().length).toBe(2);
        expect(document.activeElement).toBe(item('Tabs', indentation));
        item('Tabs', indentation).click();
        await settle();
        item('4 columns wide').click();
        await settle();
        expect(menus()).toEqual([]);
        expect(localStorage.getItem('markdown_editor_preferences') ?? '').toContain(
            '"indentMode":"tabs"'
        );
    });

    test('a click outside or a resize closes the menu', async () => {
        render({ menu: true });
        trigger('Edit').click();
        await settle();
        menus()[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        trigger('Edit').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        trigger('Format').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        await settle();
        expect(menus().length).toBe(1);
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        await settle();
        expect(menus()).toEqual([]);
        trigger('Edit').click();
        await settle();
        window.dispatchEvent(new Event('resize'));
        await settle();
        expect(menus()).toEqual([]);
    });

    test('menu shortcuts work only with the menu bar and skip disabled items', async () => {
        const plain = render();
        plain.select(0, 5);
        plain.key(plain.area(), { code: 'KeyB', key: 'b', ctrlKey: true });
        await settle();
        expect(plain.area().value).toBe('hello world');

        const { area, select, key } = render({ menu: true });
        select(0, 5);
        expect(key(area(), { code: 'KeyB', key: 'b' }).defaultPrevented).toBe(false);
        expect(
            key(area(), { code: 'KeyB', key: 'b', ctrlKey: true, isComposing: true })
                .defaultPrevented
        ).toBe(false);
        expect(key(area(), { code: 'KeyZ', key: 'z', ctrlKey: true }).defaultPrevented).toBe(true);
        expect(key(area(), { code: 'KeyJ', key: 'j', ctrlKey: true }).defaultPrevented).toBe(false);
        key(area(), { code: 'KeyB', key: 'b', ctrlKey: true });
        await settle();
        expect(area().value).toBe('**hello** world');
        key(area(), { code: 'Enter', key: 'Enter', ctrlKey: true, altKey: true });
        await settle();
        expect(triggers().map(button => button.textContent?.trim())).toEqual(['View']);
    });

    test('File imports and Insert uploads go through hidden file inputs', async () => {
        const imported: string[] = [];
        const uploads: string[] = [];
        const { area, select } = render({
            menu: true,
            autosaveKey: 'draft',
            onImport: (file: File) => imported.push(file.name),
            onImageUpload: async (file: File) => {
                uploads.push(file.name);
                if (file.name === 'broken.png') throw new Error('offline');
                return file.name === 'none.png' ? null : `/media/${file.name}`;
            },
            onVideoUpload: async (file: File) => `/media/${file.name}`
        });
        expect(triggers()[0].textContent?.trim()).toBe('File');
        await choose('File', 'Import file…');
        await choose('Insert', 'Image');
        await choose('Insert', 'Video');
        expect(clicked).toEqual(['markdown-import', 'image-upload', 'video-upload']);
        expect(
            document.querySelector<HTMLInputElement>('input[name="markdown-import"]')?.accept
        ).toBe('.md,.mdrs,.markdown,text/markdown');

        upload('markdown-import', [new File(['# Hi'], 'notes.mdrs')]);
        upload('markdown-import', []);
        expect(imported).toEqual(['notes.mdrs']);

        select(0, 0);
        upload('image-upload', [new File(['x'], 'sunset_HDR.png')]);
        await settle();
        expect(area().value).toStartWith('![Sunset HDR](/media/sunset_HDR.png "Sunset HDR")');
        upload('image-upload', [new File(['x'], 'none.png')]);
        upload('image-upload', [new File(['x'], 'broken.png')]);
        upload('image-upload', []);
        await settle();
        expect(uploads).toEqual(['sunset_HDR.png', 'none.png', 'broken.png']);
        upload('video-upload', [new File(['x'], 'clip.webm')]);
        await settle();
        expect(area().value).toContain('(/media/clip.webm "Clip")\n');

        await choose('File', 'Autosave');
        expect(
            document.querySelector('.editor-status-bar svg[viewBox="0 0 106 106"]')
        ).not.toBeNull();
    });

    test('Insert falls back to Markdown when there is no upload handler', async () => {
        const { area, select } = render({ menu: true });
        select(11);
        await choose('Insert', 'Image');
        expect(area().value).toBe('hello world![](url)');
        await choose('Insert', 'Video');
        expect(area().value).toContain('![Video]()');
        upload('image-upload', [new File(['x'], 'a.png')]);
        await settle();
        expect(clicked).toEqual([]);
    });
});

describe('editor context menu and clipboard', () => {
    test('right-click opens the editor actions, which follow the textarea', async () => {
        const { area, select, key } = render({ contextMenu: true });
        const shifted = new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            shiftKey: true
        });
        area().dispatchEvent(shifted);
        expect(shifted.defaultPrevented).toBe(false);

        select(0, 5);
        const event = new MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: 40,
            clientY: 30
        });
        area().dispatchEvent(event);
        await settle();
        expect(event.defaultPrevented).toBe(true);
        const menu = menus()[0];
        expect(menu.getAttribute('aria-label')).toBe('Editor actions');
        window.dispatchEvent(new Event('scroll'));
        const anchor = document.querySelector<HTMLElement>('span.fixed.size-0')!;
        expect(anchor.style.left).toBe('40px');
        item('Copy', menu).click();
        await settle();
        expect(clipboard).toBe('hello');
        expect(menus()).toEqual([]);

        area().dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        await settle();
        key(menus()[0], { key: 'Escape' });
        await settle();
        expect(menus()).toEqual([]);
        expect(document.activeElement).toBe(area());
    });

    test('cut, copy, paste and select all use the clipboard and report a blocked one', async () => {
        const { area, select } = render({ contextMenu: true });
        const run = async (label: string) => {
            area().dispatchEvent(
                new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
            );
            await settle();
            item(label).click();
            await settle();
        };
        select(6, 11);
        await run('Cut');
        expect(clipboard).toBe('world');
        expect(area().value).toBe('hello ');
        select(0);
        await run('Paste');
        expect(area().value).toBe('worldhello ');
        await run('Select all');
        expect([area().selectionStart, area().selectionEnd]).toEqual([0, 11]);
        select(3);
        await run('Paste');
        expect(area().value).toBe('worworldldhello ');

        clipboardFails = true;
        select(0, 3);
        await run('Copy');
        await run('Paste');
        expect(area().value).toBe('worworldldhello ');
        expect(toastStore.message).toContain('The browser blocked clipboard access');
    });
});

describe('editor undo history', () => {
    test('browser undo and redo walk typing, toolbar edits and Tab', async () => {
        const { area, select, key, input } = render({ value: 'one\ntwo' });
        await input('insertText', 'one\ntwo!', '!');
        await input('insertText', 'one\ntwo! ', ' ');
        await input('deleteContentBackward', 'one\ntwo!');
        select(0, 7);
        key(area(), { key: 'Tab' });
        await settle();
        expect(area().value).toBe('    one\n    two!');
        key(area(), { key: 'Tab', shiftKey: true });
        await settle();
        expect(area().value).toBe('one\ntwo!');
        select(1);
        expect(key(area(), { key: 'Tab', shiftKey: true }).defaultPrevented).toBe(false);
        expect(key(area(), { key: 'Tab', ctrlKey: true }).defaultPrevented).toBe(false);

        await input('historyUndo', '');
        expect(area().value).toBe('    one\n    two!');
        await input('historyUndo', '');
        await input('historyUndo', '');
        expect(area().value).toBe('one\ntwo! ');
        await input('historyRedo', '');
        expect(area().value).toBe('one\ntwo!');
        area().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    });

    test('a new value from outside forgets the history', async () => {
        const { props, area, input } = render();
        await input('insertText', 'hello world!', '!');
        props.value = 'fresh';
        await settle();
        expect(area().value).toBe('fresh');
        await input('historyUndo', '');
        expect(area().value).toBe('fresh');
    });
});
