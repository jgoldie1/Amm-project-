'use strict';
const worlds = Object.freeze(['streetverse','sportsverse','living-worlds']);
function travel(passport, destination, allowedWorlds) {
  if (!passport || typeof passport.id !== 'string' || !passport.id || !worlds.includes(passport.world) || !Array.isArray(passport.inventory) || !passport.inventory.every(x => typeof x === 'string')) throw new TypeError('Invalid passport');
  if (!Array.isArray(allowedWorlds) || !worlds.includes(destination) || !allowedWorlds.includes(destination)) throw new Error('Destination denied');
  return { id: passport.id, world: destination, inventory: [...passport.inventory] };
}
module.exports = { travel };
