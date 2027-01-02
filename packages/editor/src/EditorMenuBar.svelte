<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import EditorMenu from './EditorMenu.svelte';
    import type { EditorMenu as Menu, EditorMenuItem } from './menu';

    interface Props {
        menus: () => Menu[];
    }

    let { menus }: Props = $props();

    let open = $state<string | null>(null);
    const triggers: Record<string, HTMLButtonElement> = $state({});
    const names = $derived(menus().map(menu => menu.name));
    const openMenu = $derived(open ? menus().find(menu => menu.name === open) : undefined);

    function select(item: EditorMenuItem) {
        open = null;
        item.run?.();
    }

    function dismiss() {
        const name = open;
        open = null;
        if (name) triggers[name]?.focus({ preventScroll: true });
    }

    function neighbour(name: string, direction: -1 | 1) {
        const index = names.indexOf(name);
        return names[(index + direction + names.length) % names.length];
    }

    function step(direction: -1 | 1) {
        if (open) open = neighbour(open, direction);
    }

    function handleBarKeydown(event: KeyboardEvent) {
        const name = Object.keys(triggers).find(key => triggers[key] === document.activeElement);
        if (!name) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            triggers[neighbour(name, event.key === 'ArrowRight' ? 1 : -1)]?.focus({
                preventScroll: true
            });
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            open = name;
        }
    }
</script>

<div
    class="editor-chrome editor-menu-bar flex min-h-9 items-center border-b px-2 py-0.5 text-xs select-none sm:px-3">
    <div
        role="menubar"
        tabindex="-1"
        aria-label="Editor menu"
        onkeydown={handleBarKeydown}
        class="flex min-w-0 scrollbar-none items-center gap-0.5 overflow-x-auto">
        {#each names as name (name)}
            <button
                bind:this={triggers[name]}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={open === name}
                onclick={() => (open = open === name ? null : name)}
                onpointerenter={() => {
                    if (open && open !== name) open = name;
                }}
                class="editor-tab editor-menu-trigger touch-target relative h-7 shrink-0 cursor-pointer rounded-md px-2.5 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:outline-none">
                {name}
            </button>
        {/each}
    </div>
</div>

{#if openMenu && triggers[openMenu.name]}
    {#key openMenu.name}
        <EditorMenu
            anchor={triggers[openMenu.name]}
            label={openMenu.name}
            groups={openMenu.groups}
            onselect={select}
            ondismiss={dismiss}
            onstep={step} />
    {/key}
{/if}
