## Plan: Custom Client Logger Library

Build a Pino-based logger library for client-side services that initializes early, asynchronously waits for the flowEventService to be ready, incorporates environment variables for configuration, and provides a simple import-and-use interface with pre-loaded metadata.

**Steps**
1. Update package.json to include necessary dependencies and scripts for building/bundling the client-side library (e.g., add webpack or similar for browser compatibility).
2. Refactor src/index.ts to export a default logger instance instead of a class, ensuring it's ready to use upon import.
3. Implement asynchronous initialization: On import, start the logger with basic Pino setup using env variables (baseURL, logsRoute, serviceName) for configuration.
4. Add polling mechanism in the logger to check if flowEventService is initialized (e.g., check if flowEventService.getCubeName exists and returns data), and once ready, populate metadata (cubeName, cubeUniqueName, userName).
5. Modify logging methods (info, error, etc.) to include the metadata once available, falling back to basic logs if not.
6. Handle flowEventService import properly: Assume it's from a separate module (e.g., './flowEventService'), and import it dynamically or conditionally to avoid circular dependencies.
7. Add TypeScript types for logger settings, metadata, and flowEventService interface.
8. Implement intervaling as a private method to periodically check for flowEventService readiness without blocking the main thread.

**Relevant files**
- `package.json` — Update dependencies, add build scripts, ensure Pino is configured for browser.
- `src/index.ts` — Main implementation: export default logger instance, handle async init, polling, and logging with metadata.
- `src/flowEventService.ts` — (Assumed new file) Define or import the flowEventService interface and functions.

**Verification**
1. Run TypeScript compilation to check for errors.
2. Create a simple test script that imports the logger, simulates flowEventService initialization delay, and verifies logs include metadata once ready.
3. Test in a browser environment (e.g., via webpack dev server) to ensure client-side compatibility.
4. Check that env variables are read correctly (e.g., from process.env or window.env).

**Decisions**
- Use Pino for logging despite client-side, assuming bundling with tools like webpack for browser support.
- Polling for flowEventService readiness instead of events, as it's simpler and matches the "keep eye on" requirement.
- Export a singleton logger instance for "import and use" simplicity.
- Metadata includes cubeName, cubeUniqueName, userName from flowEventService; env vars used for logURL (baseURL + logsRoute), serviceName.
- Scope: Focus on core logging functionality; exclude advanced features like log levels beyond error/info unless specified.

**Further Considerations**
1. Browser compatibility: Confirm Pino's browser build works; if not, consider alternatives like console-based logger with remote sending.
2. Error handling: What if flowEventService never initializes? Fallback to logs without metadata.
3. Security: Ensure env vars are not exposed in client bundles; use build-time injection.