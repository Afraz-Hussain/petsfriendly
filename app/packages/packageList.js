// app/grooming/packageList.js
// The packages in the "Choose a grooming package" section.

// Photos, from the public/imgs folder
const BATH = '/imgs/med1.jpg' // golden dog in the bath
const CAT_SHAVE = '/imgs/med2.jpg' // cat being shaved
const DOG_SHAVE = '/imgs/med3.jpg' // dog being trimmed
const CAT_BATH = '/imgs/med4.jpg' // ginger cat in the bath
const CHECKUP = '/imgs/med5.jpg' // vet examining a dog
const VACCINE = '/imgs/med6.jpg' // puppy with the vet
const SURGERY = '/imgs/med7.jpg' // dog on the surgery table
const PETS = '/imgs/banner01.avif' // all the pets together

// Every service, in the order it is listed.
// Add a service here and it appears in every package.
export const SERVICES = {
  Grooming: [
    'Medicated Bathing',
    'Shave / Trimming',
    'Hot Air Dry Blowing',
    'Ear/Eyes Cleaning',
    'Nail Clipping',
    'Dry Shampoo/Dry Powder',
    'Tick & Flea Spray',
    'Hygiene Shave',
  ],
  'Vet care': ['Vet Checkup', 'Deworming', 'Vaccination', 'Surgery'],
}
const EVERYTHING = Object.values(SERVICES).flat()

// How a package works:
//   includes : services that get a tick. Anything from SERVICES that is NOT here gets a cross.
//   main     : the highlighted lines at the top. They can carry their own wording (label).
//   price    : a number, or null to show "Ask price".
//   note     : a small line under the list (optional).
//   text     : one sentence under the name (optional).
//   photo    : the small round picture. big = the large picture (optional, photo is used if it is missing).
export const PACKAGE_GROUPS = [
  {
    id: 'grooming',
    title: 'Grooming only',
    packages: [
      {
        id: 'package-1',
        name: 'Grooming package 1',
        title: 'Medicated bath',
        text: 'A medicated wash and blow dry, with ears, eyes and nails done in the same visit.',
        price: 1200,
        photo: { src: BATH, x: 40, y: 44, zoom: 1.25 },
        big: { src: BATH, x: 45, y: 50, zoom: 1.06 },
        main: [{ service: 'Medicated Bathing' }],
        includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
      },
      {
        id: 'package-2',
        name: 'Grooming package 2',
        title: 'Cat shave or trim',
        text: 'A shave or a neat trim for cats, finished with a full tidy up.',
        price: 1800,
        photo: { src: CAT_SHAVE, x: 27, y: 45, zoom: 1.9 },
        big: { src: CAT_SHAVE, x: 34, y: 50, zoom: 1.1 },
        main: [{ service: 'Shave / Trimming', label: 'Cat Shave / Trimming' }],
        includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
      },
      {
        id: 'package-3',
        name: 'Grooming package 3',
        title: 'Dog shave or trim',
        text: 'A shave or a neat trim for dogs, finished with a full tidy up.',
        price: 2500,
        photo: { src: DOG_SHAVE, x: 58, y: 47, zoom: 1.25 },
        big: { src: DOG_SHAVE, x: 69, y: 50, zoom: 1.1 },
        main: [{ service: 'Shave / Trimming', label: 'Dog Shave / Trimming' }],
        includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
      },
      {
        id: 'package-4',
        name: 'Grooming package 4',
        title: 'Cat bath and shave',
        text: 'For cats that need both: a medicated bath and a shave or trim.',
        price: 2500,
        photo: { src: CAT_BATH, x: 68, y: 55, zoom: 1.35 },
        big: { src: CAT_BATH, x: 62, y: 50, zoom: 1.06 },
        main: [
          { service: 'Medicated Bathing', label: 'Medicated Bathing (cats)' },
          { service: 'Shave / Trimming', label: 'Shave / Trimming (cats)' },
        ],
        includes: ['Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
      },
    ],
  },
  {
    id: 'vet-care',
    title: 'Grooming with vet care',
    packages: [
      {
        id: 'care-1',
        name: 'Care package 1',
        title: 'Checkup and groom',
        text: 'The vet looks your pet over, then the groomers take care of the rest.',
        price: null,
        photo: { src: CHECKUP, x: 38, y: 50, zoom: 1.4 },
        big: { src: CHECKUP, x: 42, y: 50, zoom: 1.06 },
        main: [{ service: 'Vet Checkup' }, { service: 'Medicated Bathing' }],
        includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
      },
      {
        id: 'care-2',
        name: 'Care package 2',
        title: 'Deworming and vaccination',
        text: 'Deworming and vaccines in one visit, with a checkup first.',
        price: null,
        photo: { src: VACCINE, x: 35, y: 30, zoom: 1.9 },
        big: { src: VACCINE, x: 42, y: 50, zoom: 1.06 },
        main: [{ service: 'Deworming' }, { service: 'Vaccination' }],
        includes: ['Vet Checkup', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Tick & Flea Spray'],
      },
      {
        id: 'care-3',
        name: 'Care package 3',
        title: 'Surgery care',
        text: 'Surgery with a vet checkup beforehand, and the basic care your pet needs around it.',
        price: null,
        photo: { src: SURGERY, x: 52, y: 56, zoom: 1.6 },
        big: { src: SURGERY, x: 56, y: 52, zoom: 1.06 },
        main: [{ service: 'Surgery' }, { service: 'Vet Checkup', label: 'Vet Checkup before surgery' }],
        includes: ['Ear/Eyes Cleaning', 'Nail Clipping', 'Hygiene Shave'],
        note: 'The vet decides which surgery is needed, and when, after the checkup. The price depends on the surgery.',
      },
      {
        id: 'care-4',
        name: 'Care package 4',
        title: 'Complete care',
        text: 'Everything we do, from the bath to the vet, in one package.',
        price: null,
        photo: { src: PETS, x: 49, y: 62, zoom: 1.25 },
        big: { src: PETS, x: 50, y: 60, zoom: 1.15 },
        main: [{ label: `All ${EVERYTHING.length} services included` }],
        includes: EVERYTHING,
        note: 'Done over more than one visit, in the order the vet advises. Surgery only if your pet needs it.',
      },
    ],
  },
]