// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, describe, expect, test } from 'bun:test';
import { flushSync, mount, unmount } from 'svelte';
import MdrsHtml from '../packages/docvelte/src/dom/MdrsHtml.svelte';
import {
    loadMdrsSanitizer,
    mdrsSanitizerFailed,
    mdrsSanitizerReady,
    sanitizeMdrsHtml
} from '../packages/docvelte/src/dom/sanitizer.svelte.ts';
import { loadMdrsEngine } from '../packages/docvelte/src/dom/engine.ts';

const mounted: object[] = [];
const payload =
    '<p>Hi <b onclick="steal()">there</b></p><script>steal()</script><img src=x onerror="steal()">';
const wasm = () =>
    Bun.file(Bun.fileURLToPath(import.meta.resolve('@mdrs/mdrs/sanitize/wasm'))).arrayBuffer();

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
});

const markup = (host: HTMLElement) => host.innerHTML.replaceAll('<!---->', '');

function render(props: Record<string, unknown>) {
    const target = document.createElement('div');
    document.body.append(target);
    mounted.push(mount(MdrsHtml as never, { target, props: props as never }));
    flushSync();
    return target.firstElementChild as HTMLElement;
}

describe('MdrsHtml sanitizing', () => {
    test('renders the given HTML as is by default', () => {
        const host = render({ html: '<p class="mdrs-p">Rendered <em>in Rust</em></p>' });
        expect(host.tagName).toBe('DIV');
        expect(markup(host)).toBe('<p class="mdrs-p">Rendered <em>in Rust</em></p>');
        expect(render({ html: '<b>x</b>', as: 'span' }).tagName).toBe('SPAN');
    });

    test('shows nothing before the sanitizer loads, then the sanitized HTML', async () => {
        expect(mdrsSanitizerReady()).toBe(false);
        expect(sanitizeMdrsHtml(payload)).toBe('');
        const host = render({ html: payload, sanitize: true });
        expect(markup(host)).toBe('');

        await expect(loadMdrsSanitizer(new Uint8Array([0, 1, 2]))).rejects.toThrow();
        expect(mdrsSanitizerFailed()).toBe(true);
        expect(mdrsSanitizerReady()).toBe(false);
        flushSync();
        expect(markup(host)).toBe('');

        await loadMdrsSanitizer(await wasm());
        flushSync();
        expect(mdrsSanitizerReady()).toBe(true);
        expect(mdrsSanitizerFailed()).toBe(false);
        expect(host.querySelector('p b')?.textContent).toBe('there');
    });

    test('drops script, event handlers and other XSS payloads', () => {
        const host = render({ html: payload, sanitize: true });
        expect(host.textContent).toContain('Hi there');
        expect(host.querySelector('script')).toBeNull();
        expect(host.innerHTML).not.toContain('onclick');
        expect(host.innerHTML).not.toContain('onerror');
        expect(host.innerHTML).not.toContain('steal');
        expect(render({ html: payload }).querySelector('script')).not.toBeNull();
    });

    test('returns nothing when sanitizing throws', () => {
        expect(sanitizeMdrsHtml(undefined as unknown as string)).toBe('');
    });
});

test('loadMdrsEngine loads the renderer module', async () => {
    const bytes = await Bun.file(
        Bun.fileURLToPath(import.meta.resolve('@mdrs/mdrs/wasm'))
    ).arrayBuffer();
    await loadMdrsEngine(bytes);
    const { renderMarkdown } = await import('@mdrs/mdrs/lazy');
    expect(renderMarkdown('*hi*')).toContain('<em>hi</em>');
});
