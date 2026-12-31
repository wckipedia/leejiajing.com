// One wardrobe per layout so the outfit survives client-side navigation.
const costumes = {
	'Black hoodie': ['#22232c', '#0c0c14', '#494957'],
	Astronaut: ['#f6fcff', '#485573', '#9eeaff'],
	Ninja: ['#343453', '#161329', '#ef3558'],
	Wizard: ['#7341cd', '#321954', '#c7a2ff'],
	'Dino onesie': ['#54d681', '#124f54', '#d4ff8c'],
	Graduate: ['#263059', '#141129', '#ffbc38'],
	'Golden hoodie': ['#ffbb17', '#8c430f', '#fff994']
};

export type Outfit = keyof typeof costumes;
const regular: Outfit[] = ['Astronaut', 'Ninja', 'Wizard', 'Dino onesie', 'Graduate'];

export class Wardrobe {
	outfit = $state<Outfit>('Black hoodie');
	colours = $derived(costumes[this.outfit]);
	unlocked = $derived(this.outfit !== 'Black hoodie');
	private streak = 0;
	private lastHit = 0;
	private readyAt = 0;

	hit() {
		const now = performance.now();
		if (now < this.readyAt) return;
		this.streak = now - this.lastHit > 2000 ? 1 : this.streak + 1;
		this.lastHit = now;
		if (this.streak < 5) return;

		this.streak = 0;
		this.readyAt = now + 3000;
		const options = regular.filter(name => name !== this.outfit);
		this.outfit = this.outfit !== 'Golden hoodie' && Math.random() < .05
			? 'Golden hoodie'
			: options[Math.floor(Math.random() * options.length)];
	}
}
