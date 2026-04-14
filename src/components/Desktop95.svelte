<script lang="ts">
	import { onMount } from 'svelte';
	type DesktopIcon = {
		name: string;
		emoji: string;
		href: string;
	};

	const desktopIcons: DesktopIcon[] = [
		{ name: 'My Computer', emoji: '🖥️', href: '/about/' },
		{ name: 'My Documents', emoji: '📁', href: '/blog/' },
		{ name: 'The Net', emoji: '🌐', href: 'https://windows93.net/' },
		{ name: 'Recycle Bin', emoji: '🗑️', href: '/' }
	];

	let startOpen = $state(false);
	let clock = $state('');

	function updateClock() {
		clock = new Intl.DateTimeFormat('en-US', {
			hour: 'numeric',
			minute: '2-digit'
		}).format(new Date());
	}

	onMount(() => {
		updateClock();
		const timer = setInterval(updateClock, 1000);
		return () => clearInterval(timer);
	});
</script>

<main class="relative h-screen w-full overflow-hidden bg-[#008080] text-[#111]">
	<div class="pointer-events-none absolute inset-0 opacity-20">
		<div class="h-full w-full bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.4)_1px,transparent_0)] bg-[size:20px_20px]"></div>
	</div>

	<section class="relative flex h-[calc(100%-40px)] gap-6 p-6">
		<div class="grid w-[95px] auto-rows-min gap-4">
			{#each desktopIcons as icon (icon.name)}
				<a
					class="desktop-icon rounded p-1 text-center text-xs text-white no-underline"
					href={icon.href}
					target={icon.href.startsWith('http') ? '_blank' : undefined}
					rel={icon.href.startsWith('http') ? 'noreferrer' : undefined}
				>
					<div class="mx-auto mb-1 flex h-12 w-12 items-center justify-center text-3xl">{icon.emoji}</div>
					<span>{icon.name}</span>
				</a>
			{/each}
		</div>

		<article class="window w-[min(720px,80vw)] self-start">
			<header class="window-titlebar flex items-center justify-between px-2 py-1 text-white">
				<span class="text-sm font-bold">Savepoint 95 - Welcome</span>
				<div class="flex gap-1">
					<button class="window-btn" type="button">_</button>
					<button class="window-btn" type="button">□</button>
					<button class="window-btn" type="button">×</button>
				</div>
			</header>
			<div class="window-body p-4 text-sm leading-relaxed">
				<h1 class="mb-3 text-3xl font-black">SAVEPOINT.EXE</h1>
				<p class="mb-3">
					Booting into a nostalgic web desktop inspired by windows93.net with Astro, Tailwind CSS, and Svelte.
				</p>
				<p class="mb-5">
					Open folders, read logs, and wander around this retro corner of the internet.
				</p>
				<div class="grid gap-2 sm:grid-cols-3">
					<a class="win-btn text-center no-underline" href="/blog/">Read Blog</a>
					<a class="win-btn text-center no-underline" href="/about/">About Me</a>
					<a class="win-btn text-center no-underline" href="https://windows93.net/" target="_blank" rel="noreferrer">Visit windows93.net</a>
				</div>
			</div>
		</article>
	</section>

	<footer class="taskbar absolute inset-x-0 bottom-0 flex h-10 items-center gap-2 px-2">
		<div class="relative">
			<button class={['start-btn', startOpen && 'pressed']} type="button" onclick={() => (startOpen = !startOpen)}>
				<span class="font-black">Start</span>
			</button>
			{#if startOpen}
				<div class="start-menu absolute bottom-11 left-0 w-56 p-1">
					<div class="menu-title px-2 py-1 text-xs text-white">Savepoint 95</div>
					<a class="menu-item block px-3 py-2 no-underline" href="/about/">Profile</a>
					<a class="menu-item block px-3 py-2 no-underline" href="/blog/">Blog Posts</a>
					<a class="menu-item block px-3 py-2 no-underline" href="https://windows93.net/" target="_blank" rel="noreferrer">Windows93</a>
				</div>
			{/if}
		</div>
		<div class="task-window px-3 py-1 text-sm">Welcome.txt</div>
		<div class="clock ml-auto px-3 py-1 text-sm">{clock}</div>
	</footer>
</main>

<style>
	.window,
	.task-window,
	.clock,
	.start-menu,
	.start-btn {
		border-top: 2px solid #f7f7f7;
		border-left: 2px solid #f7f7f7;
		border-right: 2px solid #262626;
		border-bottom: 2px solid #262626;
	}

	.window {
		background: #c0c0c0;
		box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
	}

	.window-titlebar {
		background: linear-gradient(90deg, #000080, #1084d0);
	}

	.window-btn {
		width: 22px;
		height: 22px;
		font-size: 12px;
		font-weight: 700;
		background: #c0c0c0;
		color: #111;
		border-top: 2px solid #f7f7f7;
		border-left: 2px solid #f7f7f7;
		border-right: 2px solid #262626;
		border-bottom: 2px solid #262626;
	}

	.window-body {
		background: #c0c0c0;
	}

	.desktop-icon:hover,
	.desktop-icon:focus-visible {
		background: rgba(10, 24, 130, 0.45);
		outline: 1px dotted #fff;
	}

	.taskbar {
		background: #c0c0c0;
		border-top: 2px solid #f7f7f7;
	}

	.start-btn {
		min-width: 82px;
		padding: 5px 10px;
		background: #c0c0c0;
	}

	.start-btn.pressed {
		border-top: 2px solid #262626;
		border-left: 2px solid #262626;
		border-right: 2px solid #f7f7f7;
		border-bottom: 2px solid #f7f7f7;
	}

	.start-menu {
		background: #c0c0c0;
	}

	.menu-title {
		background: linear-gradient(90deg, #000080, #1084d0);
	}

	.menu-item {
		color: #111;
	}

	.menu-item:hover {
		color: #fff;
		background: #000080;
	}

	.win-btn {
		display: inline-block;
		background: #c0c0c0;
		color: #111;
		padding: 8px 10px;
		border-top: 2px solid #f7f7f7;
		border-left: 2px solid #f7f7f7;
		border-right: 2px solid #262626;
		border-bottom: 2px solid #262626;
	}

	.win-btn:active {
		border-top: 2px solid #262626;
		border-left: 2px solid #262626;
		border-right: 2px solid #f7f7f7;
		border-bottom: 2px solid #f7f7f7;
	}
</style>
