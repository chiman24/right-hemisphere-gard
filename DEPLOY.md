# Deploying

```
git push → GitHub Actions → npm ci → npm run build → aws s3 sync → CloudFront invalidation
```

Astro builds to a private S3 bucket behind CloudFront. GitHub Actions authenticates
through GitHub OIDC federation, so **no AWS keys are stored in GitHub** — only three
non-secret repo variables.

There are two stacks in play, and they are not the same thing:

| | Preview | Production |
|---|---|---|
| Where | Developer's own AWS account | The client's account |
| Domain | `gard.onwuemene.com` | Not registered yet |
| Access | HTTP basic auth at the edge | Public |
| Purpose | Show the client progress; rehearse the pipeline | The real site |
| Status | **Live** | **Not built** — see [Domain day](#domain-day-the-clients-production-deploy) |

---

## Redeploying the site

The stack is already up, so this is the everyday path. The workflow runs on every
push to `main`:

```bash
git push origin main
```

Or without a commit:

```bash
gh workflow run Deploy --ref main
gh run watch "$(gh run list --limit 1 --json databaseId --jq '.[0].databaseId')" --exit-status
```

Green in about 30 seconds, then CloudFront is invalidated. HTML is cached for 5
minutes, hashed assets for a year.

The job is gated on `if: vars.DEPLOY_ROLE_ARN != ''`, so before the variables exist a
push shows a **grey skip**, not a red failure. A skip means the workflow parsed and
ran — that is the signal you want on a first push.

---

## The preview stack

Everything preview-specific lives in Terraform, **not in the app**, so nothing has to
be undone before the production deploy. `public/robots.txt` and the page templates are
production-shaped already. Two variables do the work, both off by default:

| Variable | Effect |
|---|---|
| `basic_auth` | `user:password`, enforced by the CloudFront function. Empty disables it. |
| `noindex` | Attaches a response-headers policy sending `X-Robots-Tag: noindex, nofollow`. |

The auth check lives **inside** `aws_cloudfront_function.index_rewrite` rather than in
a function of its own: CloudFront allows only one viewer-request function per cache
behaviour, and the directory-URL rewrite already holds it. The expected header is
base64-encoded at plan time, so the function decodes nothing at runtime.

`infra/terraform.tfvars` holds the credential and is gitignored. It also ends up in
the CloudFront Function source in the AWS console and in the local state file —
inherent to edge basic auth, which is why the credential is a throwaway.

### Two settings specific to this account

Do not copy these blindly into the client's stack.

- **`create_oidc_provider = false`** — this account already has the GitHub OIDC
  provider, and AWS allows one per account. A fresh account needs `true`.
- **`redirect_apex = false`** — `gard.onwuemene.com` is a subdomain of a personal
  domain. Leaving this `true` would put `onwuemene.com` on the certificate and alias
  the bare apex at this distribution, so the personal domain would serve this site.

### If basic auth appears not to be working

Browsers cache basic auth **per origin** and send it preemptively, so a browser that
has already authenticated to the preview gets in with no prompt. That is the credential
working, not a hole. Confirm from a clean client:

```bash
curl -sI https://gard.onwuemene.com/     # expect: HTTP/2 401
```

An incognito window or a different browser will prompt.

---

## Teardown

```bash
cd infra
terraform destroy -var-file=terraform.tfvars
```

Shows the plan, asks you to type `yes`. A few minutes — disabling and deleting the
CloudFront distribution is the slow part.

**Removes:** the S3 bucket, the CloudFront distribution, the function and
response-headers policy, the ACM certificate, the IAM deploy role, and the
`gard.onwuemene.com` A/AAAA records plus the cert-validation CNAME.

**Leaves alone:** the `onwuemene.com` hosted zone, the account's shared GitHub OIDC
provider (Terraform never owned it), the GitHub repo and its three variables, and
every other record in the zone.

Three things to know:

- **It needs `infra/terraform.tfstate` on the machine that ran the apply.** That is the
  local-state tradeoff, accepted deliberately for a disposable stack. Lose the file and
  those resources have to be deleted by hand in the console.
- **The bucket must be empty.** A deploy puts 24 objects in it. If destroy fails with
  `BucketNotEmpty`:
  ```bash
  aws s3 rm s3://right-hemisphere-gard-site-<account-id> --recursive
  ```
  then re-run.
- **The name goes dark.** Destroy deletes the alias records and puts nothing back.

---

## Rebuilding after a teardown

```bash
cd infra
terraform apply -var-file=terraform.tfvars
```

`terraform.tfvars` is gitignored but survives a destroy, so the domain, the credential,
`redirect_apex`, `create_oidc_provider` and the two GitHub IDs all carry over. Expect
5–10 minutes, mostly the CloudFront distribution.

Then one manual step:

```bash
gh variable set CLOUDFRONT_DISTRIBUTION_ID --body "$(terraform output -raw cloudfront_distribution_id)"
gh workflow run Deploy --ref main
```

**Only that one variable changes.** The bucket name and role ARN are derived from
`project` and the account ID, so they come back identical:

```
right-hemisphere-gard-site-<account-id>
arn:aws:iam::<account-id>:role/right-hemisphere-gard-github-deploy
```

The distribution ID is AWS-generated and will be new.

A rebuild is easier than the first run: the OIDC and lockfile fixes below are already
committed.

---

## Domain day: the client's production deploy

1. **Register the domain** and create its Route 53 hosted zone in the client's AWS
   account. Terraform reads the zone as a data source — it will not create it.

2. **Decide on Terraform state storage before the first apply.** State is currently
   local and gitignored (`infra/*.tfstate*`), which was fine for a disposable preview.
   It is not fine here: losing it means hand-importing a CloudFront distribution, an
   ACM cert and an IAM role, and more than one person may need to run Terraform. Add an
   `s3` backend with a per-client `key` **now** — migrating later is far more annoying
   than setting it up today.

3. **Name the GitHub repo all-lowercase**, then get its numeric IDs — both are needed:

   ```bash
   gh api repos/<owner>/<repo> --jq '"owner_id=\(.owner.id) repo_id=\(.id)"'
   ```

   See [the OIDC subject gotcha](#github-oidc-subjects-carry-immutable-numeric-ids)
   for why.

4. **Fill in `infra/terraform.tfvars`:**

   ```bash
   cd infra
   cp terraform.tfvars.example terraform.tfvars   # replace every TODO
   terraform init
   terraform apply
   ```

   Set `create_oidc_provider = false` only if that account already has the GitHub OIDC
   provider. Omit `basic_auth` and `noindex` — production is public and indexable.
   Certificate validation runs over DNS and usually completes in a few minutes.

5. **Wire up GitHub.** Settings → Secrets and variables → Actions → **Variables**
   (not secrets — none of these are sensitive):

   | Variable | From Terraform output |
   |---|---|
   | `DEPLOY_ROLE_ARN` | `deploy_role_arn` |
   | `SITE_BUCKET` | `site_bucket` |
   | `CLOUDFRONT_DISTRIBUTION_ID` | `cloudfront_distribution_id` |

6. **Point the site at the real domain.** Update `url` in `src/site.config.mjs` — it
   currently holds the **preview** domain `gard.onwuemene.com`, and it feeds
   `astro.config.mjs`, the canonical tag and the OG tags. Then `npx astro add sitemap`
   and restore the `Sitemap:` line in `public/robots.txt`. Confirm nothing is left
   behind:

   ```bash
   npm run build && npm run check:placeholders -- --strict   # must exit 0
   ```

   Then make that gate permanent: change the `Placeholder report` step in
   `.github/workflows/deploy.yml` to `npm run check:placeholders -- --strict`, so a
   stray `TODO` or `[placeholder]` can never reach production. **Do not flip this
   before the placeholder content is replaced** — see "What is still outstanding"
   in the README.

7. **Deploy:** `git push origin main`. First CloudFront propagation takes about five
   minutes; after that, deploys are live in under a minute.

---

## Gotchas found the hard way

Both of these cost a failed CI run each during the preview rehearsal. They are fixed
in this repo, but they will recur in a fresh one.

### GitHub OIDC subjects carry immutable numeric IDs

GitHub now issues tokens whose `sub` embeds numeric owner and repo IDs:

```
repo:<owner>@<owner_id>/<repo>@<repo_id>:ref:refs/heads/main
```

not the widely documented `repo:<owner>/<repo>:ref:refs/heads/main`. The trust policy
accepts **both** forms, matched exactly — but only if `github_owner_id` and
`github_repo_id` are set in `terraform.tfvars`. Leave them out and every deploy fails
with `Not authorized to perform sts:AssumeRoleWithWebIdentity`, an error that names no
claim and says nothing about which part mismatched.

When it happens, read the subject that was actually presented out of CloudTrail:

```bash
aws cloudtrail lookup-events \
  --lookup-attributes AttributeKey=EventName,AttributeValue=AssumeRoleWithWebIdentity \
  --max-results 1 --region us-east-1 --output json \
  | python3 -c "import sys,json; print(json.loads(json.load(sys.stdin)['Events'][0]['CloudTrailEvent'])['userIdentity']['principalId'])"
```

Casing matters too: `StringLike` is case-sensitive against GitHub's stored casing for
both owner and repo. Resist fixing this with a wildcard like `owner*/repo*` — that
would let any similarly-named repository assume the role.

### `npm ci` needs a lockfile generated on Linux

npm records optional platform-specific subtrees incompletely. `@napi-rs/wasm-runtime`
depends on `@emnapi/core`, which npm omits from a lockfile generated on macOS because
that branch never installs there. `npm ci` then passes locally and fails on the CI
runner with `Missing: @emnapi/core from lock file`.

Regenerating on macOS makes it **worse** — a fresh `npm install --package-lock-only`
drops the entries altogether and shrinks the lockfile from 361 entries to 264.
Regenerate in a container instead:

```bash
mkdir -p /tmp/lockgen && cp package.json package-lock.json /tmp/lockgen/
docker run --rm -v /tmp/lockgen:/w -w /w node:22 npm install --package-lock-only
cp /tmp/lockgen/package-lock.json .
npm ci   # confirm it still works locally before committing
```

### `robots.txt` and `favicon.svg` are cached for a year — not yet fixed

The asset sync in `deploy.yml` excludes only `*.html`, so every other file gets
`max-age=31536000, immutable`. That is correct for Astro's hashed assets and wrong for
these two, which have stable names. A CloudFront invalidation clears the edge but not
browsers that already hold a copy.

It will bite on domain day, when the `Sitemap:` line goes back into `robots.txt` and
returning visitors keep the old one. Fix by excluding both from the immutable sync and
letting the short-cache pass pick them up. **Deliberately not done** — it changes
deploy behaviour and was outside the preview's scope.

---

## How the stack works

- **Caching**: the workflow long-caches hashed assets (`max-age=31536000, immutable`)
  and short-caches HTML (5 min), then invalidates. Astro fingerprints asset filenames,
  so this is safe. Both sync steps carry `--delete`; that is deliberate — `--exclude`
  filters apply to the destination listing too, so a step without `--delete` would
  leave retired pages live in the bucket forever.
- **404s**: CloudFront maps S3 403 *and* 404 to `/404.html`. The 403 mapping matters —
  the bucket policy grants `GetObject` but not `ListBucket`, so S3 answers a missing
  key with 403, not 404. Keep `src/pages/404.astro`.
- **Subdirectory URLs**: the CloudFront function rewrites `/about/` →
  `/about/index.html`, because the S3 REST endpoint (required for OAC) does not do this
  itself. Astro's `build.format: 'directory'` depends on it. Don't remove it.
- **Apex domain**: `redirect_apex` does not actually redirect — it aliases the apex to
  the same distribution, serving duplicate content at 200. For a real apex → www 301,
  add a second CloudFront Function beside the rewrite one.
- **Bucket access**: the bucket is private. CloudFront reaches it through Origin Access
  Control, and the bucket policy trusts only this distribution's ARN.

## Verifying a deploy

```bash
B=https://gard.onwuemene.com
curl -sI $B/                                  # 401 without credentials
curl -s -o /dev/null -w '%{http_code}\n' -u "$CRED" $B/about/       # 200
curl -s -o /dev/null -w '%{http_code}\n' -u "$CRED" $B/no-such/     # 404, styled page
curl -sI -u "$CRED" $B/ | grep -i 'x-robots-tag\|cache-control'
```

Worth checking after any infrastructure change, in this order: auth rejects without
credentials; nested routes still resolve (this proves the index rewrite survived,
since it shares a function with auth); a missing path gives the styled 404 and not S3
XML; the certificate covers only the intended name; and the rest of the hosted zone is
untouched.
