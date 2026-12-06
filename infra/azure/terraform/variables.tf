variable "location" {
  description = "Azure region (e.g. eastus, westeurope). Choose one close to users; verify SKU availability."
  type        = string
  default     = "eastus"
}

variable "resource_group_name" {
  description = "Name of the resource group."
  type        = string
  default     = "rg-psynapse-hosted"
}

variable "name_prefix" {
  description = "Prefix for Azure resource names (lowercase letters/numbers)."
  type        = string
  default     = "psynapse"
}

variable "admin_username" {
  description = "Admin username for the Linux VM."
  type        = string
  default     = "azureuser"
}

variable "ssh_public_key" {
  description = "Contents of your SSH public key (e.g. from ~/.ssh/id_ed25519.pub). Required."
  type        = string
}

variable "vm_size" {
  description = <<-EOT
    Azure VM size. Baseline spec expects ~2 vCPU / 4 GiB RAM.
    Example candidates (verify in portal for your region/subscription): Standard_B2pts_v2 (Arm).
    Avoid sizes with ~1 GiB RAM (insufficient). Do not assume free-tier eligibility.
  EOT
  type        = string
  default     = "Standard_B2pts_v2"
}

variable "os_disk_size_gb" {
  description = "OS disk size in GB. Spec suggests 20–30 GB baseline; use 30+ if you expect more uploads/cache before retention tuning."
  type        = number
  default     = 30
}

variable "allowed_ssh_cidrs" {
  description = "CIDR ranges allowed for SSH (port 22). Use your public IP/32 in production."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "allow_api_http_from_internet" {
  description = "If true, allow TCP 80 from the internet (for a reverse proxy/HTTP). Prefer false and use a tunnel or restrict CIDRs."
  type        = bool
  default     = false
}

variable "allow_api_https_from_internet" {
  description = "If true, allow TCP 443 from the internet (recommended when exposing API behind TLS)."
  type        = bool
  default     = true
}

variable "allowed_api_cidrs" {
  description = "CIDR ranges allowed to reach HTTP/HTTPS on the VM when those are enabled. Restrict to your needs (e.g. Vercel egress ranges are broad; consider a reverse proxy + auth or IP allowlisting if feasible)."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "tags" {
  description = "Tags applied to resources."
  type        = map(string)
  default = {
    project = "psynapse"
    role    = "hosted-backend"
  }
}
