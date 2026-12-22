// The prototype kit: what prototypes on a canvas import, besides React, their system's runtime and
// Phosphor icons. Published and pinned per canvas version like a system's runtime, so a published
// prototype replays the same after the kit changes. GUIDE.md says how a prototype is laid out.

import { installDeterminism } from "./clock";

// Before any screen's module runs: the fixed clock and seeded randomness.
installDeterminism();

export { now, today, TODAY, id, randomNumber } from "./clock";
export { createDb, MockDb, Table, type Db, type Row, type Tables } from "./db";
export { Scenario, scenario, seed } from "./scenario";
export { flow, step, keyFor, type Flow, type Step, type StepOptions } from "./flow";
export { http, HttpResponse, delay, type Handler, type Resolver, type ResolverInfo } from "./http";
export { Link, navigate, useNavigate, useRoute, useParams, useDb, useViewAs, useControls, useQuery, api, ApiError } from "./react";
export { boot, type BootConfig } from "./boot";
