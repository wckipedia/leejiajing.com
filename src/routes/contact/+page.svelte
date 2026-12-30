<script lang="ts">
	import emailjs from '@emailjs/browser';
	import { env } from '$env/dynamic/public';
	import { routeTransition } from '$lib/routeTransition';
	import { getContext, tick } from 'svelte';
	import { blockColours } from '$lib/retro';

	const retro = getContext<{ enabled: boolean }>('retro');
	const heading = 'Start a conversation.';

	const recipientEmail = 'leejiajing76@gmail.com';
	type FieldName = 'name' | 'title' | 'email' | 'message';

	let name = $state('');
	let title = $state('');
	let email = $state('');
	let message = $state('');
	let status = $state<'idle' | 'sending'>('idle');
	let toastMessage = $state('');
	let toastKind = $state<'success' | 'error'>('success');
	let toastLeaving = $state(false);
	let toastTimeout: ReturnType<typeof setTimeout> | undefined;
	let errors = $state<Record<FieldName, string>>({ name: '', title: '', email: '', message: '' });

	const emailJsReady = $derived(
		Boolean(env.PUBLIC_EMAILJS_SERVICE_ID) &&
			Boolean(env.PUBLIC_EMAILJS_TEMPLATE_ID) &&
			Boolean(env.PUBLIC_EMAILJS_PUBLIC_KEY) &&
			env.PUBLIC_EMAILJS_SERVICE_ID !== 'your_service_id'
	);

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;

		if (!validateForm()) {
			await tick();
			form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
			return;
		}

		if (!emailJsReady) {
			showToast('Email could not be sent', 'error');
			return;
		}

		status = 'sending';

		try {
			await emailjs.send(
				env.PUBLIC_EMAILJS_SERVICE_ID!,
				env.PUBLIC_EMAILJS_TEMPLATE_ID!,
				{
					name: name.trim(),
					title: title.trim(),
					email: email.trim(),
					message: message.trim(),
					to_email: recipientEmail
				},
				{ publicKey: env.PUBLIC_EMAILJS_PUBLIC_KEY! }
			);

			status = 'idle';
			name = '';
			title = '';
			email = '';
			message = '';
			showToast('Email sent');
		} catch {
			status = 'idle';
			showToast('Email could not be sent', 'error');
		}
	}

	function validateForm() {
		const trimmedEmail = email.trim();
		errors.name = name.trim() ? '' : 'Enter your name';
		errors.title = title.trim() ? '' : 'Enter your title';
		errors.email = !trimmedEmail
			? 'Enter your email'
			: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
				? ''
				: 'Check the email address';
		errors.message = message.trim() ? '' : 'Write a message';

		return !Object.values(errors).some(Boolean);
	}

	function clearFieldError(field: FieldName) {
		errors[field] = '';
	}

	function showToast(message: string, kind: 'success' | 'error' = 'success') {
		toastMessage = message;
		toastKind = kind;
		toastLeaving = false;
		clearTimeout(toastTimeout);
		toastTimeout = setTimeout(() => {
			toastLeaving = true;
			toastTimeout = setTimeout(() => {
				toastMessage = '';
				toastLeaving = false;
			}, 220);
		}, 1980);
	}

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(recipientEmail);
		} catch {
			const copyTarget = document.createElement('textarea');
			copyTarget.value = recipientEmail;
			copyTarget.setAttribute('readonly', '');
			copyTarget.style.position = 'fixed';
			copyTarget.style.opacity = '0';
			document.body.append(copyTarget);
			copyTarget.select();
			document.execCommand('copy');
			copyTarget.remove();
		}

		showToast('Email copied to clipboard');
	}

</script>

<svelte:head>
	<title>Contact | Lee Jia Jing</title>
	<meta
		name="description"
		content="Contact Lee Jia Jing about software engineering opportunities and projects."
	/>
	<link rel="canonical" href="https://leejiajing.com/contact" />
</svelte:head>

<section class="contact-page" aria-labelledby="contact-title">
	<div class="contact-page__intro">
		<a class="text-link" href="/" use:routeTransition={{ href: '/', direction: 'to-home' }}>
			Back home
		</a>
		<h1 id="contact-title" aria-label={heading}>
			{#if retro.enabled}
				{#each heading.split(' ') as word, index}
					{#if index > 0}{' '}{/if}<span class="word" aria-hidden="true">
						{#each [...word] as letter, position}
							{@const i = heading.indexOf(` ${word}`) + 1 + position}
							<span class="coin" style:--i={i} style:--shine={blockColours[i % blockColours.length]}>{letter}</span>
						{/each}
					</span>
				{/each}
			{:else}
				{heading}
			{/if}
		</h1>
		<p>
			Use the form or email
			<button class="copy-email-button" type="button" onclick={copyEmail}>{recipientEmail}</button>.
		</p>
	</div>

	<form class="contact-form" onsubmit={handleSubmit} novalidate>
		<div class="form-field">
			<label for="contact-name">Your name</label>
			<input
				id="contact-name"
				name="name"
				type="text"
				required
				autocomplete="name"
				bind:value={name}
				oninput={() => clearFieldError('name')}
				aria-invalid={Boolean(errors.name)}
				aria-describedby={errors.name ? 'contact-name-error' : undefined}
				disabled={status === 'sending'}
			/>
			{#if errors.name}
				<p class="field-error" id="contact-name-error">{errors.name}</p>
			{/if}
		</div>

		<div class="form-field">
			<label for="contact-title-field">Your title</label>
			<input
				id="contact-title-field"
				name="title"
				type="text"
				required
				autocomplete="organization-title"
				bind:value={title}
				oninput={() => clearFieldError('title')}
				aria-invalid={Boolean(errors.title)}
				aria-describedby={errors.title ? 'contact-title-error' : undefined}
				disabled={status === 'sending'}
			/>
			{#if errors.title}
				<p class="field-error" id="contact-title-error">{errors.title}</p>
			{/if}
		</div>

		<div class="form-field form-field--wide">
			<label for="contact-email">Your email</label>
			<input
				id="contact-email"
				name="email"
				type="email"
				required
				autocomplete="email"
				bind:value={email}
				oninput={() => clearFieldError('email')}
				aria-invalid={Boolean(errors.email)}
				aria-describedby={errors.email ? 'contact-email-error' : undefined}
				disabled={status === 'sending'}
			/>
			{#if errors.email}
				<p class="field-error" id="contact-email-error">{errors.email}</p>
			{/if}
		</div>

		<div class="form-field form-field--wide">
			<label for="contact-message">Your message</label>
			<textarea
				id="contact-message"
				name="message"
				required
				rows="7"
				bind:value={message}
				oninput={() => clearFieldError('message')}
				aria-invalid={Boolean(errors.message)}
				aria-describedby={errors.message ? 'contact-message-error' : undefined}
				disabled={status === 'sending'}
			></textarea>
			{#if errors.message}
				<p class="field-error" id="contact-message-error">{errors.message}</p>
			{/if}
		</div>

		<div class="contact-form__footer">
			<button type="submit" disabled={status === 'sending'}>
				{status === 'sending' ? 'Sending' : 'Send message'}
			</button>
		</div>

	</form>

	{#if toastMessage}
		<p
			class:contact-toast--leaving={toastLeaving}
			class:contact-toast--error={toastKind === 'error'}
			class="contact-toast"
			role={toastKind === 'error' ? 'alert' : 'status'}
		>
			{toastMessage}
		</p>
	{/if}
</section>

<style>
	.word { white-space: nowrap; }

	/* Keep the longest word together in the narrow desktop column. */
	:global(.retro) .contact-page__intro { container-type: inline-size; }
	:global(.retro) .contact-page__intro h1 { font-size: min(7.5cqw, clamp(1.25rem, 2.9vw, 2.75rem)); }

	@media (prefers-reduced-motion: no-preference) {
		.coin {
			display: inline-block;
			animation: coin-flip 540ms cubic-bezier(.25, .8, .4, 1) calc(300ms + var(--i) * 48ms);
		}

		:global(.retro) .contact-page__intro > p {
			animation: colour-split 520ms steps(6) 950ms;
		}
	}

	@keyframes coin-flip {
		0% { transform: translateY(0) rotateY(0); }
		45% {
			transform: translateY(-.45em) rotateY(180deg);
			color: var(--shine);
			text-shadow: 0 3px var(--edge);
		}
		80% { transform: translateY(.05em) rotateY(360deg); }
		100% { transform: translateY(0) rotateY(360deg); }
	}

	@keyframes colour-split {
		0%, 100% { text-shadow: none; }
		35% { text-shadow: -3px 0 var(--pink), 3px 0 var(--mint); }
		65% { text-shadow: 1px 0 var(--pink), -1px 0 var(--mint); }
	}

	:global(.retro) .form-field {
		--accent: var(--mint);
		--start: 350ms;
	}
	:global(.retro) .form-field:nth-child(2) { --accent: var(--pink); --start: 490ms; }
	:global(.retro) .form-field:nth-child(3) { --accent: #70afff; --start: 630ms; }
	:global(.retro) .form-field:nth-child(4) { --accent: var(--gold); --start: 770ms; }

	:global(.retro) .form-field label {
		display: flex;
		align-items: center;
		gap: .65rem;
	}

	:global(.retro) .form-field label::before {
		content: '';
		width: .8rem;
		height: .8rem;
		background: var(--accent);
		border: 2px solid var(--edge);
		box-shadow: 2px 2px var(--edge);
	}

	:global(.retro) .form-field:focus-within label::before {
		background: var(--foreground);
		border: 0;
		box-shadow: none;
		clip-path: polygon(0 0, 40% 0, 40% 20%, 70% 20%, 70% 40%, 100% 40%, 100% 60%, 70% 60%, 70% 80%, 40% 80%, 40% 100%, 0 100%);
	}

	:global(.retro) .contact-form .form-field :is(input, textarea):focus {
		/* Forced colours can replace the shadow with a system focus ring. */
		outline: 2px solid transparent;
		box-shadow: 7px 7px var(--accent);
	}

	:global(.retro) .contact-form .form-field [aria-invalid='true'] {
		--accent: var(--error);
		border-color: var(--error);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(.retro) .form-field :is(input, textarea) {
			animation: power-on 540ms steps(9) var(--start) backwards;
		}

		/* Never hide a field once the visitor starts interacting with the form. */
		:global(.retro) .contact-form:focus-within :is(input, textarea) {
			animation-delay: -1s;
		}

		:global(.retro) .form-field:focus-within label::before {
			animation: select-field 340ms steps(3) 2;
		}
	}

	@keyframes power-on {
		0% { clip-path: inset(48% 48%); background-color: var(--accent); }
		38% { clip-path: inset(46% -6px); background-color: var(--accent); }
		78% { clip-path: inset(0 -6px -6px); box-shadow: 5px 5px var(--accent); }
		100% { clip-path: inset(0 -6px -6px); }
	}

	@keyframes select-field {
		50% { transform: translateX(.35rem); }
	}
</style>
