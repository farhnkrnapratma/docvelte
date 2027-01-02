// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, describe, expect, test } from 'bun:test';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const probes: string[] = [];

function lint(part: 'ui' | 'dom', source: string) {
    const file = join(
        root,
        `packages/docvelte/src/${part}/zz-architecture-probe-${process.pid}.ts`
    );
    probes.push(file);
    writeFileSync(file, `${source}\nexport const probe = value;\n`);
    const run = Bun.spawnSync([join(root, 'node_modules/.bin/biome'), 'lint', file], { cwd: root });
    return { code: run.exitCode, output: run.stdout.toString() + run.stderr.toString() };
}

afterEach(() => {
    for (const file of probes.splice(0)) rmSync(file, { force: true });
});

describe('the architecture boundary inside @docvelte/docvelte', () => {
    test.each([
        "import { value } from '../dom/codeBlocks.ts';",
        "import { value } from '@docvelte/docvelte/dom';",
        "import { value } from '@docvelte/docvelte';",
        "import { value } from '@mdrs/mdrs';",
        "import { value } from '$app/state';"
    ])('the ui part rejects %s', source => {
        const { code, output } = lint('ui', source);
        expect(code).not.toBe(0);
        expect(output).toContain('The ui part of @docvelte/docvelte is the design system');
    });

    test('the ui part accepts its own modules', () => {
        expect(lint('ui', "import { cn as value } from './utils/cn.ts';").code).toBe(0);
    });

    test('the dom part rejects the editor', () => {
        const { code, output } = lint('dom', "import { value } from '@docvelte/editor';");
        expect(code).not.toBe(0);
        expect(output).toContain('@docvelte/docvelte/dom is the browser side of MDRS');
    });

    test('the dom part may use the ui part', () => {
        expect(lint('dom', "import { cn as value } from '../ui/utils/cn.ts';").code).toBe(0);
    });
});
