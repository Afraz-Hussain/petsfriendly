// app/boarding/packages.js
// ⚠️ PLACEHOLDER prices and features. Change them to what you really offer.
// For each feature, the 3 values are [tier 1, tier 2, tier 3].
// true = included, false = not included, or a short text like "2 per day".

export const PACKAGES = {
  cat: {
    label: 'Cats',
    image:
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80',
    tiers: [
      { id: 'cat-cozy', name: 'Cozy', price: 800, blurb: 'The essentials for a calm, safe stay.' },
      { id: 'cat-premium', name: 'Premium', price: 1200, blurb: 'More comfort, food and updates.', popular: true },
      { id: 'cat-royal', name: 'Royal', price: 1800, blurb: 'Full pampering, all day, every day.' },
    ],
    features: [
      ['Free roaming play area (no small cages)', [true, true, true]],
      ['Daily play and cuddle time', [true, true, true]],
      ['Clean litter trays, cleaned twice a day', [true, true, true]],
      ['Fresh water all day', [true, true, true]],
      ['Climbing tree, scratching post and toys', [true, true, true]],
      ['Photo updates on WhatsApp', ['2× a week', '3× a week', 'Daily']],
      ['Cat food provided', [false, true, true]],
      ['Cat treats', [false, false, true]],
      ['Vet check on arrival', [false, true, true]],
      ['Air conditioning / heating', ['Daytime', 'Daytime', '24/7']],
      ['Video call with your cat', [false, false, true]],
    ],
  },
  dog: {
    label: 'Dogs',
    image:
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80',
    tiers: [
      { id: 'dog-comfort', name: 'Comfort', price: 1200, blurb: 'Safe, clean and well looked after.' },
      { id: 'dog-premium', name: 'Premium', price: 1800, blurb: 'More walks, food and updates.', popular: true },
      { id: 'dog-vip', name: 'VIP', price: 2500, blurb: 'The full treatment for your best friend.' },
    ],
    features: [
      ['Supervised play with other friendly dogs', [true, true, true]],
      ['Daily walks', ['1 per day', '2 per day', '3 per day']],
      ['Clean, comfortable bedding', [true, true, true]],
      ['Fresh water all day', [true, true, true]],
      ['Toys and enrichment', [true, true, true]],
      ['Photo updates on WhatsApp', ['2× a week', '3× a week', 'Daily']],
      ['Dog food provided', [false, true, true]],
      ['Dog treats', [false, false, true]],
      ['Vet check on arrival', [false, true, true]],
      ['Air-conditioned room', ['Daytime', 'Daytime', '24/7']],
      ['Bath before pick-up', [false, false, true]],
      ['Video call with your dog', [false, false, true]],
    ],
  },
}