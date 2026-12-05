import { playwrightLauncher } from '@web/test-runner-playwright';
import { esbuildPlugin } from '@web/dev-server-esbuild';
import { fromRollup } from '@web/dev-server-rollup';
import rollupCommonjs from '@rollup/plugin-commonjs';

// React ships only CommonJS, and the test server serves ES modules, so the
// packages/react tests need React converted. Only React's own packages are
// touched. Their entry files choose a build with
// `if (process.env.NODE_ENV === 'production') require(...)`; replacing the
// variable first means only the development build loads. React's entry
// files re-export through that conditional `require`, so named imports
// aren't detectable: import React's modules by their default export.
const REACT_PACKAGES = ['react', 'react-dom', 'scheduler'];
const REACT_PATH = new RegExp(`/node_modules/(${REACT_PACKAGES.join('|')})/`);
const reactNodeEnv = {
    name: 'react-node-env',
    transform(context) {
        if (!REACT_PATH.test(context.path)) return undefined;
        return { body: context.body.replaceAll('process.env.NODE_ENV', '"development"') };
    },
};
const commonjs = fromRollup(rollupCommonjs);
const reactCommonjs = commonjs({
    include: REACT_PACKAGES.map((name) => `**/node_modules/${name}/**/*`),
    // React DOM's require('react') must get React itself, not a module namespace.
    requireReturnsDefault: 'preferred',
});

/** @type {import('@web/test-runner').TestRunnerConfig} */
export default {
    files: ['packages/*/src/**/*.test.ts'],
    nodeResolve: {
        exportConditions: ['browser', 'development'],
    },
    plugins: [
        esbuildPlugin({
            ts: true,
            target: 'es2022',
            tsconfig: 'tsconfig.base.json',
        }),
        reactNodeEnv,
        reactCommonjs,
    ],
    browsers: [
        playwrightLauncher({ product: 'chromium' }),
        playwrightLauncher({ product: 'firefox' }),
        playwrightLauncher({ product: 'webkit' }),
    ],
    testFramework: {
        config: {
            ui: 'bdd',
            timeout: '5000',
        },
    },
    coverage: false,
};
