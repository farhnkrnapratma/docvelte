// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { load, sanitizeHtml, type WasmSource } from '@mdrs/mdrs/sanitize';

const sanitizer = $state({ ready: false, failed: false });

export async function loadMdrsSanitizer(source?: WasmSource): Promise<void> {
    try {
        await load(source);
        sanitizer.ready = true;
        sanitizer.failed = false;
    } catch (error) {
        sanitizer.failed = true;
        throw error;
    }
}

export const mdrsSanitizerReady = (): boolean => sanitizer.ready;

export const mdrsSanitizerFailed = (): boolean => sanitizer.failed;

export function sanitizeMdrsHtml(html: string): string {
    if (!sanitizer.ready) return '';
    try {
        return sanitizeHtml(html);
    } catch {
        return '';
    }
}
