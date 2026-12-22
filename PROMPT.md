# RINGS OF CRONUS
## A skating film you can play

Paste this entire brief into your coding agent. Build the actual world, implement its movement, play it, render the run from the game and inspect the resulting files. Make a separate project. Leave SIDEFALL and every earlier project intact. Do not publish, post or replace an existing release.

## 01 / The shot that sells the entire idea

The first frame is already moving.

An adult inline skater the size of your thumb leans into a fast carve across a sliver of clear ice in space. Four small amber lights on the skates describe two curved lines. Beneath the ice, thousands of little stones and bubbles are trapped at different depths. Then the camera passes the broken edge of the slab. The stones underneath keep moving. Some are tiny, some the size of buildings. There is nothing under the skater except a narrow frozen blade, an enormous amount of empty space and the peach, cream and slate-blue storms of a gas giant so large that only a section of its limb fits on screen.

On the first push a thin curl of white ice dust comes off the rear wheel. On the second push the ice ends.

The rider clears the fracture. For a fraction of a second their shadow disappears into the gap. A different piece of ice, rotating almost imperceptibly against the planet, catches the front skate. The rear skate follows. Knees compress. A loose tether taps the thigh. Through the landing, the camera lifts just enough to show the line ahead bending away for thousands of kilometres. The strip the rider is skating is one glint among millions. All of it makes the ring of Cronus.

Give the viewer that realization well before the fourth second. No titles, menu, loading overlay, studio logo, explanatory card, countdown, whip-pan or establishing montage in the film. First contact with the world is a human doing something beautifully impossible.

Build around one promise. Pick out a tiny piece of the sparkling ring in the distance, travel towards it and discover that it has a shape, a history, a shadow and a surface you can actually skate on.

## 02 / The world and the rules of the illusion

Cronus is a fictional planet with an enormous, finely divided ring system. Imagine a spacecraft photographer on the edge of a polar sunrise, a real Olympic speed skater, and the tactile detail of field footage from inside a glacier. The strangeness comes from scale, gravity and the way light behaves in the ice. Keep every fastener, footprint, crack and steering response grounded in an understandable physical cause.

The ring itself is the world. The riding surface is a broken stream of enormous ice plates moving in a common orbit. Some overlap into natural shelves. Others turn on their long axes. Between them are slow dunes of pulverized ice, iron-rich boulders, trapped fragments from an abandoned ring survey, and dark bands where almost no particles remain. The route crosses through the ring plane and returns along its upper surface.

Resist building a conventional road in space. Avoid asphalt, rails along every edge, floating race gates, repeating neon stripes, evenly spaced islands, fenced corridors, giant arrows, levitating collectibles, glowing cubes and identical jumps. No conventional city street, flower beds, indoor garden, crowd, spectators or familiar terrestrial props transplanted from an earlier project. Every location should belong to this particular planetary ring.

There is no race, countdown, failure screen, score, leaderboard, checkpoint HUD, fictional currency or task list. This is a place people open to see what is around the next bend. Make one gorgeous assisted route, two genuine shortcuts through the ice and at least three places where someone will naturally stop moving just to look.

The sole invented technology is the skater’s field coupler. At close range it can pull the skate carriages onto the mineral-rich layers beneath certain surfaces. That gives the player traction on a rotating slab, the inside of a curled wave and the underside of a moving rock. Make its operation legible through the angle of the skates, a change in bearing noise and a very small warm indicator near the heel. No magic rope. Loose material keeps its momentum. A drifting bolt outside the field carries on straight past the skater.

## 03 / Scale lock

Make everything read slightly smaller than the previous world, especially the rider, wheel housings and objects near the camera. The effect comes from composition, sensible object sizes and distance. Keep the rider a normally proportioned adult. Scaling down an entire scene and camera together changes nothing.

Use metres, seconds and radians internally. Set one world unit to one metre. Create a measurement view with a metre stick, the actual rider, one representative stone, one service hatch and one piece of the survey instrument. Hide that view in the final game and capture.

| Reference | Target |
| --- | --- |
| Adult standing height in boots | 1.77 m, plus a low-profile helmet |
| Helmet outer width | 0.235–0.255 m |
| Shoulder width including the jacket | 0.45–0.51 m |
| Backpack | 0.30 m wide, 0.405 m tall, 0.125 m deep |
| Gloves | Adult hand proportions, separated thumbs and curled fingers |
| Wheel diameter | 110 mm, three in a row per boot |
| Axle spacing, first to last | 0.245–0.265 m |
| Nearby ice grit | 1–9 mm, mainly shaded surface detail |
| Loose chips that can silhouette | 2–19 cm, infrequent larger fragments |
| Readable path width | 6–12 m in open areas, 2.8–4.2 m at intentional pinches |
| Nearby broken shelves | 2–16 m thick, 25–140 m long with irregular edges |
| Survey hatch clear opening | 1.95 m tall, 0.87 m wide |
| Wrecked telescope mirror | 38 m across, individual 2–4 m panels |
| Ring wave | 70–125 m from trough to crest, actual geometry |
| Shepherd moon | Several kilometres across, well outside the collision scene |

For the ordinary chase shot, measure the projected helmet-to-wheel height of the crouched rider. Aim for 21–26 percent of the picture height. At the opening use 23–24 percent. For the widest ring reveal briefly permit 16–19 percent while retaining a readable dark or bright silhouette against the background. At the closest point of the instrument passage allow 29–31 percent for one or two seconds. Avoid a giant head, enormous shoes and an upper body filling the lower half of the screen.

At 3840 × 2160, a 24 percent rider stands approximately 518 pixels high. At 1280 × 720 that becomes 173 pixels. At 712 × 400 it becomes 96 pixels. Check all three. At 400p the helmet, tucked posture, separate legs and two boots should still be distinguishable. Make the rider pop through light and color separation. Keep the size lock.

Start the camera 5.2–6.8 m behind the pelvis, 1.15–1.65 m above the local surface. Start at 49–55 degrees vertical field of view in landscape. Adapt the offset after measuring the actual framed result. Place wheel contact around the 73–79 percent scanline on a flat glide. Put the rider at 43–47 percent of screen width entering a right-hand vista. Reverse this for the opposite turn. Leave the direction of travel open. Show a long view past the body and enough foreground to feel the speed.

## 04 / The skater

Design an original adult orbital survey courier. Wiry, powerful hips and thighs, relaxed upper body. The jacket is sun-bleached persimmon technical fabric with a single warm ivory shoulder panel. The trousers are dark graphite, the boots near-black with visible amber urethane and a brushed titanium frame. A narrow, faded vermilion fabric tag trails from one locking clip. The helmet has an ivory ceramic shell, black perimeter seals, a smoked wraparound visor, tiny maintenance numbers and a split down the back where two panels meet. No exposed face in vacuum.

Build proper articulated anatomy. The pelvis, rib cage, shoulder blades, neck and head must have independent motion. Use one continuous deforming garment across each major joint. Skin sleeves to the upper arm, forearm and shoulder. Preserve elbow and knee volume when compressed. Use corrective poses for a deep crouch, crossovers, arm recovery, heel lift, airborne tuck and strong lateral reach. A bent knee must never read like a ball between two cylinders.

Model the profile of the hem, a folded collar over the suit seal, welded seam tape along the shoulders, a pocket flap that sits slightly proud of the thigh, gloved knuckle protection, a short breathable-looking textured outer layer over a sealed inner suit, overlapping boot cuffs and scuffed toe caps. Let the pack sit on the spine with real compression straps that wrap the ribs. Buckles use actual slots and straps with thickness. Give the lower corners of the pack slightly different wear. Put scratches where contact happens, grime near the wheel bearings, frost only on surfaces exposed to the cold.

Separate the materials. Coated fabric gets a broad soft grazing sheen and fine woven normals. Rubber stays dark and thick. The visor reflects the ring and rim of Cronus with a subtle bronze tint. Titanium catches a clean line along each chamfer. Make warm amber wheels translucent at the edges with solid hubs. Suppress subpixel repeating spokes at high speed. Keep the outer tire readable.

Use a restrained spring response for the pack and short tag. In vacuum there is no steady wind whipping fabric. Let the tag float when the skater is coasting and swing forward when the body brakes. Fold tension should follow the push. Compression wrinkles gather inside the elbow, stretch diagonally from the shoulder to the opposite hip, bunch behind the knee and unfold on extension.

## 05 / Make the movement worth replaying

Study the mechanics of inline speed skating. The loaded skate supports the body while rolling forward. The pushing leg extends diagonally to the side and slightly back. Recover the unloaded skate close beneath the pelvis before the next plant. Show the inside edge engage, heel rise, recovery arc, ankle roll and deliberate placement of the next wheel. On a committed bend, introduce outside-leg crossovers and let the shoulders counterbalance. Avoid a symmetrical running cycle or both boots sliding sideways in parallel.

Drive the phase by actual distance and effort. Blend idle balance, coast, alternating push, hard carve, crossover, braking drag, crouch, extension, tuck and landing. Use a slow quiet glide after a powerful start. A person moving fast does not need to pump their arms in every frame. Settle the hands near the knees on a long descent, one hand extending when the outside edge approaches a fracture.

Sample actual surface positions beneath the front and rear wheels. Solve ankle orientation from the contact plane, then knees and hips. Set knee poles anatomically forward. Pin the contact normal and constrain side-slip on the loaded skate while allowing forward rolling. Rotate wheels by travelled distance divided by radius. During flight preserve a decaying spin. On touchdown let the front and rear boots settle 40–90 ms apart. Compress through ankle, knee and hip over 100–180 ms, then rebound over 250–420 ms. Carry speed through a clean landing.

At the edge of the field the rider enters a brief inertial arc. An early release floats higher. Holding Catch selects a reachable patch that is facing the skates. Blend the new local up vector over the transfer, respect relative surface velocity and reject impossible turns. For a trick, allow one slow corkscrew, a flat 180 or a tucked 360. Show the head spotting the landing before the shoulders. Pulling arms close speeds rotation. Opening them checks it. Maintain angular continuity through the landing.

Let a beginner enjoy the first two minutes without knowing tricks. Let a skilled player choose a later release, carry speed around the side of a moving boulder and drop through an opening that is only visible from below.


## 06 / Build the ring at four scales

Use a floating origin around the rider. Keep collision and close geometry in a small, well-conditioned coordinate system. Store astronomical positions in doubles or split high and low coordinates. Rebase without disturbing particles, shadows, motion vectors, lens exposure, the camera spring or animation phase. Work in a local frame travelling with the ring so the rider's speed is measured against nearby ice. Nearby debris shares most of this orbital velocity. Relative motion should feel heavy and slow until an object passes close to the camera.

**Contact distance, 0–12 m.** Hairline stress cracks, white scrape marks, windless dust deposits, etched wheel tracks, frosted fracture lips, small trapped gas pockets, black flakes of basalt, fine strands of metallic mineral. The contact patch briefly polishes along a hard carve. Build a thin, fading pair of tactile tracks that conform to the moving parent slab and remain where the wheels ran.

**Near field, 12–180 m.** A real physical cluster of ice rafts, occasional spinning shards, dark meteorite cores, pressure ridges, ramps formed by buckled seams, closing and reopening spaces between plates, a chain of slowly tumbling survey markers. Hand-compose the silhouette from the camera and also inspect it from the alternate routes. Give moving masses enough clearance that an assisted player can pass without teleportation.

**Middle distance, 180 m–25 km.** Layer winding streams of smaller bodies, the triangular shadow of a broken research dish, occasional broad gaps revealing the planet and a shadowed moonlet with an irregular heavily cratered flank. The middle distance must respond visibly to translation. Some pieces occlude bright distant lanes. Keep the highest concentrations to the sides so they establish depth without filling the center with confetti.

**Orbital distance.** An oblate gas giant, its upper atmosphere, a razor-thin illuminated limb and multiple complete annular bands with gaps, graded optical depth, self-shadow and a distinct shadow across the planet. Derive their orientation from the same world-space plane used by the local ice stream. Where the ring crosses the limb, the near arc occludes the atmosphere and the far arc passes behind the planet. A tiny inner moon casts a soft dark ellipse into the cloud tops. Stars disappear behind solid bodies, fade under direct sunlight and return slowly in deep shadow.

Far geometry should show physically small translation parallax. Use a change of heading and large intervening objects to reveal the scale of Cronus. Never slide the entire planet sideways to fake speed. No static wallpaper or photograph attached to the camera. Every major landmark must have a stable world position and a predictable relationship to the others.

## 07 / The line through the world

Build a continuous connected journey of about 930–1,120 metres along the hero route. Tune length after measuring the real run. Keep the film between 55 and 59 seconds at natural speed. The timing below is the desired rhythm. Adapt the dimensions and momentum to achieve it. Never speed up the recorded game simply to reach a timestamp.

### 00.00–04.00 / A seam of daylight

Start on a banked shelf of almost clear pale blue ice. The horizon is canted by eight to twelve degrees at most. A dark seam crosses underneath the wheels at frame one. The rider is in the power phase of a push. Cronus fills roughly the upper right half, with a bright line of ring material tapering toward it. A nearby crooked ice spire races out of the left foreground within half a second, uncovering a view for hundreds of kilometres.

At roughly 0.8 seconds the rider reaches the broken lip. Clear a 4–7 m gap with a short, controlled transfer. A small stone below slides across the face of the planet, establishing depth. The landing is audible by the second second. As the rider carves off the landing the ring turns nearly edge-on. Its width collapses into a glowing horizon, then opens again as the route dips. Make the first frame, midair frame and first contact all good enough to stand on their own.

### 04.00–11.00 / The blue fracture

Dive down a natural split in a glacier-sized piece of ring ice. Deep cobalt walls rise unevenly to one side. The opposite side breaks apart into pointed windows. Narrow fracture planes catch the sun one after another as the camera moves. In one translucent wall, a dark metallic fragment hangs several metres beneath the surface. Its apparent position changes with viewing angle and the thickness of the ice. Give it a ring of radial cracks and a tail of trapped pulverized material.

A roller of refrozen ice becomes a jump. Let the rider pull the knees up, brush past an irregular overhang and land on the angled wall. Preserve the cold dark mass behind the light. The space in the middle must be readable even on a phone. At the end, one warm shaft of direct light crosses the suit and picks out the spray. The half-second of bright contact is the transition into the next space.

### 11.00–19.00 / The mirror cemetery

The fracture opens onto the remains of an enormous segmented astronomical telescope. Its primary mirror broke years ago. A dozen surviving honey-gold segments still follow the motion of the fractured mount. Two drift separately. One is missing, exposing a person-sized access ladder, honeycomb backing, cooling tubes, bundled ribbon cables, torn silver multilayer insulation and tiny alignment actuators.

Move the mirror at an angular rate low enough to board. The skater lands at the perimeter and rides the back of a curved structural rib, passing within a few metres of the mirror face. For about one second, we see the courier from the front in a passing facet while the real skater remains ahead of us. Make this reflection correctly reverse direction, include visible damage to the glass and disappear at a real panel edge. Limit full-resolution reflections to the facet that matters. Other facets can sample a stable local environment.

Leave an alternate line along the dark instrument spine. It is wider and slower, with a perfect view of the gold dish reflected in the helmet. A small interactive handwheel on the observation shelf turns the surviving mirror assembly a few degrees and sweeps a real patch of light across suspended debris. Let this happen without a dialogue box.

### 19.00–26.00 / The divided sea

The rider exits through the missing mirror segment and arrives at the edge of a channel where two streams of ring material travel at slightly different velocities. The nearer stream passes under the skater. The farther stream is a wide slow conveyor of rough red-black rock and deep blue ice. Let one large block overtake the route from the left, filling the outer third of the frame. The camera clears it just in time to expose a natural half-pipe.

Two paths are immediately readable. The high route traverses a bright cornice and gives an unbroken view of the planet. The low route drops through a crescent-shaped gap in the rock, close to black iron, lit only by light reflected from Cronus. Both remain available during actual play. Rejoin using the relative velocities of the surfaces. The rider should never land on empty space because an animation played at the wrong time.

### 26.00–35.00 / The standing wave

This is the signature of the film. A disturbed lane of the ring has buckled into a monumental curling wave made from overlapping glacial plates. It should look like a frozen breaker photographed inside the barrel, hundreds of times larger than the skater. Through seams in its roof, long thin bands of sunlight glide across the path. Separate the layers with deep blue occlusion, slivers of space, rock inclusions and a shifting veil of ice dust. Avoid an evenly extruded tunnel.

At the bottom, the rider leans hard into the curve. Over several seconds the wheels climb from level ground to a near-vertical bank and then to the inside of the overhanging lip. The camera follows the rider's direction while retaining enough of the planet's orientation for us to understand that the courier is now upside down. For a beat, an entire second river of debris runs above the helmet. We can see from the cut edge that it is moving in the opposite direction relative to us.

An optional release near the crest sends the player across the hollow center. The thin line on the far side is the faster landing. The easy line rides the inside curve all the way around. The camera must never pass through the wave or cut away to cover a difficult landing.

### 35.00–43.00 / The eclipse garden

Build a place in shadow that feels alive without plants. A dark iron core is covered in enormous transparent mineral fans, thin blue sheets that have grown from long fractures, naturally branching needles, hexagonal plates and white frost standing on edge. Think of a macro photograph of a snow crystal enlarged to cathedral scale. Make each formation rooted in the host rock. Vary growth direction with the fracture. Preserve thin translucency along the edges and dark inclusions at the base.

As the rider passes below the ring, the smallest moon moves in front of the sun. Direct light narrows to a crescent and vanishes. The sound drops to bearings, breathing and a low resonant note. Cool reflected planet light and the warm heel indicators become the dominant sources. The camera exposure takes a moment to adapt. A field of stars becomes visible between the fans. In the distance, a very faint blue aurora winds across Cronus below the atmospheric limb.

Bring a small rolling fragment into grazing contact with a mineral fin. A handful of splinters detach and continue on independent ballistic paths. They rotate with real depth and settle out of the shot. Leave a small irregular break in the parent mesh. The rider can trigger this in the game by brushing that particular edge.

### 43.00–51.00 / The bell

A hollow iron meteorite the size of a small arena rotates into view. It is naturally perforated. Through one opening we can see the sun returning. The inner walls have dense pitting, heat-darkened recesses, silvery metal exposed along worn edges and broken veins of ice. A survey team once anchored a bronze seismometer here. One long sensor cable still winds around the inner wall.

The courier transfers to the interior as the rock turns, rides past the instrument and taps its brass arm. For a second, a low tone rings inside the helmet and its harmonics join the soundtrack. A pulse of dislodged frost travels around the inside of the cavity. There is no sound magically carried through empty space. The vibration reaches the rider through the contact surface and suit.

Exit on an upward-facing lip. Perform one clean, readable aerial with a long extension and a single controlled rotation. Keep the planet and the line of landing in shot. The trick belongs to the rider. Give the camera a calm trajectory rather than spinning it to simulate one.

### 51.00–57.00 / The ring comes back

The skater touches down on a thin dark shelf as sunlight returns. The new perspective reveals something impossible to infer from the opening. The glowing band on the horizon is made of the exact layered forms we passed through. Identify the broken telescope in silhouette and the curling crest several hundred metres behind the upper lane. Let the player recognize the place.

At the final turn, a hairline arc of sunlight runs down the ice in front of the skater. The rider settles into the same phase of the same push as the opening. Design the last bend and the first bend as adjacent pieces of the same track. Match projected size, direction, camera velocity, light, wheel rotation and body phase. The first frame after the loop should simply be the next stride. No fade, end card, logo, forced camera pullback or duplicate frame.

If exact looping is impossible without damaging the movement, finish on a strong uninterrupted carve and clearly report that the cut is open. Never hide a bad join with a dissolve.


## 08 / The ice is the lead visual effect

Spend serious time here. On a pause frame with the rider temporarily hidden, the ice alone should be worth looking at.

Build three distinct ice families using related mineral chemistry.

* Dense old ice is steel-blue with rounded pressure bands, milky layers, dark protected cavities and a warm, shallow scattering edge under sunlight. Let it absorb red light over distance. A thin slab is nearly clear. A deep core becomes cobalt and eventually opaque.
* Young fracture faces have sharp ridges, small chipped planes, scalloped edges, silvery internal reflections and strong variation in thickness. Reveal a second fracture plane underneath the first. Track a crack across the top and down the exposed side so the volume reads as a single piece.
* Frosted contact ice looks chalky in shadow and turns softly luminous at grazing angles. Let the rider scrub through the white layer, exposing darker, glossier patches. Keep an occasional strip of hard transparent ice beside it so the two materials can be compared in the same frame.

In the highest setting, render the opaque scene into a linear HDR color and depth target. For major visible ice surfaces, estimate the thickness along a refracted ray using a back-face depth pass or an authored thickness volume. Use exponential absorption per color channel. Begin look development with a refractive index near 1.31 and adjust the artistic scattering independently. Fade invalid off-screen reads into a matching environment sample. Prevent nearby geometry, the skater and the entire background from leaking across a fracture silhouette. Avoid another whole-scene pass for every shard.

Use large signed-distance fracture fields or authored volume textures in a small number of hero slabs. Introduce actual separated geometry for major fracture walls. Add recessed branching microcracks, suspended bubble clusters, cloudy bands, thin anisotropic scratches aligned to previous motion and occasional embedded dark pebbles. The surface must change under a moving light. A painted crack in the base color should never be the only indication of depth.

Give a shattered fragment a fresh interior and an older, dirtier exterior. The two sides of the break should fit. Break off a few irregular chips with angular momentum and inherited surface velocity. Make them collide only where the player can reasonably see the impact. Reuse pooled physics bodies and return them when occluded or far outside the interaction region.

Use a restrained number of broad, stable glints. Cut glitter that sparkles independently at pixel scale. A bright line should move across a facet as the rider changes angle. The sun must disappear behind a thick shelf, return softly between two fragments and remain thinly visible through the translucent edge. Match the shadow to that same thickness.

## 09 / Rocks, minerals and wreckage

Silhouette first. Create at least a dozen recognizably different rock families before applying random transforms. Build chipped sedimentary slabs, porous iron, dark folded crust, nearly spherical pitted cores, crumbling breccia, jagged crystal spines and partially exposed inclusions. Derive rock layers, fissures, cavities and color from the same material field. Fracture ridges catch light. Cavities trap frost and stay darker. Keep roughness and albedo related without making them identical.

Close boulders need real silhouette erosion, undercuts, small tangential shelves and asymmetric cavities. A scaled sphere with noisy normals fails the test. Use authored or procedurally remeshed geometry in the contact zone, with detailed collision proxies that keep the wheel contact within a few centimetres of the visible surface. Inspect them from above, underneath and at skating speed.

For the broken telescope, establish a clear construction hierarchy. Primary trusses take the weight. Narrow bolts join the gusset plates. Cable looms run along the tubes, branch at real junctions and terminate in sockets. A torn corner of thermal foil still folds around its attachment. Insulation sits above the hardware. Nameplates sit on flatter surfaces. Only a few tiny maintenance lights survive. Avoid scattering meaningless rectangles across every panel.

Give every large piece a secondary scale cue. A handrail on a hulk, a line of inspection sockets along a rail, or an emergency release handle beside a hatch tells the viewer how far away it is. Place these where the camera will actually see them. Keep human hardware rare enough that the ring still feels wild.

## 10 / Cronus, light, exposure and depth

Make the planet beautiful without competing with the rider. Build a physically coherent sphere or ellipsoid with a slightly flattened profile. Design the cloud bands in latitude space with subtle shear, not a series of parallel stripes. Add ivory ammonia-colored streaks, warm tan storms, two broad gray-blue belts, one asymmetric dark oval with smaller vortices breaking around it, and fine turbulent wisps at their edges. Cloud shape should remain recognizable throughout the run.

Use a primary layer for mass, a thinner high-altitude haze layer and a few taller storms that cast soft shadows onto the lower layer. Animate at a believable rate. A giant storm should barely evolve during one minute. Let parallax, occultation, the ride and the eclipse produce most of the perceived change.

Make the sun a directional source with a small visible disc. Choose its location so the right edge of the opening helmet and the upper lip of the ice receive the same rim light. Use a softer broad bounced contribution from Cronus, varying with surface orientation and the illuminated fraction of the planet. A chamber lit by gold mirror panels gets a different fill from an open blue crevasse. Keep enough negative fill to sculpt the clothing. Preserve the darkest materials without washing out space.

Handle visibility of the sun consistently in the sky, material highlights, shadows, bloom and reflections. A metal panel blocking the disc should block the flare. During the eclipse reduce the direct contribution over a few seconds. Begin the exposure adaptation after the light actually falls. Protect both the black recesses of the instrument and the bright outer ring. Keep an intentional dark interval. Do not lift the entire render until the helmet looks self-lit.

Use a linear HDR pipeline with a tested filmic shoulder, sensible white balance and controlled saturation. Decode base colors and emissive artwork correctly. Keep roughness, normal, mask and depth data in linear space. Apply tone mapping and output encoding exactly once. Keep the warm suit readable under both sunlight and reflected blue. Hold the brightest white ice below featureless clipping. Distinguish warm edge, white frost and blue body in a single close view.

Space is clear. Use local plumes of dust and scattering in ice for depth. Reserve atmospheric haze for the gas giant and its limb. Avoid global blue fog, heavy chromatic aberration, giant lens streaks, pulsing sunbursts, dark vignettes or film grain added to conceal weak surfaces. The distant ring should still read as many bands after a low-bitrate encode.

## 11 / Three.js production requirements

Use Three.js and real-time graphics for all final gameplay and the film. Prefer a robust WebGL2 baseline with feature detection. Add a WebGPU option only if it can be verified on the available hardware. Record renderer, browser and dependency versions. Package local assets with the project so the game can launch without waiting on third-party hosts.

Generate original visual references if useful for developing the look. An attractive image establishes a target. Build actual meshes, materials, lighting, reflections and animation to meet it. Never paste the scene image into the game, stand a cutout upright beside the path, animate a photograph by warping it, replace the sky with a screen-locked image, or use a prerecorded sequence for an interactive section. No GIFs or billboard characters. A pause and a sideways camera move should reveal coherent volume, occlusion and light.

Use a small family of high-quality material graphs, authored vertex data and packed maps. Prefer filtered procedural detail over visible texture tiles. Provide sharp mip chains and anisotropic filtering for the skating surface. Adjust normal variance with distance. Apply specular anti-aliasing to the ice, metal and moving shards. Make long edges wide enough to survive at phone size. Keep thin trusses from crawling against the planet.

Shadow detail closest to the feet deserves the largest share of the shadow budget. Use a tight stable near cascade and a simpler farther cascade, or an equivalent measured approach. Snap shadow projections to texels. Add small contact occlusion at boot soles, under the pack, beneath plating and wherever a loose object touches the ground. Release the contact shadow when the boot lifts off. Do not glue a dark blob to the feet in free flight.

Separate the hero, near, middle and astronomical rendering budgets. Instance repeated debris with distinct rotations, scale distributions and weathering. Use clustered visibility, stable distance thresholds, geometry LOD with hysteresis and graceful handoff between ranges. Never delete visible objects to fix a frame spike. Keep the biggest silhouette and its shadow intact across transitions. Replace far glints with integrated light over a group of fragments once individual bodies become subpixel.

Build shader compilation, texture decode, physics data and input readiness into loading. Show a short, truthful progress state with an error message and a retry path if startup fails. Warm the ice, mirror, shadow, eclipse and particle materials before the opening push. Avoid synchronous GPU readback in play. Avoid per-frame geometry reconstruction and large allocations. Verify cold launch, cached launch, page reload, tab resume, resize, audio activation and context recovery.

The high preset should be crisp at the actual display resolution the hardware can sustain. Offer a lighter preset that reduces reflection refresh rate, secondary scatter samples, distant asteroid counts and shadow reach before changing resolution. Preserve the skater, geometry near the wheels, main ice shader, ring and major landmarks in both. Show the user which setting is running. Measure median and 95th-percentile frame times on the target device. Never claim universal 60 fps or zero lag.

## 12 / Controls, surface contact and exploration

Move immediately after the player presses Ride. Offer Watch the run separately. The opening route should coast at a useful pace without holding a key. Give the player real steering authority. A gentle line assist can support a new rider, but let them visibly choose a side, skate around a formation, stop at a lookout, turn around and re-enter a branch.

| Input | Behavior |
| --- | --- |
| W or up | Push to build momentum. Ease into acceleration. |
| A and D or left and right | Carve with a progressive steering curve. |
| S or down | Drag the rear skate to brake, then hold still on the attached surface. |
| Space | Jump on tap. A short hold loads the legs before release. |
| Shift or right mouse | Catch a visible reachable surface. Hold for forgiving assisted transfers. |
| Q and E | Initiate a controlled left or right rotation in flight. |
| Mouse drag or right stick | Look around, with a soft return when released. |
| F or controller action | Operate nearby survey equipment or settle at a lookout. |
| C | Slow exploration pace. Retain steering and full detail. |
| R | Retry at the most recent safe surface. Hold to reset to the opening. |
| P or Escape | Pause and adjust steering, camera roll, assist, graphics and sound. |
| M | Toggle audio without interrupting the simulation. |

Provide analog controller support and landscape touch controls with a broad steering area, brake, jump and Catch. Keep the center and horizon clear. Use small contextual prompts only while learning an action. Hide every prompt in the recording. Keep the same mechanic underneath.

Use fixed simulation steps around 120 Hz, bounded catch-up and interpolated rendering. Store a stable local pose when attached to a moving surface. Transform it by the surface's actual translation and rotation every simulation tick. Include the angular velocity at the contact point when the rider detaches. Sweep the body and wheel volumes through the interval. Use continuous collision on moving plates and thin obstacles. Test glancing hits, head clearance, side impacts and two objects converging.

When a catch is requested, evaluate distance, closing velocity, line of sight, facing direction, approach angle and the landing patch's future position. Reject candidates behind a wall or beyond the true capture range. Leave a small input buffer on both sides of the intended window. Blend alignment into contact. Avoid an instantaneous snap onto a surface that happened to be closest.

A missed transfer should create a believable lower recovery line where geometry permits. Elsewhere, let a visibly restrained emergency field guide the rider to the nearest safe shelf. Give an immediate retry. A beginner should rarely spend more than two seconds out of control. Never drop through a boulder, pass inside the telescope, skip ahead invisibly or leave the camera drifting in black space.

Build three quiet stops. Let the player settle on a clear ledge above a storm, brace inside a mirror gimbal and perch on a dark seam beneath the ring. At each stop, allow a full orbit of the camera without moving the rider. Make the slow motion of the ring visible. A held still view should stay beautiful for thirty seconds.


## 13 / Camera choreography

Use one continuous third-person camera in the hero run. Build a critically damped follow rig with independent translation, look-ahead, roll and lens responses. Estimate the next 0.3–0.65 seconds of movement and keep the future landing zone visible. Look slightly into a bend before the skater commits. Let the body drift across the frame a little. Avoid locking the helmet dead center.

The camera belongs to a skilled operator gliding with the rider. It can drift 0.4–1.2 m sideways to uncover the landing or let the player see through a fracture. It may settle closer to the ice for one push. It must not shake with every wheel, rotate with each trick, lurch as the riding surface changes or drift through a wall. Sweep a sphere for the camera, check the near-plane corners and resolve occlusions smoothly before they happen.

While riding the wave, parallel-transport the camera basis along the changing surface normal. Do not construct it from a fixed global up vector when the rider becomes inverted. Separate the orientation of the rider from the slower orientation of the camera. Preserve an identifiable planet limb or a strip of shadow as a reference. Offer a reduced-roll option during play.

Prefer spatial sharpness to artificial speed effects. Keep the rider, contact point and nearest landing area sharp. Use distance-appropriate mip filtering. If motion blur is tested, use real per-object motion vectors, a short shutter and a strict limit on the rider. Reject it if it obscures the wheels, fingers, cracks or ring particles at 400p. No radial zoom blur or synthetic camera shake.

## 14 / Sound that puts the audience inside the helmet

Write a completely original instrumental cue. Aim near 126 BPM. Thirty bars in 57 seconds gives a natural four-beat loop around 126.32 BPM. Let the music follow the validated run. Do not retime the body to fit a drum hit.

Open with a dry downbeat, the close rolling texture of clear ice and a two-note motif made from struck glass. Leave space around the first jump. Add warm bass under the first strong contact. Use a restrained breakbeat with human variation, a muted plucked figure and a long evolving analog chord. The fractured telescope introduces a distant bright harmonic answer. At the ring wave, widen the chords and bring the melody up an octave. Drop most percussion during the eclipse. Let the resonant bell become part of the arrangement before the full rhythmic return. Design the last pickup to lead naturally back into frame one.

Sound lives inside the sealed suit. Model structure-borne resonance, glove contact, a buckle tapping a hard shell, the subtle air pump, the dry tick of wheel bearings and the skater's controlled breathing. In free flight, cut the rolling sound and let the silence make the next landing feel heavier. Keep the skater out front. Give every contact a distinct transient and short body.

* Clear ice has a singing high edge, a thin carbon-frame resonance and almost no low-frequency grit.
* Frosted ice adds a granular scrape that increases with lateral slip and pressure.
* Iron has a short dark thump with a faint trailing resonance through the chassis.
* The telescope rib adds a pitched metallic knock and a loose rattle when a wheel crosses a joint.
* The coupler emits a small tuning sound as it locks. Avoid a loud arcade reward sound.
* The eclipse pulls the score inward, leaving a quiet low pulse and one audible breath.

Use speed, contact force, material, relative slip and individual wheel events to drive sound. Vary sample start, timbre and amplitude subtly. Do not loop one identical click at a fixed interval while the rider changes pace. Keep low-end energy centered. Review headphones, small speakers and mono. Export a clean music stem, a contact and environment stem, and a final 48 kHz stereo mix. Avoid clipping and leave a little true-peak headroom for AAC encoding.

## 15 / Production passes

**Pass one — prove the opening.** Make the first four seconds playable with the final rider scale, a convincing stance, a real gap, a rigid moving landing plate, final-quality near ice, one distant ring band, a shaded planet and a proper sun. Capture the start, release, midair separation, landing and exit. Check each from the side as well as from the chase view. Measure the rider in screen pixels and compare with section 03. Fix weak silhouettes and unrealistic contact before expanding the map.

**Pass two — prove the skating.** Run accelerations, brakes, early and late jumps, long turns in both directions, repeated direction changes, double taps, interrupted jumps and transfers to rotating surfaces. Test at low, variable and high display frame rates. Show a short debug recording with wheel contact, approach vectors, attachment state and hit surfaces. Remove debugging from the public build.

**Pass three — build the entire traversable ring.** Connect the fracture, telescope, divided streams, standing wave, eclipse garden, bell and return shelf. Give each a distinct silhouette, lighting rhythm, interaction and exit. Test travel in the unintended direction. Stop and rotate the camera every 100 m. Empty backs of props, stretched textures and artificial endings need actual fixes.

**Pass four — light the same world twice.** Check every section under the main sun and under eclipse lighting. Verify contact shadows, reflection alignment, planet occlusion, exposure adaptation, bright and dark ice, clothing folds and the absence of holes in the far ring. The scene must still function when the easiest light is taken away.

**Pass five — capture a reproducible run.** Record the real input stream, world seed, start state, selected line, camera settings and timing of material events. Feed the recording back through the normal simulation. Confirm that the boarding surfaces, jumps, shortcuts, trick landings and return match. Use a fixed-step offscreen render so a slow machine cannot drop film frames. Real-time performance and offline capture speed are separate measurements.

**Pass six — inspect motion, then refine.** Watch the beginning at full size and phone size. Scrub the jump a frame at a time. Inspect the mirror from entry to exit, the low line, the inverted transfer, eclipse onset, crystal pass and final loop. Look for wheel sliding, knee snapping, floating straps, intersections, texture shimmer, repeated frames, moving shadows, sudden levels of detail, blown highlights and unmotivated camera speed changes. Repair problems at the source. Recapture the affected range with matching simulation state and verify both joins.

## 16 / A master that survives the upload

Capture landscape at native 3840 × 2160, 60 progressively rendered frames per second, with 48 kHz stereo audio. A 57.000 second run contains exactly 3,420 frames. Render each one from the sim. Do not generate intermediate frames from optical flow or duplicate 30 fps footage. If the run duration changes, recalculate the exact number and verify the result.

Preserve a high-quality original master with appropriate bitrate for the complex moving ice, preferably a visually clean high-bitrate 10-bit HEVC master when the complete pipeline supports it. Keep the linear render and output color management consistent. Use a correctly tagged Rec.709 SDR delivery. Do not label an 8-bit source as a native 10-bit render. Do not upscale lower resolution frames and call them native 4K. Keep the highest-quality render.

Make a separate broadly compatible H.264 MP4 with AAC stereo, 4:2:0 and fast-start metadata. Preserve the master. Never make a platform copy by transcoding a previous small share export. Avoid a long identical frame on either end. Verify browser and ordinary player playback.

Run restrained local compression simulations from the final master or intended upload file. Include 1280 × 720 near 1.8 Mbps, 854 × 480 near 0.85 Mbps, 712 × 400 near 0.6 Mbps and 640 × 360 near 0.45 Mbps. Include a 30 fps derivative. Keep test files separate and identify them as local simulations. No claim of measured social-platform quality unless an actual platform encode has been reviewed with permission.

Check the first jump, frost spray, mirror seams, bronze hardware, tiny stars, planet gradients, the fast wave, dark eclipse and last turn. Watch consecutive frames as well as stills. If the ice turns into crawling noise, reduce the high-frequency normal amplitude and consolidate weak glints into larger facets. If the rider disappears, change the local value contrast or camera framing. If the stars boil, band-limit their brightness and apparent sizes. If the eclipse blocks up, protect the lower midtones. Never solve a problem by globally smearing the picture or sharpening every edge.

Verify that the entire file decodes, timestamps are monotonic, the frame cadence is consistent, audio runs to the end and the waveform is free of clipped transients. Record the measured frame count, duration, resolution, codec, color tags, approximate file size and any observed limitations. Play the production game with the main audio device enabled by a user gesture and verify that music, effects, mute and resume work.

## 17 / What to deliver

1. **RINGS OF CRONUS — Play** with a clean opening frame, Ride and Watch the run, keyboard and touch guidance, sound settings, an offline or local launch option and an honest compatibility note.
2. **RINGS OF CRONUS — First Orbit — 4K60** as the full-quality landscape master starting directly in motion.
3. **RINGS OF CRONUS — First Orbit — Share** as a separate compatible copy of the exact same run.
4. The source project, local assets, third-party notices, dependency versions, replay input, simulation seed and capture instructions.
5. The original music, contact and environment effects, and final stereo mix.
6. A short verification report with actual tests, observed performance, low-bitrate checks and any remaining shortcomings.

Check available disk and active renders before allocating a large capture. Stream frames directly into the encoder when storage is constrained. Preserve the user's files, earlier masters and project sources. Do not stop unrelated work or publish anything.

## 18 / Final approval test

Play the first four seconds muted at phone size. Can someone tell that a person has just jumped between two pieces of the ring of a planet? Do they understand which surface the wheels hit? Can they see the ring continuing far beyond the rider? Would they want to know what is on the other side of that blue crack?

Then take the controller, turn away from the showcase line, settle on the edge of a slab and watch Cronus for half a minute. If the place falls apart when the rider stops, keep building the place. If the picture works but the skates slide, fix the movement. If the physics works but the opening looks ordinary, recompose the shot.

The image to remember is one small human carving two fine lines through a ring large enough to circle a planet.
