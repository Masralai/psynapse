# Azure hosting (Terraform) — Psynapse hosted backend (split topology)

This Terraform provisions **Azure infrastructure** to run the Psynapse **hosted backend** on **one Linux VM** (Docker + Docker Compose), matching the project spec:

- **Hosted topology:** separate **API**, **worker**, and **SurrealDB** services (no bundled Next.js on this VM). The Next.js web app is deployed separately (e.g. **Vercel**) and calls this backend.
- **Baseline intent:** ~2 vCPU / 4 GiB RAM / 20–30 GiB OS/data disk for ~50 distinct users/day, peak ~3–5 concurrent sessions, **low concurrency**, **~1 day retention enforced** by an operator-run (or scheduled) cleanup job you configure outside this repo unless you add it.
- **Defaults in code:** `vm_size = "Standard_B2pts_v2"` (ARM, 2 vCPU/4 GiB in many offers) — **verify in the Azure portal** for your subscription/region. **Do not use ~1 GiB SKUs** (e.g. `B1s`, many `B1ms`/small burstables) for this stack.
- **This is infra only.** You must still: configure env vars/secrets, HTTPS/reverse proxy (recommended), CORS to your web origin, disk layout for `notebook_data`/SurrealDB volumes, swap policy (backstop only), SurrealDB cache tuning, worker concurrency (`PSYNAPSE_WORKER_MAX_TASKS=1` or `2`), and retention cleanup + monitoring/log rotation.

## What Terraform creates

- Resource group
- Virtual network + subnet
- Network security group (SSH from your IP by default; API port optional; tighten for production)
- Public IP + NIC
- Linux VM (Ubuntu LTS by default) with **cloud-init** that installs Docker and Docker Compose plugin

## What you do after `apply`

1. SSH to the VM.
2. Create a project directory (e.g. `/opt/psynapse`) and copy the example Compose/`.env` guidance from `compose/` in this folder (or the snippets in comments below).
3. Run `docker compose up -d` for the split stack (API + worker + SurrealDB). **Do not** run the all-in-one/bundled image on this baseline host.
4. Put a TLS-terminating reverse proxy (Caddy/Nginx/Traefik) in front of the API (recommended) or expose carefully; set `PSYNAPSE_*` and Surreal credentials; set CORS to allow your Vercel (and any custom) origins.
5. Set the web app (`web/`) env so it points at your backend URL (see repo docs / `NEXT_PUBLIC_*` / rewrite behavior as applicable for your deployment model).
6. Configure **daily retention cleanup** and monitoring/alerts (RAM > ~80%, OOM restarts, disk). Swap may be added as a backstop only (not capacity).

## Important cautions (from spec)

- Free/low-cost always-on hosting is often impractical at scale; this is a pragmatic baseline, not a guarantee.
- Azure free-tier/offer details (including which B-series sizes qualify and monthly hours) change. **Verify VM SKU availability and pricing in the Azure portal.**
- Oracle/AWS/GCP alternatives exist; this folder is Azure-only.
- Heavy optional extras (**Docling/Crawl4AI**, **local Ollama/Speaches**) are **forbidden on the baseline** box. If you enable them later, plan a larger VM and keep installs/caches outside cleaned paths.

## Files

| File | Purpose |
|------|---------|
| `main.tf` | Core resources (RG, VNet, NSG, NIC, VM) |
| `variables.tf` | Inputs (location, sizes, SSH, allowed CIDRs) |
| `outputs.tf` | Public IP, SSH command hint |
| `cloud-init.yaml.tftpl` | VM bootstrap (Docker, Compose) |
| `compose/hosted-backend.compose.yml.example` | Example split Compose (API + worker + SurrealDB) — adapt to your image tags |
| `compose/env.hosted-backend.example` | Example env file layout (do not commit secrets) |

## Quick start

```bash
cd infra/azure/terraform
cp terraform.tfvars.example terraform.tfvars
# edit terraform.tfvars (ssh_public_key, admin_username, location, allowed_ssh_cidrs, ...)
terraform init
terraform plan
terraform apply
```

After apply, note `public_ip_address` from outputs and SSH in.

## Cost note

You are responsible for Azure costs. Burstable VMs may be cheap in some regions/offers but are not guaranteed free long-term except under specific Microsoft offers that you must verify yourself.
