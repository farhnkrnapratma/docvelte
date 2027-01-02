// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, test } from 'bun:test';
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const editor = join(root, 'packages/editor');
const manifest = JSON.parse(readFileSync(join(editor, 'package.json'), 'utf8'));

test('the editor takes @docvelte/docvelte as a peer so apps load one copy of its stores', () => {
    expect(manifest.dependencies['@docvelte/docvelte']).toBeUndefined();
    expect(manifest.peerDependencies['@docvelte/docvelte']).toBe('workspace:^');
    expect(manifest.devDependencies['@docvelte/docvelte']).toBe('workspace:^');
});

test('editor and dom reach the ui stores through the same file', () => {
    const store = 'stores/themeStore.svelte.ts';
    const fromEditor = realpathSync(Bun.resolveSync(`@docvelte/docvelte/ui/${store}`, editor));
    expect(fromEditor).toBe(realpathSync(join(root, 'packages/docvelte/src/ui', store)));
    for (const file of readdirSync(join(editor, 'src')))
        expect(readFileSync(join(editor, 'src', file), 'utf8')).not.toMatch(
            /from '\.\.\/\.\.\/docvelte|from '[^']*packages\/docvelte/
        );
});
