<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import type { HTMLAttributes } from 'svelte/elements';
    import { sanitizeMdrsHtml } from './sanitizer.svelte';

    interface Props extends HTMLAttributes<HTMLElement> {
        html: string;
        as?: 'div' | 'span';
        sanitize?: boolean;
    }

    let { html, as = 'div', sanitize = false, ...rest }: Props = $props();

    const shown = $derived(sanitize ? sanitizeMdrsHtml(html) : html);
</script>

<svelte:element
    this={as}
    {...rest}>
    {@html shown}
</svelte:element>
