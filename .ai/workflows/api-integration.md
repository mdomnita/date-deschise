# API integration workflow

## Initial analysis

- Read `AGENTS.md`, `docs/api-integration.md`, and `docs/data-domains.md`. Inspect the matching service, response types, consuming UI, environment configuration, and current error/loading behavior.
- Verify endpoint paths, parameters, status behavior, and response JSON from an authoritative contract or observed response. Do not infer a payload from the README alone.

## Implementation

- Add a typed function in the domain service and interfaces in `src/types/`. Check `response.ok`, construct parameters safely, and propagate errors for UI handling.
- Use `VITE_API_BASE_URL` for caen-api.ro. Keep ArcGIS integration in `arcgisGeocoding.ts` when it is the relevant provider. Thread `AbortSignal` through the full request only when cancellation is required.
- Implement clear loading, empty, not-found, and error states in the consumer. Avoid unrelated services/dependencies.

## Validation and docs

- Run `npm run lint` and `npm run build`; manually exercise the endpoint only with a usable API configuration. The repository currently has no test runner.
- Update API/domain/architecture docs and state records to match implemented behavior. Keep the app's API docs in sync if their content is affected.

## Completion criteria

- The verified contract is represented by the service/types/UI, checks and limitations are reported, and docs describe only implemented behavior.
