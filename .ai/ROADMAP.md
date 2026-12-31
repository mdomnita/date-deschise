# Roadmap proposals

This file is a place for potential improvements, not a committed schedule or approved backlog. No dates or owners are implied.

- Consider introducing a shared API request helper to reduce repeated `fetch`/HTTP status handling, after documenting desired error semantics.
- Consider passing abort signals through CAEN/SIRUTA search service functions; CAEN currently creates a controller without passing its signal and SIRUTA requests are not cancelled.
- Consider runtime validation for external JSON if resilience to contract drift is needed; current TypeScript interfaces do not validate payloads.
- Consider adding automated tests and CI checks after selecting and authorizing a test setup.
- Consider reviewing README environment setup so the example base URL is clearly a placeholder or points to a verified public value, and removing/documenting the apparently unused map key variable.

These are opportunities observed during repository analysis, not development commitments.
