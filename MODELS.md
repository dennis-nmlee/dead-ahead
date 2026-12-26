# Field kit

All geometry in [models.js](./models.js) is built locally from original parametric parts. No fetched meshes, third-party model packs or remotely referenced object textures. Three.js supplies primitive shapes, transformations, materials and buffers. A custom hull builder joins chamfered horizontal rings for bodies, roofs, glazing and superstructures.

Coordinates are metres. Positive Y points up and the front faces positive Z. The origin marks the centreline at the supporting surface. Overhangs such as booms extend beyond this point. Some objects such as aircraft and the chandelier are mounted in the air. Keep the local positive Z end of the crane clear for the hanging spreader.

The object catalogue counts reusable model definitions, including variations with different bodywork, clothing and hardware. It excludes individual bolts, cloned instances, changes to lighting, material swatches and sign lettering. The measurements below describe the geometry available in the source. Sizes and triangle counts come from the merged geometry used by the renderer.

| Prop | Width × height × depth (m) | Triangles |
| --- | --- | ---: |
| car | 2.192 × 1.480 × 4.610 | 1872 |
| taxi | 2.192 × 1.671 × 4.610 | 1920 |
| van | 2.352 × 2.352 × 5.510 | 2040 |
| truck | 2.832 × 3.565 × 8.110 | 2708 |
| bus | 2.832 × 3.300 × 11.110 | 2452 |
| worker | 0.652 × 1.816 × 0.502 | 3188 |
| commuter | 0.652 × 1.768 × 0.662 | 2732 |
| courier | 0.652 × 1.768 × 0.760 | 3120 |
| umbrella | 1.092 × 2.090 × 1.148 | 3148 |
| guard | 0.644 × 1.816 × 0.407 | 3092 |
| streetlight | 0.344 × 5.615 × 1.478 | 152 |
| bollard | 0.200 × 0.876 × 0.200 | 192 |
| hydrant | 0.561 × 0.980 × 0.531 | 360 |
| bench | 1.870 × 0.924 × 0.555 | 180 |
| bike | 0.585 × 1.070 × 1.760 | 1832 |
| trafficLight | 0.430 × 3.691 × 0.521 | 240 |
| bin | 0.680 × 1.021 × 0.680 | 184 |
| tree | 4.186 × 6.700 × 4.079 | 1232 |
| case | 0.517 × 0.429 × 0.230 | 588 |
| document | 0.247 × 0.330 × 0.040 | 476 |
| phone | 0.078 × 0.158 × 0.016 | 684 |
| radio | 0.080 × 0.257 × 0.052 | 396 |
| gate | 3.988 × 2.571 × 0.242 | 436 |
| cone | 0.423 × 0.695 × 0.423 | 204 |
| cart | 0.705 × 1.013 × 1.020 | 624 |
| panel | 0.566 × 0.750 × 0.240 | 468 |
| rope | 0.580 × 0.493 × 0.253 | 1628 |
| camera | 0.182 × 0.147 × 0.159 | 476 |
| lifeRing | 0.776 × 0.768 × 0.183 | 1848 |
| toolbox | 0.504 × 0.313 × 0.271 | 244 |
| lamp | 0.299 × 0.469 × 0.304 | 288 |
| bag | 0.480 × 0.402 × 0.355 | 772 |
| lock | 0.133 × 0.173 × 0.064 | 476 |
| switch | 0.221 × 0.284 × 0.201 | 416 |
| beacon | 0.268 × 0.278 × 0.268 | 424 |
| drum | 0.595 × 0.901 × 0.605 | 480 |
| ticket | 0.203 × 0.094 × 0.009 | 240 |
| binoculars | 0.228 × 0.106 × 0.194 | 636 |
| boat | 2.837 × 4.460 × 8.560 | 1316 |
| tug | 6.455 × 8.197 × 17.480 | 4816 |
| drone | 1.006 × 0.302 × 0.856 | 1164 |
| airplane | 23.895 × 7.120 × 24.694 | 4592 |
| tram | 2.475 × 4.890 × 12.917 | 2784 |
| train | 3.055 × 4.135 × 20.777 | 2804 |
| ferry | 9.778 × 9.381 × 36.040 | 2024 |
| forklift | 1.423 × 2.470 × 3.969 | 1652 |
| container | 2.442 × 2.590 × 6.175 | 636 |
| pallet | 1.221 × 0.176 × 1.016 | 108 |
| crate | 1.008 × 0.940 × 1.033 | 216 |
| winch | 1.574 × 1.184 × 2.323 | 980 |
| crane | 9.543 × 22.500 × 28.327 | 968 |
| buoy | 1.522 × 1.852 × 1.522 | 612 |
| antenna | 5.307 × 9.026 × 2.248 | 496 |
| windsock | 2.619 × 5.459 × 0.624 | 400 |
| turbine | 36.457 × 67.034 × 6.861 | 516 |
| pine | 3.707 × 8.394 × 3.651 | 264 |
| palm | 6.757 × 7.533 × 6.888 | 2040 |
| planter | 0.822 × 1.532 × 0.802 | 1720 |
| luggage | 0.721 × 1.710 × 1.068 | 1524 |
| seat | 0.665 × 1.368 × 0.717 | 108 |
| desk | 1.729 × 0.841 × 0.825 | 144 |
| chair | 0.647 × 1.112 × 0.632 | 1072 |
| sofa | 2.219 × 0.976 × 0.894 | 144 |
| fountain | 3.318 × 1.849 × 3.284 | 2060 |
| cabinet | 0.615 × 1.534 × 0.671 | 348 |
| monitor | 0.601 × 0.482 × 0.190 | 228 |
| trolley | 0.696 × 1.055 × 1.028 | 948 |
| barrier | 2.123 × 1.197 × 0.707 | 312 |
| sign | 2.271 × 2.889 × 0.187 | 132 |
| kiosk | 2.071 × 2.553 × 1.923 | 216 |
| vending | 1.106 × 1.868 × 0.890 | 1464 |
| fan | 0.826 × 1.383 × 0.403 | 1224 |
| generator | 1.733 × 1.459 × 1.124 | 348 |
| stairs | 1.545 × 2.703 × 2.997 | 752 |
| rack | 2.037 × 2.856 × 0.916 | 468 |
| chandelier | 1.942 × 1.936 × 1.942 | 2508 |
| statue | 1.616 × 2.573 × 1.155 | 1376 |
| suitcase | 0.426 × 1.054 × 0.273 | 468 |
| terminal | 0.768 × 1.665 × 0.631 | 168 |
| barrierArm | 4.186 × 1.401 × 0.504 | 216 |
| badge | 0.093 × 0.169 × 0.017 | 620 |
| log | 0.229 × 0.169 × 0.042 | 1732 |
| photo | 0.183 × 0.191 × 0.015 | 156 |
| register | 0.254 × 0.322 × 0.055 | 584 |
| stub | 0.121 × 0.088 × 0.008 | 180 |
| carbon | 0.208 × 0.160 × 0.006 | 312 |
| order | 0.221 × 0.309 × 0.020 | 168 |
| manifest | 0.238 × 0.334 × 0.043 | 716 |
| cassette | 0.117 × 0.078 × 0.016 | 348 |
| fax | 0.337 × 0.313 × 0.229 | 240 |
| audit | 0.337 × 0.254 × 0.031 | 192 |
| stamp | 0.147 × 0.172 × 0.092 | 540 |
| lighthouse | 9.559 × 24.069 × 9.706 | 1748 |
| tetrapod | 2.757 × 2.513 × 3.083 | 112 |
| fender | 1.243 × 1.512 × 0.395 | 516 |
| mooring | 1.247 × 0.525 × 0.617 | 300 |
| lifeRaft | 3.610 × 1.625 × 4.828 | 760 |
| yacht | 3.628 × 12.551 × 10.514 | 300 |
| shipStand | 3.406 × 2.663 × 1.660 | 188 |
| radome | 10.614 × 14.198 × 10.506 | 584 |
| controlTower | 18.145 × 37.167 × 18.145 | 492 |
| tank | 12.780 × 12.626 × 12.922 | 812 |
| apronTractor | 2.063 × 2.330 × 3.864 | 1144 |
| dockBell | 0.655 × 2.068 × 0.732 | 324 |

An extra badge91 mesh reverses the digits for the first decision. It shares its dimensions and triangle count with badge and is excluded from the catalogue total. Each of the 104 catalogue entries was built using the same mesh-merging function as the renderer. The check found no out-of-range triangle indices, empty meshes or non-finite attribute values.

The catalogue totals 101,852 triangles across its definitions. These meshes are instanced, culled and streamed. This number does not measure triangles per frame. The procedural interceptors, blue mail carrier, shafts, optical flares and fragmentation effects in barrage.js are outside this table.

Each of eight image tiles has its own mip chain. The renderer adds five generated finishes for cargo ribs, concrete, industrial decking, service panels and herringbone flooring. Wall coordinates use physical dimensions so a change in wall height repeats the surface instead of stretching it. A separate finish attribute lets glazing, metal and fabric respond differently to the same light. The CPU renderer uses simpler shading.

## Reproducing the geometry check

From the repository root, run the following with Node.js 22.12 or later.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { names } from './models.js'
import { proto } from './graphics.js'
let triangles = 0
const shapes = new Set()
for (const name of names) {
  if(name === "badge91") continue
  const { g, a } = proto(name)
  assert.ok(g.index.count > 0)
  assert.ok(g.index.count % 3 === 0)
  for (const attr of Object.values(g.attributes))
    assert.ok(attr.array.every(Number.isFinite), name)
  assert.ok(g.index.array.every(i => i < g.attributes.position.count), name)
  const size = a.toArray().map(n => n.toFixed(3)).join(' × ')
  const count = g.index.count / 3
  const key = size + ' ' + count
  assert.ok(!shapes.has(key), name)
  shapes.add(key)
  console.log(name, size, count)
  triangles += count
}
console.log(shapes.size, triangles)
JS
```

The dimensions and triangle count check flags accidental copies. It cannot judge artistic similarity or prove a prop is reachable.

## Coastal scenery

The harbour is laid out around the outermost routes in each six-second section. The western branch follows crane yards and dry docks. The eastern branch passes the breakwater or open water. A marine shader uses the camera's forward position as the clock, so a pause also stops the ripples. It uses the lead boat's position and heading for an approximate wake. The water reflects sky colour and a procedural sun glint. It has no screen-space reflection pass.

Varda’s FPV route dives below the terminal through service trenches, hangars and gantries. The older high-altitude aircraft scenery remains in the repository for reference. The last leg leads to the storm quay's receiving counter.
