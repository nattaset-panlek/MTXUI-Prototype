# Phra Nakorn attribute icon art prompts

Use the approved 1–9 artwork in the latest 3×3 style sheet, mtx-phra-nakorn-attribute-icons-3x3-01-v15.png, as the visual reference. The four additions have their own 2×2 preview sheet, mtx-phranakhon-attribute-icons-10-13-preview.png.

## Shared generation prompt

> Attribute icon for the Phra Nakorn Muay Thai skill tree. Use a white solid silhouette on a solid black background. Use bold black negative spaces to separate overlapping limbs, gloves and torsos. Give fighters simple head profiles, natural anatomy, minimal clothing seams and compact framing. Crop at the waist by default. Widen the crop only when the skill depends on leg posture or contact between two fighters. Keep the subject optically centered in a square with generous padding so it reads at 32 px. Use only black and white. Avoid shading, gradients, fine textures, text, numbers, decorative frames, logos, mongkhon and prajiad.

Use short, blunt white impact wedges for Punch, Elbow and Kick Power. Read Knee Power through the point of contact and the two poses. Reserve the ring arrow for Stamina Regeneration, the stopwatch for Combo Timer Duration and the spark for Critical Damage.

## Style reference 1–9

The order below follows the existing 3×3 preview from left to right and top to bottom.

| Slot | File | Attribute | Visual direction |
| --- | --- | --- | --- |
| 1 | pn2_block.png | Block Strength | Front-facing half-body fighter in a close guard with both wrapped fists beside the face. |
| 2 | pn3_maxsta.png | Max Stamina | Broad-backed half-body fighter flexing both arms, seen from behind. |
| 3 | pn4_crit.png | Critical Damage | Close-up of a bare clenched fist with sharp critical-hit sparks around the knuckles. |
| 4 | pn5_staregen.png | Stamina Regeneration | The same back-flex silhouette as Max Stamina inside a single refresh arrow. |
| 5 | pn13_maxstaeff.png | Damage Reduction | Front-facing half-body fighter with large boxing gloves held in a firm high guard. |
| 6 | pn16_combosta.png | Combo Stamina Efficiency | Overlapping solid phases of one fighter throwing successive punches. Let the repeated gloves show the rhythm. |
| 7 | pn17_hopsta.png | Hop Stamina Efficiency | Three-quarter side profile of a fighter hopping back with the guard up. Use two short motion strokes. |
| 8 | pn18_combopow.png | Critical Rate | A narrowed eye concentrating, with a strong angled brow and one dark round iris partly covered by the upper lid. Keep the iris solid and unlit. Omit glints and stippling. |
| 9 | pn27_knee.png | Knee Power | Two fighters cropped from head to thigh. The fighter on the left leans back with raised gloves and a clearly bent knee meeting the abdomen of the fighter on the right. Use black gaps to separate their limbs. |

## Additions 10–13

Use the shared prompt and append the subject direction below. In the 2×2 approval preview, each icon sits in its own centered square with an invisible grid.

| Preview cell | File | Attribute | Prompt subject |
| --- | --- | --- | --- |
| Top left | pn_combotimer.png | Combo Timer Duration | Half-body boxer in profile throwing one punch. Place a clear outline stopwatch beside the torso, with a crown and two simple hands. Keep the watch face free of numerals and tick marks. |
| Top right | pn30_punch.png | Punch Power | Half-body boxer extending one oversized gloved fist. Keep the other glove up and place two short impact wedges near the extended glove. Draw the torso and guard so the icon reads as a boxer in motion. |
| Bottom left | pn45_elbow.png | Elbow Power | Half-body boxer turned three-quarter view, with the bent forearm folded across the upper chest and the elbow clearly leading the silhouette. Keep the second glove close to the body and set two impact wedges outside the elbow. |
| Bottom right | pn31_kick.png | Kick Power | Two fighters seen from the side. The fighter on the left extends a long, almost horizontal kick toward the other fighter's midsection. Show enough of the standing leg to ground the pose. Use black gaps to separate both figures and add two small impact wedges at contact. |

## Production export after preview approval

- Export each approved icon to mtx/assets/img/skills/Phranakhon/Attribute/<node id>.png at 256 × 256 px, named after its node ID. Convert luminance to alpha with a white fill. Center the silhouette at about 80% of the canvas.
- The attribute skill slot positions the glyph in the 64 × 64 box at (40, 40) inside the 144 × 144 frame and clips it to the inner Union shape. The attribute frame uses a 0.8 scale relative to the box size.
- For integration after export, run node tools/skilltree/build-v6.mjs and update the skills-data.js version query in index.html.
