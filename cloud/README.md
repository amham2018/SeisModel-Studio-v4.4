# SeisModel Studio Cloud SEG-Y Engine (Beta)

Creator: Ameur Hamdane.

## Owner-only deployment

No service is provisioned by this repository. Obtain an eligible free-tier VM and verify provider terms, quotas and network limits before deployment. GitHub Pages is static hosting and cannot run this server.

On the VM, build from the repository's cloud directory:

    docker build -t seismodel-cloud ./cloud
    docker run --rm --name seismodel-cloud --cpus=2 --memory=2g --pids-limit=128 -p 127.0.0.1:8080:8080 seismodel-cloud

The default server permits only authenticated submissions when STUDIO_GATEWAY_TOKEN is configured. Do not publish that token in GitHub Pages. For owner-approved anonymous access, set PUBLIC_JOBS=true only behind a TLS reverse proxy and independently configured abuse protection/rate limiting. Origin checks are not authentication. Publish HTTPS only. Set STUDIO_ORIGIN to the exact browser origin. Proxy must disable response buffering and allow long streaming downloads; never cache job URLs. Avoid logging capability URLs.

After verifying the service, set endpoint in root cloud-config.json to the HTTPS base URL. Until then the UI remains disabled.

## Limits

Defaults: 2 workers, 1 active computation, 8 retained job records, 4 jobs/day, 4 GiB output/job, 8 GiB transfer/day, 1 million traces, 1 billion samples, 50 million depth evaluations, 6 hour operation timeout. Environment variables MAX_TRACES, MAX_DEPTH_OPS, MAX_BYTES, MAX_SAMPLES, WORKERS, DAILY_JOBS, DAILY_BYTES, JOB_TIMEOUT_SECONDS and JOB_TTL_SECONDS control limits within hard ceilings. Counters and job metadata are in process memory and reset on restart; persistent accounting and abuse protection are required before public production use. Limits are not billing guarantees. Never enable paid resources without owner approval.

## Download

POST /jobs with model configuration; GET /jobs/{id} polls progress. When ready, GET /jobs/{id}/download streams a deterministic SEG-Y. HTTP single byte ranges regenerate the required traces rather than retaining the whole file. Download recovery depends on the browser retaining the URL and the server retaining the job. Job IDs are bearer capabilities. DELETE /jobs/{id} cancels/releases a job. A completed download must be checked for expected length. No persistent checkpoints or cryptographic manifest yet. Imported grids, custom geology and global amplitude compensation are unsupported.

Test a small model first. Actual VM, HTTPS, network, native Node worker and large-volume behavior remain unverified.
