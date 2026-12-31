# k6 API performance scripts

These scripts are kept separate from the Playwright browser and functional API suites.

## Safety and target prerequisites

Do not use the repository's FakeStore or AwesomeQA public/demo targets. The project has no owned
API target. Execution requires all of the following:

1. A controlled, explicitly authorized non-production base URL, supplied in `K6_BASE_URL`.
2. `K6_TARGET_ENV` set to `local`, `development`, `test`, `qa`, or `staging`.
3. `K6_NON_PRODUCTION_AUTHORIZATION` set exactly to
   `I_HAVE_AUTHORIZATION_FOR_THIS_TARGET`.
4. Written authorization for the target, including the owners' approval to generate traffic.
5. Confirmation that read-only GET traffic is permitted for `/products` and `/products/1`.

There is no public or production default and no fallback. The scripts stop before sending any
request if required configuration is missing or if a known public/demo host is used. The scripts
send no credentials and do not modify data.

## Conservative profiles

These profiles are intentionally fixed and bounded:

| Profile | Peak VUs | Duration | Ramp profile |
| --- | ---: | ---: | --- |
| Smoke | 1 | 30 seconds | 10s at 1 VU, then 20s at 1 VU |
| Load | 5 | 2.5 minutes | 1→3→5→5→1 VUs |
| Stress | 10 | 2.5 minutes | 1→5→10→5→1 VUs |

The stress scenario is a bounded controlled stress run, not an unbounded stress test. Each VU
has one-second sleeps between iterations and 5-second HTTP timeouts.

## Measured behavior and thresholds

Each iteration checks:

- `GET /products` returns HTTP 200 and a JSON array.
- `GET /products/1` returns HTTP 200 and a JSON object.

k6 also reports HTTP request rate, HTTP failure rate, and latency metrics such as `http_req_duration`
percentiles. No pass/fail latency, failure-rate, or throughput thresholds are configured because
the repository has no approved performance objectives or measured baseline. Do not report a pass
until an authorized run is performed and user-approved thresholds have been supplied and passed.

## How to run only after authorization

PowerShell:

```powershell
$env:K6_BASE_URL="https://staging.example.internal"
$env:K6_TARGET_ENV="staging"
$env:K6_NON_PRODUCTION_AUTHORIZATION="I_HAVE_AUTHORIZATION_FOR_THIS_TARGET"

npm run perf:k6:smoke
```

Replace the example hostname only with an environment the target owner has authorized. The load
and stress commands use the same environment variables:

```powershell
npm run perf:k6:load
npm run perf:k6:stress
```

Actual execution must wait for a user-provided authorized non-production target and workload
approval. These scripts are not to be run against production or public/demo services.

## Live dashboard and saved metrics

For a live dashboard and an exported HTML report, set the built-in dashboard options in
PowerShell and run the selected profile directly. Bind the dashboard to loopback:

```powershell
New-Item -ItemType Directory -Force performance/k6/results | Out-Null
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_HOST="127.0.0.1"
$env:K6_WEB_DASHBOARD_EXPORT="performance/k6/results/smoke-dashboard.html"
$env:K6_PROFILE="smoke"
k6 run performance/k6/api.js
```

While the test is running, view `http://127.0.0.1:5665`; k6 writes the HTML export when it
finishes. For load or stress, change `K6_PROFILE` and the export filename accordingly. To save
raw metrics instead, create the results directory as above, select the profile, and run:

```powershell
$env:K6_PROFILE="smoke"
k6 run --out json=performance/k6/results/smoke-metrics.json performance/k6/api.js
```

Change `smoke` to `load` or `stress` to select the other profiles. k6 also prints a summary in the terminal.
The results directory is git-ignored. These direct commands do not provide a target default or
bypass the scripts' URL and authorization guards; only run profiles approved by the target owner.
Treat exported results as internal project data.
