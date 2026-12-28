# Prague v0.4
Open Prague-v4.html directly in Edge or Chrome with WebGL 2. Assets are embedded. This is a fictional Prague district. Get at least 100 points and leave at the green circle to the south.

## Controls and cover
WASD moves. Hold Shift to run. Click for mouse look or right-drag to orbit. Scroll zooms. C recenters, Esc releases or pauses, R restarts, M toggles sound.
Hold E and release in green, then tap E in the second green window. Space cancels. Q highlights observers. F slows movement and blends in near two or more pedestrians. G spends one of three decoys.
X changes clothes at a locker when guards cannot see you. Use the same locker again for street clothes. The teal market uniform reduces witness suspicion around the central stalls. The purple hotel uniform shortens guard sight on the outer streets. Check the ON DUTY label. Sprinting disables the perk. Staff wearing your disguise can expose you after sustained observation. A chase also compromises your current uniform for the rest of that run.
Eight vehicles follow a one-way ring road, yield to people, and queue. Four more are parked. Cars are scenery and mobile cover, not player-controlled.

## Editing
Use Node.js 22 and npm ci followed by node build.cjs. The entry point is game.js. page.html controls the HUD. The packed files are GLB assets. rigs.dat is gzip-compressed JSON containing eight fitted skeletons, skin weights, geometry and three animation clips per outfit. textures.json contains base64 WebP textures. See the loader in game.js for the typed-array layout. Movement uses adapted CMU walk and run cycles, a separate idle animation and procedural hand targeting. Rebuilds need no external asset downloads.
Run node check.cjs for a browser smoke check. Run node testbuild.cjs before node win.cjs and node qa4.cjs to exercise the instrumented build with Microsoft Edge. Only the normal build should be shared with players. See LICENSES.txt for asset provenance and motion-data terms.
