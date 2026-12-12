# OXO / brain and shader descent

The tunnel is an original GLSL material on a procedurally modelled 3D shell.
Visual references researched for this design: Inigo Quilez's deformed tunnel
(https://www.shadertoy.com/view/XdXGzn), and mrange's Starry planes and Disco Tunnel.
No third-party shader source, assets or remote shader embed are incorporated.
The MRI model and its attribution/license remain unchanged.
The shader's camera path follows the physical centreline; the original stack
content is rendered once as DOM and animated with GSAP.

## Neural matter revision

Visual references: BigWings' Aya Tunnel (documented in https://github.com/exsstas/Shadertoy-TD-ports), Jackie Li's Volumetric Space Tunnel (https://sites.google.com/seas.upenn.edu/jacquelineli/shadertoy), and Wet neural network interactive (linked in https://godotshaders.com/shader/neuronal-network-waves/). Direct Shadertoy rendering was not accessible during research. No source shader code was copied; commercial licensing was not assumed. The cortex material, folded throat geometry, particle trajectories and matching tunnel shading are original OXO implementation. The MRI source geometry/license are unchanged.

## Prismatic vault revision

The previous folded cylindrical tunnel and separate mouth have been replaced by an original continuous 84-unit prismatic vault, with an eight-sided flare, five changing chamber profiles (hexagonal, quadrangular, octagonal, pentagonal, hexagonal), seven inset architectural ribs and a matching centreline camera path. The walls use Three.js physical materials with environment reflections and original GLSL optical details. No new third-party source, shader or asset was imported. Earlier visual references are retained for historical attribution; this revision was designed in code, not copied from Shadertoy. Brain model, captions, and the original stack reading track remain unchanged.

## Synaptic Flux revision

The solid prismatic shell has been replaced by 80 continuous spatial ribbons (12 broad, 28 middle, 40 fine) and 2,700 animated points. The entrance curls into a fibre vortex; its centreline, camera trajectory, and all geometry share one coordinate system. Original GLSL handles moving light packets, depth attenuation and colour, with no imported shader or remote assets. The MRI-based cortex retains the licensed source geometry; 15 actual cross-sections, surface point scan and conceptual interior arcs animate as artistic effects, not medical measurements. The original typographic sequence, stack content and scroll linkage are retained.

## Physical neural interior revision

The open fibre vortex is replaced by a single organic folded 3D cavity. The 160×416 sampled shell uses a seamless procedural bump texture, restrained mineral/ceramic PBR materials, curvature-dependent vertex colours, sparse round surface fibres and real moving point lights. The camera travels the shell centreline and tracks its bends. On the brain, the three editorial shots use actual camera trucking and orbit with a stable world-space model. The MRI geometry is unchanged; the material uses fine grain and a noise-based progressive dissolve, with lower-intensity artistic scan overlays. No additional third-party assets or shaders. The title and stack reading track are unchanged.

## Aperture revision

The solid organic cavity is replaced by six opening sculptural petals and three massive swept metal wings, with three offset translucent optical fins. Each strip has two indexed skins and closed edges, varying cross-section, thickness, nonperiodic scale changes and matching edge inlays. PBR materials, original shader optical detail, and two moving point lights are used. The camera follows the common centreline with a small lateral drift and wider focal length in the open galleries. The existing brain, editorial beats and GSAP stack reading track are preserved. No imported shader, external artwork or static image.

## Data Gallery revision

At the user's request, replace the abstract Aperture sculpture with a direct architectural adaptation of the current Biblioteche and Musei implementation (libraryJourneyScene.js and museumJourneyScene.js at 494fb3d). Shared conventions: exact dark solid and blue-grey outline palette, regular illuminated bays, unobstructed axial camera, 46-degree desktop / 62-degree portrait lens, low fog density, instanced architecture, recessed exhibits and a monumental final hall with a point-cloud sculpture. The gallery is rotated by -90 degrees around X to retain the existing vertical descent; equipment replaces books and museum exhibits. The brain, GSAP editorial beats and reading track are retained. The other portfolio pages are not modified.

## Unified architectural entrance

The MRI brain introduction now leads into the same architectural system as Data Gallery, directly following the approved library and museum corridors. The initial point assembly remains isolated; the exhibition hall fades in with the first editorial chapter. The entrance uses shared gallery material and instanced geometry functions, recessed physical exhibits, dark walls, axial floor joints, light rails, and a real square opening matched to the first gallery frame. Floating UI, volumetric glow and rings from the former observatory are no longer part of the rendered entrance. Brain geometry, all three text beats, the original vertical camera descent and the stack content are retained. The opening point cloud uses 22,000 samples from the licensed MRI mesh, and the camera orbit and lighting are restrained to match the portfolio. No other portfolio page is edited.

## Architectural refinement

The approved unified entrance is retained and refined with three solid extruded vaulted arches, continuous piers and illuminated inner reveals. Two shallow deck panels slide laterally along the physical floor to expose the existing square data-gallery opening before the downward camera movement. The deck, portal frames and tunnel remain in one coordinate system. The MRI surface assembles with a top-to-bottom local-space scan and matching particle timing instead of an all-over dissolve. The rig respects the normalized geometry's lower bound above the closed deck. No new external assets; all original captions, gallery equipment, final room, and other portfolio pages are unchanged.

## Anatomical surface and scan revision

The active brain renderer now exclusively uses the original verified Nevit Dilmen MRI-derived STL. It no longer creates the legacy procedural hemispheres, synthetic neural links, neon pulse nodes, transparent plastic shell or floating rings. The actual indexed surface uses a rough matte material, curvature-based tonal shading, and restrained neutral light. The scan uses area-weighted triangle sampling (180,000 points desktop, 80,000 compact), interpolated surface normals, depth-writing point discs, and an opaque occluding surface. A lateral view at entry, a top-down scan reveal and a coordinated transition to the existing data gallery are retained. The hall, platform, tunnel geometry, original text and GSAP reading track are untouched. The source geometry itself is unchanged, and the original CC BY-SA 3.0 attribution is retained. If the original model cannot be loaded, the existing React fallback is used instead of inventing a substitute anatomy.
