export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, amount) => a + (b - a) * amount;

const TYPES = ["ring", "letter", "mailbox", "pillar", "windmill", "birds", "thermal", "gust"];
const randomBetween = (min, max) => min + Math.random() * (max - min);

export function createWorld(scene = "title") {
  const world = {
    distance: 0,
    objects: [],
    spawnIn: 380,
    gustTimer: 0,
    gustX: 0,
    seed: 1,
    scene
  };
  if (scene === "thermal") {
    world.objects.push({ type: "thermal", x: 0, z: 0.67, spin: 0, id: "showcase-thermal" });
    world.objects.push({ type: "letter", x: -0.46, z: 0.6, spin: 0, id: "showcase-letter" });
  } else if (scene === "gust") {
    world.objects.push({ type: "gust", x: 0.18, z: 0.52, spin: 0, id: "showcase-gust" });
    world.gustTimer = 4;
  } else if (scene === "nearmiss") {
    world.objects.push({ type: "pillar", x: 0.4, z: 0.36, spin: 0, id: "showcase-pillar" });
    world.objects.push({ type: "ring", x: -0.2, z: 0.58, spin: 0, id: "showcase-ring" });
  } else if (scene === "end") {
    world.objects.push({ type: "mailbox", x: -0.38, z: 0.38, spin: 0, id: "showcase-mailbox" });
  } else {
    world.objects.push({ type: "ring", x: 0.12, z: 0.57, spin: 0, id: "first-ring" });
    world.objects.push({ type: "letter", x: -0.26, z: 0.42, spin: 0, id: "first-letter" });
  }
  return world;
}

export function spawnAhead(world, amount = 1) {
  for (let i = 0; i < amount; i++) {
    const type = TYPES[Math.floor(Math.random() * TYPES.length)];
    const x = type === "mailbox"
      ? (Math.random() < 0.5 ? -1 : 1) * randomBetween(0.65, 0.9)
      : randomBetween(-0.74, 0.74);
    world.objects.push({ type, x, z: 0, spin: Math.random() * Math.PI * 2, id: `${type}-${world.distance}-${i}` });
  }
}

export function updateWorld(world, dt, speed) {
  world.distance += speed * dt;
  for (const object of world.objects) {
    object.z += speed * dt / 1500;
    object.spin += dt * (object.type === "windmill" ? 3.8 : 1.1);
  }
  world.objects = world.objects.filter((object) => object.z < 1.12 && !object.hit && !object.collected);
  world.spawnIn -= speed * dt;
  if (world.spawnIn <= 0) {
    spawnAhead(world);
    world.spawnIn = randomBetween(300, 560);
  }
  world.gustTimer = Math.max(0, world.gustTimer - dt);
  return world;
}

export function projectedSize(z, near, far) {
  const t = clamp(z, 0, 1);
  return lerp(near, far, t * t);
}

export function distanceToObject(planeX, planeY, object) {
  const dx = planeX - object.x;
  const dy = planeY - (object.y ?? 0);
  return Math.hypot(dx, dy);
}

export function resolveEncounter(state, object) {
  const distance = distanceToObject(state.x, state.y, object);
  const hitRadius = object.type === "birds" ? 0.105 : object.type === "mailbox" ? 0.09 : 0.115;
  if (object.type === "ring" && distance < 0.15) {
    object.hit = true;
    state.rings++;
    state.score += 180;
    state.combo = Math.min(9, state.combo + 1);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    return { kind: "ring" };
  }
  if (object.type === "letter" && distance < 0.13) {
    object.collected = true;
    state.carried++;
    state.score += 35;
    return { kind: "letter" };
  }
  if (object.type === "mailbox" && distance < 0.22 && state.carried > 0) {
    object.hit = true;
    state.delivered += state.carried;
    state.score += state.carried * 240;
    state.carried = 0;
    state.combo = Math.min(9, state.combo + 2);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    return { kind: "delivery" };
  }
  const hazard = ["pillar", "windmill", "birds"].includes(object.type);
  if (hazard && distance < hitRadius) {
    object.hit = true;
    return { kind: "crash" };
  }
  if (hazard && distance < hitRadius * 2.45 && !object.nearMiss) {
    object.nearMiss = true;
    state.combo = Math.min(9, state.combo + 1);
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += 80 * state.combo;
    return { kind: "near" };
  }
  if (object.type === "thermal" && distance < 0.28) return { kind: "thermal" };
  if (object.type === "gust" && distance < 0.3 && !object.triggered) {
    object.triggered = true;
    return { kind: "gust" };
  }
  return null;
}
