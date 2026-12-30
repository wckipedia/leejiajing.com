import { Bodies, Body, Composite, Engine, Sleeping } from 'matter-js';

const step = 1000 / 60;
const idleTime = 6000;

export function dropLetters(characters: HTMLElement[], finish: () => void) {
	const engine = Engine.create({ enableSleeping: true });
	const layer = document.createElement('div');
	layer.className = 'gravity-layer';
	layer.setAttribute('aria-hidden', 'true');

	const width = document.documentElement.clientWidth;
	const fontSize = getComputedStyle(characters[0]).fontSize;
	const inset = parseFloat(fontSize) * 0.075;
	const height = window.innerHeight;
	const top = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
	const wall = { isStatic: true };
	Composite.add(engine.world, [
		Bodies.rectangle(width / 2, height + 50 - inset, width + 200, 100, wall),
		Bodies.rectangle(width / 2, top - 50, width + 200, 100, wall),
		Bodies.rectangle(-50 + inset, height / 2, 100, height, wall),
		Bodies.rectangle(width + 50 - inset, height / 2, 100, height, wall)
	]);

	layer.style.fontSize = fontSize;
	const letters = characters.map((character) => {
		const rect = character.getBoundingClientRect();
		const glyph = character.textContent!.trim();
		const node = document.createElement('span');
		if (character.firstElementChild) {
			node.style.color = character.style.color;
			node.append(character.firstElementChild.cloneNode(true));
		} else {
			node.textContent = glyph;
		}
		layer.append(node);
		const x = rect.left + rect.width / 2;
		const y = rect.top + rect.height / 2;
		// Lowercase bowls sit below the centre of the line box.
		const offset = rect.height * (glyph === 'g' ? 0.22 : /^[ea]$/.test(glyph) ? 0.12 : 0);
		const body = Bodies.rectangle(
			x,
			y + offset,
			rect.width,
			glyph ? rect.height * (/^[ea]$/.test(glyph) ? 0.63 : 0.82) : rect.height,
			{
				restitution: 0.49,
				friction: 0.55,
				chamfer: { radius: Math.min(rect.width, rect.height) * 0.14 }
			}
		);
		Body.setVelocity(body, { x: (Math.random() - 0.5) * 5, y: -Math.random() * 4 });
		Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.09);
		Composite.add(engine.world, body);
		node.style.left = rect.left + 'px';
		node.style.top = rect.top + 'px';
		node.style.width = rect.width + 'px';
		node.style.height = rect.height + 'px';
		node.style.transformOrigin = `50% ${rect.height / 2 + offset}px`;
		return { node, body, x, y: y + offset };
	});
	document.body.append(layer);

	let drag: { id: number; body: Matter.Body; x: number; y: number } | undefined;
	let deadline = performance.now() + idleTime;
	let frame = 0;
	let previous = performance.now();
	let elapsed = 0;

	for (const { node, body } of letters) {
		node.onpointerdown = (event) => {
			if (drag || event.button !== 0) return;
			Sleeping.set(body, false);
			node.setPointerCapture(event.pointerId);
			drag = { id: event.pointerId, body, x: body.position.x, y: body.position.y };
		};
		node.onpointermove = (event) => {
			if (drag?.id !== event.pointerId) return;
			drag.x = event.clientX;
			drag.y = event.clientY;
		};
		node.onlostpointercapture = () => {
			drag = undefined;
			deadline = performance.now() + idleTime;
		};
	}

	function tick(now: number) {
		if (!drag && now >= deadline) {
			layer.inert = true;
			const returns = letters.map(({ node }, index) =>
				node.animate([{ transform: node.style.transform }, { transform: 'none' }], {
					duration: 650,
					delay: index * 22,
					easing: 'cubic-bezier(.22,1,.36,1)',
					fill: 'forwards'
				})
			);
			returns.at(-1)!.onfinish = finish;
			return;
		}

		elapsed += Math.min(now - previous, 50);
		previous = now;
		while (elapsed >= step) {
			if (drag) {
				const { body, x, y } = drag;
				const dx = x - body.position.x;
				const dy = y - body.position.y;
				const gain = Math.min(0.35, 25 / Math.max(1, Math.hypot(dx, dy)));
				Body.setVelocity(body, { x: dx * gain, y: dy * gain });
				Body.setAngularVelocity(body, body.angularVelocity * 0.7);
			}
			Engine.update(engine, step);
			elapsed -= step;
		}
		for (const { node, body, x, y } of letters) {
			node.style.transform = `translate(${body.position.x - x}px, ${body.position.y - y}px) rotate(${body.angle}rad)`;
		}
		frame = requestAnimationFrame(tick);
	}
	frame = requestAnimationFrame(tick);

	return () => {
		cancelAnimationFrame(frame);
		layer.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
		layer.remove();
		Engine.clear(engine);
	};
}
