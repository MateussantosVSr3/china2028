#!/bin/sh
# Run from an unpacked, sanitized release under /opt/china2028/releases.
set -eu
release=$(pwd -P)
case "$release" in /opt/china2028/releases/*) ;; *) echo 'Diretório de release inválido.' >&2; exit 1;; esac
node_bin=$(command -v node) || { echo 'Instale Node.js 18+ na VM antes da troca.' >&2; exit 1; }
"$node_bin" -e "if(Number(process.versions.node.split('.')[0])<18)process.exit(1)"
command -v curl >/dev/null
command -v openssl >/dev/null
test -r "$release/deploy/server.cjs"
install -d -m 0700 /etc/china2028
# Retain the existing credential on repeated deployment.
if ! test -s /etc/china2028/origin.env; then
    (umask 077; printf 'MISSION_PASSWORD=%s\nMISSION_PORT=8788\n' "$(openssl rand -hex 24)" > /etc/china2028/origin.env.new)
    mv /etc/china2028/origin.env.new /etc/china2028/origin.env
fi
. /etc/china2028/origin.env
unit=/etc/systemd/system/china2028.service
previous=$(readlink -f /opt/china2028/current || true)
was_active=0
systemctl is-active --quiet smartdealer.service && was_active=1
was_enabled=0
systemctl is-enabled --quiet smartdealer.service 2>/dev/null && was_enabled=1
rollback(){
    if test -d "$previous" && test "$previous" != "$release"; then
        ln -sfn "$previous" /opt/china2028/current
        systemctl restart china2028.service || true
    elif test "$previous" != "$release"; then
        systemctl disable --now china2028.service || true
    fi
    if test "$was_active" = 1; then systemctl start smartdealer.service || true; fi
    if test "$was_enabled" = 1; then systemctl enable smartdealer.service || true; fi
}
trap 'rollback' EXIT
cat > "$unit" <<UNIT
[Unit]
Description=China 2028 Mission Control
After=network.target
[Service]
Type=simple
DynamicUser=yes
EnvironmentFile=/etc/china2028/origin.env
WorkingDirectory=/opt/china2028/current
ExecStart=$node_bin /opt/china2028/current/deploy/server.cjs
Restart=on-failure
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
[Install]
WantedBy=multi-user.target
UNIT
ln -sfn "$release" /opt/china2028/current
systemctl daemon-reload
systemctl enable china2028.service
systemctl restart china2028.service
base=http://127.0.0.1:8788
i=0
while test "$i" -lt 20; do
    code=$(curl -s -o /dev/null -w '%{http_code}' "$base/" || true)
    if test "$code" = 401; then break; fi
    i=$((i+1)); sleep 1
done
test "$code" = 401
# The password is supplied on stdin and is absent from process arguments.
printf 'user = "mission:%s"\n' "$MISSION_PASSWORD" | curl -fsS --config - "$base/index.html" | grep -q 'CHINA 2028'
printf 'user = "mission:%s"\n' "$MISSION_PASSWORD" | curl -fsS --config - "$base/js/model.js" -o /dev/null
if test "$was_active" = 1 || test "$was_enabled" = 1; then systemctl disable --now smartdealer.service; fi
trap - EXIT
printf '%s\n' 'Origem protegida validada em 127.0.0.1:8788. O projeto anterior e seus dados permanecem disponíveis para reversão.'
