# Run a saved Request from a storefront widget button

<!-- apiease-kb:start -->
A storefront widget can run a saved HTTP Request with POST, PUT, DELETE, PATCH, or OPTIONS. Each button calls `apiease.runRequest` with the saved Request handle. The widget helper sends a same-origin JSON POST to APIEase. The method configured on the saved Request determines the outbound HTTP method.

Use one section from [examples.html](examples.html) in each widget placement and use [button.js](button.js) as its JavaScript. The shared handler binds one button per placement and sends one request on click. It renders the result as text and leaves the button disabled when the execution completes. A definitive rejection from the widget endpoint (outer 400, 403, or 405) re-enables the button so you can correct the setup and click again.

| Button | Saved Request handle | Outbound method | Fictional address | Button-supplied body fields |
| --- | --- | --- | --- | --- |
| Create fixture | `ta9-create` | POST | `https://outbound.invalid/records` | `label: "Sample"` |
| Replace fixture | `ta9-replace` | PUT | `https://outbound.invalid/records/one` | `label: "Replacement", active: true` |
| Delete fixture | `ta9-delete` | DELETE | `https://outbound.invalid/records/one` | Omitted |
| Update fixture | `ta9-update` | PATCH | `https://outbound.invalid/records/one` | `active: false` |
| Check fixture options | `ta9-options` | OPTIONS | `https://outbound.invalid/records/one` | Omitted |

The JSON examples pass named fields as `bodyEmbedded`. Use a saved `Content-Type: application/json` and a JSON object body for POST, PUT, and PATCH. For DELETE and OPTIONS, the button omits the body group. In this configuration the outbound HTTP client (Axios) receives an empty object. This example does not establish a zero-byte request body.

Check the execution result status. An outbound 204 is an inner status within the widget endpoint's HTTP 200 JSON response. OPTIONS exposes execution status and data through the helper. Upstream headers such as `Allow` are unavailable in the widget result.

The button stays disabled after a non-success execution result or when the outcome cannot be confirmed. Check the Request logs and verify the outcome before opening a new placement to run it again. The helper does not retry automatically. This button guard is local to the placement and cannot prevent duplicates across reloads or tabs.
<!-- apiease-kb:end -->

## Set up the fixture

1. Configure a saved HTTP Request for the desired handle and outbound method. The addresses in the table are reserved fictional names for stubs.
2. Add a Storefront App Proxy trigger to that Request in APIEase and configure the appropriate access for the storefront audience.
3. In a Storefront widget, use a single markup section and the shared JavaScript. The widget App Block and App Embed load the request helper.

Use these examples with an isolated stub. Verification covered controlled offline fixtures. Browser placement, Shopify forwarding, and provider wire behavior remain unverified.
