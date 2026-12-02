variable "project" {
  description = "Short project slug, used to name resources (e.g. acme-site)"
  type        = string
}

variable "domain_name" {
  description = "Primary domain the site serves (e.g. www.example.com)"
  type        = string
}

variable "hosted_zone_name" {
  description = "Route 53 hosted zone that owns the domain (e.g. example.com)"
  type        = string
}

variable "redirect_apex" {
  description = "Also point the bare apex domain at this distribution"
  type        = bool
  default     = true
}

variable "github_repo" {
  description = "GitHub repo allowed to deploy, as owner/repo (e.g. bigheart/acme-site)"
  type        = string
}

# GitHub now issues OIDC tokens whose `sub` embeds immutable numeric IDs:
#   repo:<owner>@<owner_id>/<repo>@<repo_id>:ref:refs/heads/main
# rather than the older repo:<owner>/<repo>:ref:refs/heads/main. Set these and
# the trust policy accepts both forms, matched exactly — no wildcards, and the
# numeric IDs survive a repo rename or transfer. Find them with:
#   gh api repos/<owner>/<repo> --jq '"\(.owner.id) \(.id)"'
# Leave empty to allow only the legacy form.
variable "github_owner_id" {
  description = "Numeric GitHub owner (user or org) ID, for the immutable OIDC subject form."
  type        = string
  default     = ""
}

variable "github_repo_id" {
  description = "Numeric GitHub repository ID, for the immutable OIDC subject form."
  type        = string
  default     = ""
}

variable "create_oidc_provider" {
  description = "Create the GitHub OIDC identity provider. Set false if your AWS account already has one (only one per account is allowed)."
  type        = bool
  default     = true
}

# ----------------------------------------------------------------
# Preview-only switches. Both default to off, so the client's
# production stack gets today's behaviour by omitting them.
# ----------------------------------------------------------------

variable "basic_auth" {
  description = "HTTP basic auth for the whole site, as user:password. Empty disables it. Used to gate a client preview; leave empty in production."
  type        = string
  default     = ""
  sensitive   = true
}

variable "noindex" {
  description = "Send X-Robots-Tag: noindex, nofollow on every response. For preview stacks that must never be indexed."
  type        = bool
  default     = false
}
