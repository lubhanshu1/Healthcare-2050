# Healthcare Civilization 2050

An educational Next.js simulation by Lubhanshu. Use fictional measurements only. The visualisations and reference comparisons are illustrative. They do not diagnose conditions or operate medical devices.

## Explore the workspace

Select **Explore demo** to open the dashboard without a Supabase account. The digital twin has three sample activity scenarios. Use the simulation labs for digital humans, QML diagnostics, swarm medicine and infrastructure. Clinical contains follow-up, role-filtered demonstration records and sample report exports. Research contains the original publications and architect profile.

Drag a particle model or use arrow keys to rotate it. Use plus and minus to zoom, Space to toggle motion, and Home to reset the view. The renderer respects reduced-motion preferences, pauses offscreen and falls back to software rendering if WebGL 2 is unavailable.

## Access Secure Matrix

Use **Access Secure Matrix** on the sign-in page or dashboard, or open `/matrix` directly. Enter a fictional phrase such as `orbit`, select **Initiate Handshake**, then **Enter Network**. This public demonstration does not authenticate users or grant security clearance.

| Station | Tools |
| --- | --- |
| Earth | Biological, genomic, neural, behavioral and environmental twins, biometric and behavioral scanners, simulated layer mapping, sample telemetry and a console with `scan`, `analyze` and `clear` |
| Moon | Dataset size, noise and correction sliders, classical and quantum timing estimates, cardiac and lipid scanners |
| Mars | Nine-node Hamiltonian circuit with a selectable start, animated traversal, stop and replay |

## Run locally

Use Node.js 22.14+ and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open [the local app](http://localhost:3000). Run `npm run build` to check the Next.js production build. Run `node --experimental-strip-types --test tests/simulations.test.mjs` to test the route solver, scaling calculations and particle buffers.

## Optional account sign-in

The original production domain uses the healthcare-2050 public browser configuration. It is restricted by origin in the app. Database privileges are enforced independently. Other origins default to demo access without configuration.

To override the public configuration or connect a different deployment, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in your deployment or an untracked `.env.local`. Existing `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurations also work. Keep privileged keys out of the browser and the repository. Rebuild after changing these values.

Enable email authentication and allow the app's root URL and its `/?flow=recover` URL as redirects for confirmation and recovery. For [passkeys](https://supabase.com/docs/guides/auth/passkeys), configure the relying party and trusted origins in Supabase. Sign in with email first, open the account avatar and select **Add a passkey**.

Without a configured client the form displays read-only sample credentials and opens the demo. With a configured client, email and passkey actions call Supabase Auth. **Explore demo** remains available separately.

Browser roles have no SELECT or INSERT privileges for `public.diagnostic_ledger`. The simulation stores entries locally in the browser, with separate storage keys for signed-in users and the original demo keys for guests. Signing out leaves local simulation entries on the device. This is unsuitable for real patient data. The role selector filters sample content only.
