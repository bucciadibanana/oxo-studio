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
