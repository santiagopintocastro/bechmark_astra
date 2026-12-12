// Coordinates are x across the keyboard, y up, z toward the typist.
export const HINGE = [0, .246, -1.40];
export const MAX_ANGLE = 110;

// Interleaved position, normal, surface color and material ID.
function triangle(mesh, a, b, c, normal, color, material) {
  for (const point of [a, b, c]) mesh.push(...point, ...normal, ...color, material);
}

function slab(mesh, x, z, width, depth, bottom, top, radius, color, material = 0) {
  const rim = [];
  for (let corner = 0; corner < 4; corner++) {
    const cx = x + (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius);
    const cz = z + (corner < 2 ? 1 : -1) * (depth / 2 - radius);
    for (let k = 0; k <= 6; k++) {
      const t = (corner + k / 6) * Math.PI / 2;
      rim.push([cx + radius * Math.cos(t), cz + radius * Math.sin(t)]);
    }
  }
  for (let i = 0; i < rim.length; i++) {
    const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % rim.length];
    const a = [ax, top, az], b = [bx, top, bz], c = [ax, bottom, az], d = [bx, bottom, bz];
    const length = Math.hypot(bz - az, bx - ax);
    const side = [(bz - az) / length, 0, (ax - bx) / length];
    triangle(mesh, [x, top, z], b, a, [0, 1, 0], color, material);
    triangle(mesh, [x, bottom, z], c, d, [0, -1, 0], color, material);
    triangle(mesh, a, b, c, side, color, material);
    triangle(mesh, b, d, c, side, color, material);
  }
}

function hinge(mesh, x) {
  const radius = .070, color = [.30, .32, .33];
  for (let i = 0; i < 24; i++) {
    const ring = (k, dx) => [x + dx, HINGE[1] + radius * Math.cos(k * Math.PI / 12),
      HINGE[2] + radius * Math.sin(k * Math.PI / 12)];
    const a = ring(i, -.23), b = ring(i, .23), c = ring(i + 1, -.23), d = ring(i + 1, .23);
    const t = (i + .5) * Math.PI / 12, normal = [0, Math.cos(t), Math.sin(t)];
    triangle(mesh, a, b, c, normal, color, 0);
    triangle(mesh, b, d, c, normal, color, 0);
    for (const [dx, p, q] of [[-.23, a, c], [.23, b, d]])
      triangle(mesh, [x + dx, HINGE[1], HINGE[2]], p, q, [Math.sign(dx), 0, 0], color, 0);
  }
}

export function laptopGeometry() {
  const base = [], lid = [];
  const alloy = [.70, .73, .74], charcoal = [.105, .122, .131];
  slab(base, 0, 0, 4.4, 2.72, .018, .195, .115, alloy);
  slab(base, 0, -.46, 3.94, 1.32, .194, .199, .06, [.36, .39, .40]);
  const rows = [
    Array(15).fill(1), [1, ...Array(12).fill(1), 1.7],
    [1.5, ...Array(12).fill(1), 1.2], [1.7, ...Array(11).fill(1), 2],
    [2.2, ...Array(10).fill(1), 2.5], [1, 1, 1.3, 5.5, 1.3, 1, 1, 1, 1]
  ];
  rows.forEach((row, i) => {
    const unit = 3.86 / row.reduce((a, b) => a + b);
    let left = -1.93;
    for (const weight of row) {
      const w = weight * unit;
      slab(base, left + w / 2, -1.005 + i * .216, w - .03, .18, .199, .223, .028, charcoal);
      left += w;
    }
  });
  slab(base, 0, .77, 1.52, .82, .195, .198, .061, [.41, .45, .46]);
  slab(base, 0, .77, 1.496, .796, .198, .200, .053, [.68, .71, .72]);
  hinge(base, -1.53);
  hinge(base, 1.53);
  // Local z starts at .04 and ends at 2.76, matching the base outline when shut.
  slab(lid, 0, 1.40, 4.4, 2.72, 0, .092, .115, alloy);
  slab(lid, 0, 1.40, 4.34, 2.66, -.009, .001, .095, [.076, .092, .098]);
  slab(lid, 0, 1.44, 4.15, 2.38, -.012, -.009, .046, charcoal, 1);
  return {base, lid};
}
