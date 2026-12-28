# Theme attributes during React hydration

The root layout renders a light theme. An inline script reads a saved dark
theme before hydration. The Chromium check compares ordinary hydration and
Fast Refresh with a deliberately mismatched text node outside Suspense. It also
measures whether a layout effect can restore the theme after recovery.

The hosted workflow runs Next.js 16.5.3 and 16.6.0-canary.38, with Strict Mode
enabled and disabled. It records attribute mutations, script and effect calls,
hydration diagnostics, and the value after React commits.
