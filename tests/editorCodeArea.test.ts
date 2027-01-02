// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, expect, test } from 'bun:test';
import { flushSync, mount, unmount } from 'svelte';
import { EditorPreferences } from '../packages/editor/src/preferences.svelte.ts';

const load = async (name: string) =>
    ((await import(`../packages/editor/src/${name}.svelte`)) as { default: never }).default;
const EditorCodeArea = await load('EditorCodeArea');
const MarkdownEditor = await load('MarkdownEditor');
const CodeEditor = await load('CodeEditor');

const mounted: object[] = [];

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
    localStorage.clear();
});

function render(component: never, props: Record<string, unknown>) {
    const target = document.createElement('div');
    document.body.append(target);
    mounted.push(mount(component, { target, props: props as never }));
    flushSync();
    return target.querySelector('textarea')!;
}

const area = {
    value: 'one\ntwo',
    language: 'text',
    preferences: new EditorPreferences(),
    theme: 'light',
    placeholder: '',
    minHeight: '10rem'
};

test('the code area works without a cursor or problem lines', () => {
    const textarea = render(EditorCodeArea, area);
    expect(textarea.value).toBe('one\ntwo');
    expect(textarea.id).toEndWith('-input');
    expect(document.querySelector('.editor-line-number-active')?.textContent?.trim()).toBe('1');
});

test('the textarea id can be set on every editor', () => {
    expect(render(EditorCodeArea, { ...area, id: 'area' }).id).toBe('area');
    expect(render(MarkdownEditor, { id: 'markdown-content', render: () => '' }).id).toBe(
        'markdown-content'
    );
    expect(render(CodeEditor, { id: 'code', language: 'ts', label: 'Code' }).id).toBe('code');
});

test('MarkdownEditor previews with the MDRS engine when no render is given', async () => {
    const textarea = render(MarkdownEditor, { value: 'A **rich** page' });
    expect(textarea).not.toBeNull();
    const preview = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find(
        tab => tab.textContent?.trim() === 'Preview'
    );
    preview?.click();
    for (let round = 0; round < 200 && !document.querySelector('strong'); round++) {
        flushSync();
        await new Promise(resolve => setTimeout(resolve, 10));
    }
    expect(document.querySelector('strong')?.textContent).toBe('rich');
});
