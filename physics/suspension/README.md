# Suspension Lab

Serve the repository as described in the [course README](../../README.md#run-locally) and open /physics/suspension/index.html. It contains the compiled C module and works without a server. Select a car to edit its setup. The solid line is the selected car, the dashed line is the other car. Both run the same imposed test. Changing the test restores its default inputs. Scrub the time graph, choose any wheel or switch to an axle view. Export CSV includes 1,001 samples per vehicle.

## Build and verification

From this directory with Zig 0.13 and Node.js 18 or later, run

    zig cc -target wasm32-freestanding -O3 -Wl,--strip-all -nostdlib -fno-builtin -Wl,--no-entry -fvisibility=default -Wl,--export-dynamic chassis.c -o chassis.wasm
    node test.cjs

The app loads the checked-in chassis.wasm module directly. The tests use the compiled code. They check static loads, finite states, nonnegative normal forces, symmetric road response, pitch sign and steady load transfer on both presets. These are consistency checks and do not establish accuracy on real cars.

## Model

See Model & sources in the app for manufacturer references and modelling limits. The tunable calibration is illustrative. The independent settings for each axle apply symmetrically at both wheels. All quantities inside chassis.c are SI after input conversion. The parameter array follows the settings order in app.js, with test mode at 26. The four corners use FL, FR, RL, RR order.

Each state contains heave, pitch, roll, four unsprung heights and the corresponding velocities relative to static equilibrium. In the small-angle approximation body height at wheel i is z + x_i pitch + y_i roll. Each suspension adds incremental upward force to the body and opposite force to its wheel. The sprung CG location is adjusted for unsprung masses. Unilateral tyres clip the total load to zero. Road height is sampled by distance, so the rear wheels see the same surface a wheelbase later even when speed varies.

The applied moments use total mass times imposed acceleration times CG height. Quasi-static axle load change is m a h / wheelbase. Roll is driven by prescribed lateral acceleration with no yaw or steering solver. Speed and acceleration are imposed test inputs, not predictions of either engine, brakes or available grip. Ride height and linkage geometry are schematic. Full road inputs and all 48 output channels are implemented in chassis.c. Parameters are fixed within a run. Edits regenerate the complete time history.

## Photo rendering

photo.js uses separate clipping paths for the bodies and wheel centres. Photos load from their original hosts. The offline fallback draws each car using canvas paths. The strut and centre of gravity overlay is optional. Profile orientation follows the original image, with the Porsche facing right and Toyota facing left. The left/right buttons select the simulated side.

Image credits and sources are in the app’s Model & sources panel. Photos from Lorbek via JUST CARS and Toyota UK Media remain the property of their respective owners. Obtain appropriate reuse permission before redistribution.
