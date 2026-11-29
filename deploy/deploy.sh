#!/bin/sh
set -eu
umask 077

cd /home/grummans/personal-blog
exec 9>.deploy.lock
flock -n 9 || { echo 'Another deploy is running' >&2; exit 1; }

sha=${SSH_ORIGINAL_COMMAND#deploy }
case "$sha" in
  ''|*[!0-9a-f]*) echo 'Expected deploy followed by a full commit SHA' >&2; exit 2 ;;
esac
[ "${#sha}" -eq 40 ] && [ "$SSH_ORIGINAL_COMMAND" = "deploy $sha" ] || exit 2
old=$(sed -n 's/^BLOG_SHA=//p' .env)

healthy() {
  n=0
  while [ "$n" -lt 15 ]; do
    if curl -fsS --max-time 5 http://127.0.0.1:18933/ | grep -q '<title>Grummans Blog</title>'; then
      return 0
    fi
    sleep 2
    n=$((n + 1))
  done
  return 1
}

write_sha() {
  tmp=$(mktemp .env.XXXXXX)
  printf 'BLOG_SHA=%s\n' "$1" > "$tmp"
  mv -f "$tmp" .env
}

if [ "$sha" = "$old" ] && healthy; then
  echo "Already healthy at $sha"
  exit 0
fi

docker pull "ghcr.io/grummans/grummans.blog:$sha"
write_sha "$sha"
if docker compose up -d --no-build && healthy; then
  echo "Deployed and verified $sha"
  exit 0
fi

echo "Deploy $sha failed; restoring $old" >&2
write_sha "$old"
docker compose up -d --no-build
exit 1
