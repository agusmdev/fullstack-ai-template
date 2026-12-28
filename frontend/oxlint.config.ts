import { defineConfig } from 'oxlint'

// This project is tested only end to end, against the real stack (e2e/).
// These rules make a mock, a fake backend or a unit-test runner a lint error.
const NO_MOCKS =
  'Tests here run end to end against the real backend and database (see e2e/fixtures.ts): no mocks, fakes or unit-test runners.'

const mockAndUnitTestLibraries = [
  'msw',
  'msw/*',
  '@mswjs/*',
  'playwright-msw',
  'nock',
  'sinon',
  'fetch-mock',
  '*-fetch-mock',
  'axios-mock-adapter',
  'miragejs',
  'pretender',
  'json-server',
  'vitest',
  'vitest/*',
  '@vitest/*',
  'jest',
  '@jest/*',
  '@testing-library/*',
  'jsdom',
  'happy-dom',
]

const noMockImports = { group: mockAndUnitTestLibraries, message: NO_MOCKS }

// Playwright APIs that fake or rewrite network traffic, or replace page code.
const networkFakes = ['route', 'routeFromHAR', 'unroute', 'unrouteAll', 'routeWebSocket']
// Browser network APIs a test could replace or patch in the page.
const networkApiNames = 'fetch|XMLHttpRequest|WebSocket|EventSource|Response|Request|Headers'
const networkApis = `/^(${networkApiNames})$/`
// Chrome DevTools Protocol sessions: Fetch.fulfillRequest fakes any response.
const cdpSessions = ['newCDPSession', 'newBrowserCDPSession']
const networkNames = `/^(${networkApiNames}|${[...networkFakes, ...cdpSessions].join('|')}|fulfill)$/`
// Network classes whose prototype a test could patch: Response.prototype.json = …
const networkClasses = '/^(XMLHttpRequest|WebSocket|EventSource|Response|Request|Headers)$/'

// Files the linter checks with the e2e rules: everything Playwright or Node could load.
const e2eFiles = 'e2e/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}'

const USE_FIXTURES =
  "Import from './fixtures' (types too): every spec runs on the shared real-stack fixtures."
// Every package that exposes Playwright's test runner or browser API.
const playwrightEntryPoints = [
  '@playwright/test',
  'playwright',
  'playwright/test',
  'playwright-core',
]
const playwrightSubpaths = ['@playwright/*', 'playwright/*', 'playwright-core/*']
const PLAYWRIGHT_IN_E2E_ONLY =
  'Playwright belongs in e2e/ only, where lint checks it for network fakes. Do not put test helpers in app code.'
const noPlaywrightImports = {
  patterns: [
    noMockImports,
    { group: [...playwrightEntryPoints, ...playwrightSubpaths], message: PLAYWRIGHT_IN_E2E_ONLY },
  ],
}

// App code that specs may import. Anything else under src/ could hide a
// network fake from the e2e rules, so specs cannot import it.
const SRC_IMPORTS =
  'Specs may import only API endpoints, auth constants and types from src/. Put test helpers in e2e/.'
const restrictedSrcImports = {
  regex: '^(@/|(\\.\\./)+src/)(?!(lib/api-endpoints|lib/auth|types/[\\w-]+)$)',
  message: SRC_IMPORTS,
}

// Playwright methods that fake the backend, inject page code or render fake HTML.
const fakingProperties = [
  ...[...networkFakes, 'fulfill'].map(property => ({
    property,
    message: `${NO_MOCKS} ${property}() fakes the backend; seed data through the real API instead.`,
  })),
  {
    property: 'addInitScript',
    message: `${NO_MOCKS} Init scripts can stub fetch in the page. To sign in, use the authedPage or loginAs fixture.`,
  },
  {
    property: 'addScriptTag',
    message: `${NO_MOCKS} Injected scripts can stub fetch in the page.`,
  },
  ...cdpSessions.map(property => ({
    property,
    message: `${NO_MOCKS} A CDP session can intercept and fake network traffic (Fetch.fulfillRequest).`,
  })),
  {
    property: 'setContent',
    message: `${NO_MOCKS} setContent() renders fake HTML in place of the app; open a real page with goto().`,
  },
]

// The recommended rules of ESLint and typescript-eslint, by their oxlint names.
export default defineConfig({
  plugins: ['typescript'],
  // oxlint has no `no-restricted-syntax`, and its `no-restricted-imports` has no
  // look-ahead in `regex`. This plugin runs ESLint's own versions. oxlint's
  // plugin support is alpha: e2e/support/lint-canary.ts fails the lint when a
  // rule stops working.
  jsPlugins: [{ name: 'eslint-js', specifier: 'oxlint-plugin-eslint' }],
  // Only the rules below run.
  categories: { correctness: 'off' },
  options: { reportUnusedDisableDirectives: 'error' },
  env: { builtin: true },
  ignorePatterns: [
    'node_modules/**',
    '.output/**',
    '.tanstack/**',
    'dist/**',
    'build/**',
    'playwright-report/**',
    'test-results/**',
    'blob-report/**',
    '*.config.ts',
    '*.config.js',
  ],
  rules: {
    'constructor-super': 'error',
    'for-direction': 'error',
    'getter-return': 'error',
    'no-async-promise-executor': 'error',
    'no-case-declarations': 'error',
    'no-class-assign': 'error',
    'no-compare-neg-zero': 'error',
    'no-cond-assign': 'error',
    'no-const-assign': 'error',
    'no-constant-binary-expression': 'error',
    'no-constant-condition': 'error',
    'no-control-regex': 'error',
    'no-debugger': 'error',
    'no-delete-var': 'error',
    'no-dupe-class-members': 'error',
    'no-dupe-else-if': 'error',
    'no-dupe-keys': 'error',
    'no-duplicate-case': 'error',
    'no-empty': 'error',
    'no-empty-character-class': 'error',
    'no-empty-pattern': 'error',
    'no-empty-static-block': 'error',
    'no-ex-assign': 'error',
    'no-extra-boolean-cast': 'error',
    'no-fallthrough': 'error',
    'no-func-assign': 'error',
    'no-global-assign': 'error',
    'no-import-assign': 'error',
    'no-invalid-regexp': 'error',
    'no-irregular-whitespace': 'error',
    'no-loss-of-precision': 'error',
    'no-misleading-character-class': 'error',
    'no-new-native-nonconstructor': 'error',
    'no-nonoctal-decimal-escape': 'error',
    'no-obj-calls': 'error',
    'no-prototype-builtins': 'error',
    'no-redeclare': 'error',
    'no-regex-spaces': 'error',
    'no-self-assign': 'error',
    'no-setter-return': 'error',
    'no-shadow-restricted-names': 'error',
    'no-sparse-arrays': 'error',
    'no-this-before-super': 'error',
    'no-unexpected-multiline': 'error',
    'no-unreachable': 'error',
    'no-unsafe-finally': 'error',
    'no-unsafe-negation': 'error',
    'no-unsafe-optional-chaining': 'error',
    'no-unused-labels': 'error',
    'no-unused-private-class-members': 'error',
    'no-unused-vars': 'error',
    'no-useless-backreference': 'error',
    'no-useless-catch': 'error',
    'no-useless-escape': 'error',
    'no-with': 'error',
    'require-yield': 'error',
    'use-isnan': 'error',
    'valid-typeof': 'error',
    'no-array-constructor': 'error',
    'no-unused-expressions': 'error',
    'typescript/ban-ts-comment': 'error',
    'typescript/no-duplicate-enum-values': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-extra-non-null-assertion': 'error',
    'typescript/no-misused-new': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-non-null-asserted-optional-chain': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/no-this-alias': 'error',
    'typescript/no-unnecessary-type-constraint': 'error',
    'typescript/no-unsafe-declaration-merging': 'error',
    'typescript/no-unsafe-function-type': 'error',
    'typescript/no-wrapper-object-types': 'error',
    'typescript/prefer-as-const': 'error',
    'typescript/prefer-namespace-keyword': 'error',
    'typescript/triple-slash-reference': 'error',
  },
  overrides: [
    {
      // TypeScript itself reports what the rules set to "off" look for.
      files: ['**/*.{ts,tsx,mts,cts}'],
      rules: {
        'constructor-super': 'off',
        'getter-return': 'off',
        'no-class-assign': 'off',
        'no-const-assign': 'off',
        'no-dupe-class-members': 'off',
        'no-dupe-keys': 'off',
        'no-func-assign': 'off',
        'no-import-assign': 'off',
        'no-new-native-nonconstructor': 'off',
        'no-obj-calls': 'off',
        'no-redeclare': 'off',
        'no-setter-return': 'off',
        'no-this-before-super': 'off',
        'no-unreachable': 'off',
        'no-unsafe-negation': 'off',
        'no-var': 'error',
        'no-with': 'off',
        'prefer-const': 'error',
        'prefer-rest-params': 'error',
        'prefer-spread': 'error',
      },
    },
    {
      // React rules apply to app code only: Playwright fixtures call `use()`,
      // which react-hooks would report as a hook call.
      files: ['src/**/*.{ts,tsx}'],
      plugins: ['react', 'jsx-a11y'],
      rules: {
        'react/display-name': 'error',
        'react/jsx-key': 'error',
        'react/jsx-no-comment-textnodes': 'error',
        'react/jsx-no-duplicate-props': 'error',
        'react/jsx-no-target-blank': 'error',
        'react/jsx-no-undef': 'error',
        'react/no-children-prop': 'error',
        'react/no-danger-with-children': 'error',
        'react/no-direct-mutation-state': 'error',
        'react/no-find-dom-node': 'error',
        'react/no-is-mounted': 'error',
        'react/no-render-return-value': 'error',
        'react/no-string-refs': 'error',
        'react/no-unescaped-entities': 'error',
        'react/no-unknown-property': 'error',
        'react/no-unsafe': 'off',
        'react/react-in-jsx-scope': 'off',
        'react/rules-of-hooks': 'error',
        'react/exhaustive-deps': 'warn',
        'react/static-components': 'error',
        'react/use-memo': 'error',
        'react/preserve-manual-memoization': 'error',
        'react/incompatible-library': 'warn',
        'react/immutability': 'error',
        'react/globals': 'error',
        'react/refs': 'error',
        'react/set-state-in-effect': 'error',
        'react/error-boundaries': 'error',
        'react/purity': 'error',
        'react/set-state-in-render': 'error',
        'react/unsupported-syntax': 'warn',
        'jsx-a11y/alt-text': 'error',
        'jsx-a11y/anchor-ambiguous-text': 'off',
        'jsx-a11y/anchor-has-content': 'error',
        'jsx-a11y/anchor-is-valid': 'error',
        'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
        'jsx-a11y/aria-props': 'error',
        'jsx-a11y/aria-proptypes': 'error',
        'jsx-a11y/aria-role': 'error',
        'jsx-a11y/aria-unsupported-elements': 'error',
        'jsx-a11y/autocomplete-valid': 'error',
        'jsx-a11y/click-events-have-key-events': 'error',
        'jsx-a11y/heading-has-content': 'error',
        'jsx-a11y/html-has-lang': 'error',
        'jsx-a11y/iframe-has-title': 'error',
        'jsx-a11y/img-redundant-alt': 'error',
        'jsx-a11y/interactive-supports-focus': [
          'error',
          {
            tabbable: [
              'button',
              'checkbox',
              'link',
              'searchbox',
              'spinbutton',
              'switch',
              'textbox',
            ],
          },
        ],
        'jsx-a11y/label-has-associated-control': 'error',
        'jsx-a11y/media-has-caption': 'error',
        'jsx-a11y/mouse-events-have-key-events': 'error',
        'jsx-a11y/no-access-key': 'error',
        'jsx-a11y/no-autofocus': 'error',
        'jsx-a11y/no-distracting-elements': 'error',
        'jsx-a11y/no-interactive-element-to-noninteractive-role': [
          'error',
          { tr: ['none', 'presentation'], canvas: ['img'] },
        ],
        'jsx-a11y/no-noninteractive-element-interactions': [
          'error',
          {
            handlers: [
              'onClick',
              'onError',
              'onLoad',
              'onMouseDown',
              'onMouseUp',
              'onKeyPress',
              'onKeyDown',
              'onKeyUp',
            ],
            alert: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
            body: ['onError', 'onLoad'],
            dialog: ['onKeyUp', 'onKeyDown', 'onKeyPress'],
            iframe: ['onError', 'onLoad'],
            img: ['onError', 'onLoad'],
          },
        ],
        'jsx-a11y/no-noninteractive-element-to-interactive-role': [
          'error',
          {
            ul: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
            ol: ['listbox', 'menu', 'menubar', 'radiogroup', 'tablist', 'tree', 'treegrid'],
            li: [
              'menuitem',
              'menuitemradio',
              'menuitemcheckbox',
              'option',
              'row',
              'tab',
              'treeitem',
            ],
            table: ['grid'],
            td: ['gridcell'],
            fieldset: ['radiogroup', 'presentation'],
          },
        ],
        'jsx-a11y/no-noninteractive-tabindex': [
          'error',
          { tags: [], roles: ['tabpanel'], allowExpressionValues: true },
        ],
        'jsx-a11y/no-redundant-roles': 'error',
        'jsx-a11y/no-static-element-interactions': [
          'error',
          {
            allowExpressionValues: true,
            handlers: ['onClick', 'onMouseDown', 'onMouseUp', 'onKeyPress', 'onKeyDown', 'onKeyUp'],
          },
        ],
        'jsx-a11y/role-has-required-aria-props': 'error',
        'jsx-a11y/role-supports-aria-props': 'error',
        'jsx-a11y/scope': 'error',
        'jsx-a11y/tabindex-no-positive': 'error',
      },
    },
    {
      files: ['**/*.{ts,tsx,js,jsx}'],
      rules: {
        'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
        'typescript/no-explicit-any': 'warn',
        'no-restricted-imports': ['error', noPlaywrightImports],
        'no-restricted-properties': ['error', ...fakingProperties],
      },
    },
    {
      // Every file type Playwright or Node could load from e2e/, not only .ts.
      files: [e2eFiles],
      rules: {
        'no-restricted-imports': 'off',
        'eslint-js/no-restricted-imports': [
          'error',
          {
            paths: playwrightEntryPoints.map(name => ({ name, message: USE_FIXTURES })),
            patterns: [
              noMockImports,
              restrictedSrcImports,
              { group: playwrightSubpaths, message: USE_FIXTURES },
            ],
          },
        ],
        'no-restricted-properties': [
          'error',
          ...fakingProperties,
          {
            property: 'waitForTimeout',
            message: 'Do not sleep. Wait for the visible result with expect(...), which retries.',
          },
        ],
        'eslint-js/no-restricted-syntax': [
          'error',
          // Replacing the browser's network APIs: window.fetch = …, window['fetch'] = …,
          // Object.assign(window, { fetch }), Reflect.set(window, 'fetch', …), defineProperty(…).
          {
            selector: `AssignmentExpression > MemberExpression.left[property.name=${networkApis}]`,
            message: `${NO_MOCKS} Do not replace the browser's network APIs.`,
          },
          {
            selector: `Property[key.name=${networkApis}]`,
            message: `${NO_MOCKS} Do not replace the browser's network APIs.`,
          },
          // Patching a network class: Response.prototype.json = …, XMLHttpRequest.prototype.open = …,
          // window.Response.prototype, Object.defineProperty(Response.prototype, …).
          {
            selector: `MemberExpression[property.name='prototype']:matches([object.name=${networkClasses}], [object.property.name=${networkClasses}])`,
            message: `${NO_MOCKS} Do not patch the browser's network classes.`,
          },
          // A string naming a network API or a Playwright interception method, used
          // to reach it: window['fetch'], Reflect.set(…, 'fetch'),
          // `const r = 'route'; (page as any)[r](…)`. Plain strings such as
          // resourceType() === 'fetch' or { name: 'Request' } are fine.
          ...[
            `MemberExpression[computed=true] > Literal.property[value=${networkNames}]`,
            `MemberExpression[computed=true] > TemplateLiteral.property > TemplateElement[value.cooked=${networkNames}]`,
            `CallExpression[callee.object.name=/^(Reflect|Object)$/] > Literal[value=${networkNames}]`,
            `VariableDeclarator > Literal.init[value=${networkNames}]`,
            `VariableDeclarator > TemplateLiteral.init > TemplateElement[value.cooked=${networkNames}]`,
          ].map(selector => ({
            selector,
            message: `${NO_MOCKS} Do not reach network APIs or route() by name.`,
          })),
          // CDP network commands ('Fetch.enable', 'Fetch.fulfillRequest', 'Network.…'),
          // in case a CDP session is reached another way.
          {
            selector: String.raw`:matches(Literal[value=/^(Fetch|Network)\./], TemplateElement[value.cooked=/^(Fetch|Network)\./])`,
            message: `${NO_MOCKS} Do not send CDP network commands.`,
          },
          // page.evaluate('window.fetch = …') hides code from these rules: pass a function.
          {
            selector:
              'CallExpression[callee.property.name=/^(evaluate|evaluateHandle|evaluateAll|\\$eval|\\$\\$eval)$/] > :matches(Literal, TemplateLiteral).arguments:first-child',
            message: 'Pass a function to evaluate(), not a string of code, so lint can check it.',
          },
          {
            selector: 'ImportExpression',
            message: `${USE_FIXTURES} Use static imports.`,
          },
          {
            selector: "CallExpression[callee.name='require']",
            message: `${USE_FIXTURES} Use static imports.`,
          },
          // retries: 0 in playwright.config.ts. A flaky test is a bug to fix, not to
          // retry: test.describe.configure({ retries }) would hide it.
          {
            selector: "Property:matches([key.name='retries'], [key.value='retries'])",
            message: 'Do not set retries. A flaky test is a bug to fix, not to retry.',
          },
          // Every test runs, every time. A test that cannot pass is a bug to fix or delete.
          {
            selector: 'MemberExpression[property.name=/^(skip|fixme|only|fail)$/]',
            message:
              'Do not skip, fixme, fail or focus tests. If you truly must, add an oxlint-disable-next-line comment that says why.',
          },
        ],
      },
    },
    {
      // fixtures.ts is the one file that wraps @playwright/test for the specs.
      files: ['e2e/fixtures.ts'],
      rules: {
        'eslint-js/no-restricted-imports': [
          'error',
          {
            paths: playwrightEntryPoints
              .filter(name => name !== '@playwright/test')
              .map(name => ({ name, message: USE_FIXTURES })),
            patterns: [
              noMockImports,
              restrictedSrcImports,
              { group: [...playwrightSubpaths, '!@playwright/test'], message: USE_FIXTURES },
            ],
          },
        ],
      },
    },
    {
      // Generic <label> wrapper: callers associate it with a control via htmlFor.
      files: ['src/components/ui/label.tsx'],
      plugins: ['jsx-a11y'],
      rules: { 'jsx-a11y/label-has-associated-control': 'off' },
    },
  ],
})
