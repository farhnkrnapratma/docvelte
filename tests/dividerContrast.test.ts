// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
    BUILTIN_SCHEMES,
    contrastRatio,
    schemeRoles
} from '../packages/docvelte/src/ui/colorSchemes.ts';

const NON_TEXT_CONTRAST = 3;
const shell = readFileSync(
    join(import.meta.dir, '../packages/docvelte/src/ui/layout/PlaygroundShell.svelte'),
    'utf8'
);
const separator = shell.match(/role="separator"[\s\S]*?class="([^"]+)"/)?.[1].split(/\s+/) ?? [];

test('the divider draws its line and grip in a text color, not a border color', () => {
    const colors = separator.filter(name => /^text-/.test(name) && !name.startsWith('text-['));
    expect(colors).toEqual(['text-fg-muted']);
    for (const state of ['hover:', 'focus-visible:', 'data-dragging:'])
        expect(separator).toContain(`${state}text-fg`);
});

test('the divider reaches 3:1 against the page at rest and when used, in every scheme', () => {
    for (const scheme of BUILTIN_SCHEMES) {
        const roles = schemeRoles(scheme.palette);
        for (const role of ['fg-muted', 'fg'] as const)
            expect(contrastRatio(roles[role], scheme.palette.base00)).toBeGreaterThanOrEqual(
                NON_TEXT_CONTRAST
            );
    }
});
