// Guards the follow rules of StickToBottom: right after a press, growth of the
// content stays put (the reader expanded something), while growth of an element
// passed to followSizeOf - the chat form expanding on the reader's click - is
// still followed, so the latest message stays in view above it.

import { createStickToBottom } from '#lib/hooks/use-stick-to-bottom.svelte.ts';
import { afterEach, describe, expect, it } from 'vitest';

let cleanup: (() => void)[] = [];

afterEach(() => {
	cleanup.forEach((fn) => fn());
	cleanup = [];
});

function setup() {
	const container = document.createElement('div');
	const content = document.createElement('div');
	const form = document.createElement('div');

	container.style.cssText = 'height: 200px; overflow-y: auto;';
	content.style.height = '600px';
	form.style.height = '50px';
	container.append(content, form);
	document.body.append(container);

	const stick = createStickToBottom();

	stick.attach(container, content);
	stick.scrollToBottom();
	// as the container's scroll handler does, so a later move up reads as the reader's
	stick.handleScroll();
	cleanup.push(() => {
		stick.detach();
		container.remove();
	});

	return { container, content, form, stick };
}

function press(container: HTMLElement) {
	container.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
}

/** A finger dragging the page down, which scrolls it up. */
function swipeDown(container: HTMLElement) {
	for (const [type, clientY] of [
		['touchstart', 100],
		['touchmove', 140]
	] as const) {
		const touch = new Touch({ clientX: 100, clientY, identifier: 1, target: container });

		container.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: [touch] }));
	}
}

async function resizeObserved() {
	// ResizeObserver reports in the next rendering steps
	await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function distanceFromBottom(el: HTMLElement) {
	return el.scrollHeight - el.clientHeight - el.scrollTop;
}

describe('StickToBottom', () => {
	it('keeps the viewport when the content grows right after a press', async () => {
		const { container, content } = setup();

		press(container);
		content.style.height = '900px';
		await resizeObserved();

		expect(distanceFromBottom(container)).toBeGreaterThan(200);
	});

	it('follows a followed element growing right after a press', async () => {
		const { container, form, stick } = setup();

		cleanup.push(stick.followSizeOf(form));
		await resizeObserved();

		press(container);
		form.style.height = '350px';
		await resizeObserved();

		expect(distanceFromBottom(container)).toBeLessThanOrEqual(1);
	});

	it('keeps following when changing content moves the viewport up', async () => {
		const { container, content, stick } = setup();

		content.style.height = '900px';
		await resizeObserved();
		stick.handleScroll();

		// a block collapses and the next one grows the page before the scroll event
		content.style.height = '600px';
		expect(distanceFromBottom(container)).toBe(0);
		content.style.height = '1000px';
		stick.handleScroll();
		expect(stick.stick).toBe(true);

		await resizeObserved();
		expect(distanceFromBottom(container)).toBeLessThanOrEqual(1);
	});

	it('returns to the bottom when changing content ends at the height it had', async () => {
		const { container, content, stick } = setup();

		content.style.height = '900px';
		await resizeObserved();
		stick.handleScroll();

		content.style.height = '600px';
		expect(distanceFromBottom(container)).toBe(0);
		content.style.height = '900px';
		stick.handleScroll();
		await resizeObserved();
		await resizeObserved();

		expect(stick.stick).toBe(true);
		expect(distanceFromBottom(container)).toBeLessThanOrEqual(1);
	});

	it.each([
		['a swipe', (el: HTMLElement) => swipeDown(el)],
		['the wheel', (el: HTMLElement) => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -10 }))],
		[
			'a key',
			(el: HTMLElement) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp' }))
		]
	])('lets go on %s while the content changes', async (_, input) => {
		const { container, content, stick } = setup();

		content.style.height = '900px';
		await resizeObserved();
		stick.handleScroll();

		input(container);
		container.scrollTop -= 10;
		stick.handleScroll();

		expect(stick.stick).toBe(false);
	});

	it('lets go on a run of moves up while the content changes', async () => {
		const { container, content, stick } = setup();

		content.style.height = '900px';
		await resizeObserved();
		stick.handleScroll();

		for (let i = 0; i < 3; i++) {
			container.scrollTop -= 40;
			stick.handleScroll();
		}

		expect(stick.stick).toBe(false);
	});

	it('follows again once asked for the bottom right after a swipe', async () => {
		const { container, content, stick } = setup();

		content.style.height = '900px';
		await resizeObserved();
		stick.handleScroll();

		swipeDown(container);
		container.scrollTop -= 400;
		stick.handleScroll();
		stick.scrollToBottom();
		stick.handleScroll();

		content.style.height = '600px';
		expect(distanceFromBottom(container)).toBe(0);
		content.style.height = '1000px';
		stick.handleScroll();
		await resizeObserved();

		expect(stick.stick).toBe(true);
		expect(distanceFromBottom(container)).toBeLessThanOrEqual(1);
	});

	it('leaves a reader who scrolled away where they are', async () => {
		const { container, form, stick } = setup();

		cleanup.push(stick.followSizeOf(form));
		container.scrollTop = 0;
		stick.handleScroll();
		form.style.height = '350px';
		await resizeObserved();

		expect(container.scrollTop).toBe(0);
	});
});
