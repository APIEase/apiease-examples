# Display a storefront GET response

<!-- apiease-kb:start -->
Show fictional pickup hours on a Shopify storefront. The button sends a same-origin GET through the Shopify app proxy. The `requestId` query parameter contains the saved APIEase request handle.

In a test shop, configure an active HTTP Request with method **GET** and the handle `demo-pickup-hours`. Point it at an isolated mock that returns only fictional data such as `{"hours":"10:00–16:00"}`. Add a **Storefront App Proxy** trigger to that request in APIEase admin and keep the default JSON response wrapper. The route is callable from the storefront, so use only data intended for public display.

Copy the snippet into a test theme section. The GET runs on click and displays the wrapper's `data` field as text. The button is disabled while the request is pending. An HTTP error, a failed APIEase execution status, or an unreadable response shows a fixed error message and re-enables the button.

```html
<button id="load-pickup-hours" type="button">Load pickup hours</button>
<pre id="pickup-hours-response" role="status"></pre>
<script>
  (() => {
    const button = document.getElementById('load-pickup-hours');
    const output = document.getElementById('pickup-hours-response');

    button.addEventListener('click', async () => {
      button.disabled = true;
      output.textContent = 'Loading pickup hours…';

      try {
        const query = new URLSearchParams({requestId: 'demo-pickup-hours'});
        const response = await fetch('/apps/apiease/integration/caller/call?' + query, {method: 'GET'});
        if (!response.ok) throw new Error('Storefront request failed');

        const {status, data} = await response.json();
        if (!Number.isInteger(status) || status < 200 || status >= 300 || data === undefined) {
          throw new Error('APIEase request failed');
        }

        output.textContent = JSON.stringify(data, null, 2);
      } catch {
        output.textContent = 'Unable to load pickup hours.';
      } finally {
        button.disabled = false;
      }
    });
  })();
</script>
```
<!-- apiease-kb:end -->

## Verify offline

From the repository root, run `node --test test/storefront-get-response.test.js`. The tests execute the snippet with a mock transport and synthetic responses. They require no Shopify shop or external service.
