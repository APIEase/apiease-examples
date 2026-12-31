const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {test} = require('node:test');
const {runInNewContext} = require('node:vm');

function mountSnippet(fetch) {
  const example = path.join(__dirname, '../examples/shopify/storefront-get-response/README.md');
  const markup = readFileSync(example, 'utf8').match(/```html\n([\s\S]*?)\n```/)?.[1];
  const script = markup?.match(/<script>\n([\s\S]*?)\n<\/script>/)?.[1];
  assert.ok(script, 'Expected a copyable HTML snippet with an inline script');

  let click;
  const button = {
    disabled: false,
    addEventListener(event, handler) {
      assert.equal(event, 'click');
      click = handler;
    },
  };
  const output = {
    textContent: '',
    set innerHTML(_value) {
      assert.fail('The response must be rendered as text');
    },
  };
  const elements = new Map([
    ['load-pickup-hours', button],
    ['pickup-hours-response', output],
  ]);
  for (const id of elements.keys()) assert.ok(markup.includes(`id="${id}"`));

  // The snippet receives a stubbed fetch and no other network API.
  runInNewContext(script, {
    document: {getElementById: id => elements.get(id)},
    fetch,
    URLSearchParams,
  });
  return {button, output, click};
}

test('click sends one same-origin GET for the saved request handle', async t => {
  const fetch = t.mock.fn(async () => Response.json({status: 200, data: {hours: '10:00–16:00'}}));
  const {click} = mountSnippet(fetch);
  assert.equal(fetch.mock.callCount(), 0);

  await click();

  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, '/apps/apiease/integration/caller/call?requestId=demo-pickup-hours');
  assert.equal(options.method, 'GET');
});

test('shows loading while the request is pending, then renders JSON as text', async t => {
  let finishFetch;
  const fetch = t.mock.fn(() => new Promise(resolve => { finishFetch = resolve; }));
  const {button, output, click} = mountSnippet(fetch);
  const pending = click();
  assert.equal(button.disabled, true);
  assert.equal(output.textContent, 'Loading pickup hours…');

  const data = {hours: '10:00–16:00', note: '<b>Demo hours</b>'};
  finishFetch(Response.json({status: 200, data}));
  await pending;

  assert.equal(output.textContent, JSON.stringify(data, null, 2));
  assert.equal(button.disabled, false);
});

const failures = [
  ['a failing HTTP response', () => Response.json({status: 200, data: 'Demo'}, {status: 503})],
  ['a failed APIEase execution inside HTTP 200', () => Response.json({status: 404, data: 'Internal details'})],
  ['a response without data', () => Response.json({status: 200})],
  ['invalid JSON', () => new Response('<p>Unavailable</p>')],
  ['a rejected fetch', () => { throw new TypeError('Connection lost'); }],
];

for (const [reason, respond] of failures) {
  test(`shows a fixed error and enables retry after ${reason}`, async t => {
    const fetch = t.mock.fn(async () => respond());
    const {button, output, click} = mountSnippet(fetch);

    await click();

    assert.equal(output.textContent, 'Unable to load pickup hours.');
    assert.equal(button.disabled, false);
    assert.equal(fetch.mock.callCount(), 1);
  });
}
