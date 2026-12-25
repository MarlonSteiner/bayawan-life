// Board, cards and tokens for Bayawan Life.
// Money is in pesos. Rent arrays: [lot, 1 balay, 2, 3, 4, mansyon].

export const GROUPS = {
  brown:    { name: 'Kanto',           color: '#b0714f', house: 500 },
  sky:      { name: 'Tambayan',        color: '#7fcbe0', house: 500 },
  pink:     { name: 'Poblacion',       color: '#ee93b4', house: 1000 },
  orange:   { name: 'Downtown',        color: '#f3a24f', house: 1000 },
  red:      { name: 'Baybayon',        color: '#e2584f', house: 1500 },
  yellow:   { name: 'Siyudad',         color: '#f2c443', house: 1500 },
  green:    { name: 'Kinaiyahan',      color: '#5fb46a', house: 2000 },
  navy:     { name: 'Tawo-Tawo Route', color: '#4a6db0', house: 2000 },
};

const P = (name, group, price, rent, blurb, look) => ({ type: 'prop', name, group, price, rent, blurb, look });

export const BOARD = [
  { type: 'start', name: 'Sugod', blurb: 'Collect ₱2,000 sweldo every time you pass.' },
  P('Talipapa', 'brown', 600, [20, 100, 300, 900, 1600, 2500], 'Fish, pork and gulay laid out by the roadside.', 'talipapa'),
  { type: 'bayanihan', name: 'Alayon' },
  P('Pedicab Station', 'brown', 600, [40, 200, 600, 1800, 3200, 4500], 'Pedal power for the short trips around the poblacion.', 'pedicab'),
  { type: 'tax', name: 'Income Tax', amount: 2000, blurb: 'Pay ₱2,000 to the BIR.' },
  { type: 'station', name: 'Ceres Bus', price: 2000, blurb: 'The yellow bus to Dumaguete, Sipalay and beyond.', look: 'bus' },
  P('Zone One Internet Café', 'sky', 1000, [60, 300, 900, 2700, 4000, 5500], 'One more round of Mobile Legends, then home. Promise.', 'netcafe'),
  { type: 'swerte', name: 'Suwerte' },
  P('7-Eleven', 'sky', 1000, [60, 300, 900, 2700, 4000, 5500], 'Open all night for load, siopao and cold drinks.', 'conv'),
  P('Jollibee', 'sky', 1200, [80, 400, 1000, 3000, 4500, 6000], 'Chickenjoy and spaghetti for every birthday in town.', 'fastfood'),
  { type: 'jail', name: 'Vulcanizing', blurb: 'Just passing? Wave at the guys patching tires.' },
  P('Public Market', 'pink', 1400, [100, 500, 1500, 4500, 6250, 7500], 'The palengke. Opens at five with the freshest isda in town.', 'market'),
  { type: 'utility', name: 'Kuryente Co.', price: 1500, blurb: 'Keeps every electric fan in Bayawan spinning.', look: 'bolt' },
  P('BCSTEC', 'pink', 1400, [100, 500, 1500, 4500, 6250, 7500], 'The science high school up in Cabcabon, Banga.', 'school'),
  P('NORSU Bayawan', 'pink', 1600, [120, 600, 1800, 5000, 7000, 9000], 'The state university campus, full of students by seven.', 'campus'),
  { type: 'station', name: 'Habal-habal', price: 2000, blurb: 'Two wheels, three passengers, any road.', look: 'moto' },
  P('St. Augustine School', 'orange', 1800, [140, 700, 2000, 5500, 7500, 9500], 'Uniforms, flag ceremony and recess at ten.', 'school'),
  { type: 'bayanihan', name: 'Alayon' },
  P('RCBC Bank', 'orange', 1800, [140, 700, 2000, 5500, 7500, 9500], 'Payday line out the door every fifteenth.', 'bank'),
  P('Hayahay Square', 'orange', 2000, [160, 800, 2200, 6000, 8000, 10000], 'Food stalls, music and cold beer after dark.', 'square'),
  { type: 'parking', name: 'Painit', blurb: 'Free stop. Kape and puto on the house.' },
  P('Mantapi Falls', 'red', 2200, [180, 900, 2500, 7000, 8750, 10500], 'Seven tiers in Nangka that water the rice fields below.', 'falls7'),
  { type: 'swerte', name: 'Suwerte' },
  P('Mag-Aso Spring', 'red', 2200, [180, 900, 2500, 7000, 8750, 10500], 'Cool spring water for a hot afternoon.', 'spring'),
  P('Bayawan Boulevard', 'red', 2400, [200, 1000, 3000, 7500, 9250, 11000], 'Kilometres of seaside promenade and the best sunset in Negros.', 'boulevard'),
  { type: 'station', name: 'Bayawan Wharf', price: 2000, blurb: 'Where the river meets the sea, between Ubos and Suba.', look: 'boat' },
  P('Banay-Banay Falls', 'yellow', 2600, [220, 1100, 3300, 8000, 9750, 11500], 'A jungle shower out in Banaybanay.', 'fallsjungle'),
  P('City Plaza', 'yellow', 2600, [220, 1100, 3300, 8000, 9750, 11500], 'Concerts, fiestas and the Christmas lights.', 'park'),
  { type: 'utility', name: 'Tubig Co.', price: 1500, blurb: 'Water for every barangay from the hills to the sea.', look: 'drop' },
  P('City Hall', 'yellow', 2800, [240, 1200, 3600, 8500, 10250, 12000], 'Where every permit, fiesta and photo op starts.', 'hall'),
  { type: 'gotojail', name: 'Na-flat!', blurb: 'Flat tire. Go straight to the Vulcanizing. Do not pass Sugod.' },
  P('Lourdes Falls', 'green', 3000, [260, 1300, 3900, 9000, 11000, 12750], 'Tucked away in Narra. Cold water, free entry.', 'fallsgrotto'),
  P('Niludhan Falls', 'green', 3000, [260, 1300, 3900, 9000, 11000, 12750], 'A wide curtain of water in Dawis, worth the bumpy ride.', 'fallswide'),
  { type: 'bayanihan', name: 'Alayon' },
  P('Bayawan Nature Reserve', 'green', 3200, [280, 1500, 4500, 10000, 12000, 14000], 'Old trees, birdsong and a long walk in the shade.', 'reserve'),
  { type: 'station', name: 'Tricycle', price: 2000, blurb: 'Door to door anywhere in the poblacion.', look: 'trike' },
  { type: 'swerte', name: 'Suwerte' },
  P('Asia Jem Hotel', 'navy', 3500, [350, 1750, 5000, 11000, 13000, 15000], 'The newest hotel in town, on J.P. Rizal Street.', 'hotel'),
  { type: 'tax', name: 'Pista Ambag', amount: 1000, blurb: 'Pay ₱1,000 toward the barangay fiesta.', look: 'fiesta' },
  P('Puregold Bayawan', 'navy', 4000, [500, 2000, 6000, 14000, 17000, 20000], 'Groceries, appliances and the whole family on a Sunday.', 'mall'),
];

export const SALARY = 2000;
// Tokens go round the board counter-clockwise: Sugod is bottom-left and play heads right along the bottom row.
export const CCW = true;
export const JAIL_POS = 10;
export const JAIL_FINE = 500;
export const STATION_RENT = [250, 500, 1000, 2000];

export const GROUP_TILES = {};
BOARD.forEach((t, i) => { if (t.group) (GROUP_TILES[t.group] ||= []).push(i); });
export const STATIONS = BOARD.map((t, i) => (t.type === 'station' ? i : -1)).filter((i) => i >= 0);
export const UTILITIES = BOARD.map((t, i) => (t.type === 'utility' ? i : -1)).filter((i) => i >= 0);
export const isOwnable = (i) => ['prop', 'station', 'utility'].includes(BOARD[i].type);

// Card effects: money (+/-), move (to index), back, jail, pass, repairs, each (pay each), collect (from each), nearest
export const SWERTE = [
  { text: 'Permit day! Hop on a habal-habal to City Hall.', fx: 'move', to: 29 },
  { text: 'Balik sa Sugod! Collect ₱2,000 sweldo.', fx: 'move', to: 0 },
  { text: 'Sunset walk on Bayawan Boulevard.', fx: 'move', to: 24 },
  { text: 'Catch the nearest ride. If it’s owned, pay double fare.', fx: 'nearest', kind: 'station' },
  { text: 'Habagat rains! Walk back 3 spaces.', fx: 'back', n: 3 },
  { text: 'Brownout! Go to the nearest utility. If it’s owned, pay 10× the dice.', fx: 'nearest', kind: 'utility' },
  { text: 'Your sari-sari store had a record month. Collect ₱500.', fx: 'money', amount: 500 },
  { text: 'Habal-habal Pass: skip the Vulcanizing for free. Keep this card.', fx: 'pass' },
  { text: 'Ran over a nail on the National Highway. Na-flat!', fx: 'jail' },
  { text: 'Barangay clean-up drive. Pay ₱250 per balay and ₱1,000 per mansyon.', fx: 'repairs', house: 250, tower: 1000 },
  { text: 'Overspeeding on the boulevard. Pay ₱150.', fx: 'money', amount: -150 },
  { text: 'Ride the yellow Ceres bus.', fx: 'move', to: 5 },
  { text: 'Grocery day at Puregold Bayawan.', fx: 'move', to: 39 },
  { text: 'You were elected barangay captain. Treat everyone: pay each player ₱500.', fx: 'each', amount: 500 },
  { text: 'Your scarecrow won best in barangay at the Tawo-Tawo. Collect ₱1,500.', fx: 'money', amount: 1500 },
  { text: 'Found ₱1,000 in last year’s pantalon. Suwerte!', fx: 'money', amount: 1000 },
];

export const BAYANIHAN = [
  { text: 'Tricycle ride to Sugod. Collect ₱2,000.', fx: 'move', to: 0 },
  { text: '13th month pay! Collect ₱2,000.', fx: 'money', amount: 2000 },
  { text: 'Hospital bill. Pay ₱1,000.', fx: 'money', amount: -1000 },
  { text: 'Good sugarcane harvest. Collect ₱500.', fx: 'money', amount: 500 },
  { text: 'Habal-habal Pass: skip the Vulcanizing for free. Keep this card.', fx: 'pass' },
  { text: 'Your tricycle blew a tire. Go straight to the Vulcanizing.', fx: 'jail' },
  { text: 'Pista! Collect ₱200 from every player.', fx: 'collect', amount: 200 },
  { text: 'BIR tax refund. Collect ₱200.', fx: 'money', amount: 200 },
  { text: 'Ninong duties at a bunyag. Pay ₱500.', fx: 'money', amount: -500 },
  { text: 'Your paluwagan paid out. Collect ₱1,000.', fx: 'money', amount: 1000 },
  { text: 'Tuition is due. Pay ₱1,500.', fx: 'money', amount: -1500 },
  { text: 'Won the raffle at the barangay Christmas party. Collect ₱1,000.', fx: 'money', amount: 1000 },
  { text: 'Typhoon season. Pay ₱400 per balay and ₱1,150 per mansyon.', fx: 'repairs', house: 400, tower: 1150 },
  { text: 'Sold your old phone on Marketplace. Collect ₱250.', fx: 'money', amount: 250 },
  { text: 'Second place at the barangay videoke contest. Collect ₱100.', fx: 'money', amount: 100 },
  { text: 'Lola slipped you some baon. Collect ₱1,000.', fx: 'money', amount: 1000 },
];

export const TOKENS = [
  { id: 'jeepney',  name: 'Jeepney',   color: '#e2584f' },
  { id: 'puspin',   name: 'Puspin',    color: '#f3a24f' },
  { id: 'halohalo', name: 'Halo-halo', color: '#9b7ed8' },
  { id: 'mangga',   name: 'Mangga',    color: '#e8b52f' },
  { id: 'pandesal', name: 'Pandesal',  color: '#33a99b' },
  { id: 'trike',    name: 'Tricycle',  color: '#4a86d6' },
];

export const BOT_NAMES = ['Inday Baby', 'Dodong Jun', 'Lola Nena', 'Manang Joy', 'Nong Boy', 'Bunso'];

export const peso = (n) => (n < 0 ? '−' : '') + '₱' + Math.abs(Math.round(n)).toLocaleString('en-US');
