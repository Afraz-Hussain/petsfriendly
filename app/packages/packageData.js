// app/grooming/groomingData.js
// Everything you may want to change on the grooming page is in this file.

export const WHATSAPP = '923014288772' // country code + number, no + or spaces

// Your photos, from the public/imgs folder
const PETS = '/imgs/banner01.avif'
const SOFA = '/imgs/banner02.avif'
const GROOM = '/imgs/banner03.jpg'

// photo: x / y = the point of the picture to put in the middle of the circle (0 to 100), zoom = how close.
// To use a new picture for one package: photo: { src: '/imgs/my-photo.jpg', x: 50, y: 50, zoom: 1 }
export const HERO_PHOTO = { src: GROOM, x: 47, y: 46, zoom: 1.15 }
export const HERO_SMALL = { src: PETS, x: 33.5, y: 63, zoom: 2.3 }

// main = what makes this package different (shown first, highlighted)
export const PACKAGES = [
  {
    id: 'package-1',
    name: 'Grooming package 1',
    title: 'Medicated bath',
    price: 1200,
    photo: { src: PETS, x: 17, y: 68, zoom: 2.2 },
    main: ['Medicated Bathing'],
    includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
  },
  {
    id: 'package-2',
    name: 'Grooming package 2',
    title: 'Cat shave or trim',
    price: 1800,
    photo: { src: PETS, x: 33.5, y: 65, zoom: 2.2 },
    main: ['Cat Shave / Trimming'],
    includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
  },
  {
    id: 'package-3',
    name: 'Grooming package 3',
    title: 'Dog shave or trim',
    price: 2500,
    photo: { src: GROOM, x: 51, y: 34, zoom: 1.75 },
    main: ['Dog Shave / Trimming'],
    includes: ['Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
  },
  {
    id: 'package-4',
    name: 'Grooming package 4',
    title: 'Cat bath and shave',
    price: 2500,
    photo: { src: PETS, x: 79, y: 65, zoom: 2.1 },
    main: ['Medicated Bathing (cats)', 'Shave / Trimming (cats)'],
    includes: ['Ear/Eyes Cleaning', 'Nail Clipping', 'Dry Shampoo/Dry Powder', 'Tick & Flea Spray', 'Hygiene Shave'],
  },
]

// price: null shows "Ask for the price". Put a number there (for example 2200) and it shows on the card.
// months: 1 = January. The season we are in now gets an "In season now" label by itself.
export const SEASONS = [
  {
    id: 'summer',
    name: 'Summer package',
    when: 'April to June',
    months: [4, 5, 6],
    price: null,
    text: 'A lighter coat and a proper wash for the hot months.',
    photo: { src: SOFA, x: 49.5, y: 50, zoom: 2.5 },
    includes: ['Shave / Trimming', 'Medicated Bathing', 'Tick & Flea Spray', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Hygiene Shave'],
  },
  {
    id: 'winter',
    name: 'Winter package',
    when: 'October to January',
    months: [10, 11, 12, 1],
    price: null,
    text: 'A clean pet with the warm coat left on. Bathed, then blown dry with hot air.',
    photo: { src: PETS, x: 48.5, y: 45, zoom: 1.75 },
    includes: ['Medicated Bathing', 'Hot Air Dry Blowing', 'Dry Shampoo/Dry Powder', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Hygiene Shave'],
  },
  {
    id: 'monsoon',
    name: 'Monsoon package',
    when: 'July to September',
    months: [7, 8, 9],
    price: null,
    text: 'Drying, ear cleaning and tick spray for the humid, rainy weeks.',
    photo: { src: PETS, x: 79, y: 65, zoom: 1.9 },
    includes: ['Medicated Bathing', 'Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Tick & Flea Spray', 'Dry Shampoo/Dry Powder', 'Nail Clipping'],
  },
  {
    id: 'spring',
    name: 'Spring package',
    when: 'February and March',
    months: [2, 3],
    price: null,
    text: 'Clears out the loose winter coat before the heat arrives.',
    photo: { src: PETS, x: 33.5, y: 63, zoom: 1.9 },
    includes: ['Medicated Bathing', 'Trimming', 'Hot Air Dry Blowing', 'Ear/Eyes Cleaning', 'Nail Clipping', 'Tick & Flea Spray'],
  },
]
