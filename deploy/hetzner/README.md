# Hetzner VPS – Multi-Projekt-Layout

```text
/opt/
├── caddy/                 # gemeinsamer Reverse-Proxy (alle Domains)
│   └── Caddyfile
└── latenta/               # nur latenta.dev CMS
    ├── docker-compose.yml
    ├── .env               # Secrets (nicht committen)
    └── .env.example
```

Später z. B.:

```text
/opt/anderes-projekt/
├── docker-compose.yml
└── .env
```

Dann in `/opt/caddy/Caddyfile` eine weitere Site-Block-Zeile ergänzen.

## Architektur

| Host | Dienst |
|------|--------|
| `latenta.dev` | Vercel (Nuxt) |
| `cms.latenta.dev` | Hetzner → Caddy → Directus in `/opt/latenta` |

## Erstes Setup (nach Cloud-Config / Docker)

```bash
# Auf dem Server
sudo mkdir -p /opt/latenta /opt/caddy
# Dateien aus diesem Ordner nach /opt/latenta und /opt/caddy kopieren

cd /opt/latenta
cp .env.example .env
nano .env   # Secrets setzen

docker compose up -d

# Caddy (falls noch nicht via apt)
# Caddyfile nach /etc/caddy/Caddyfile ODER dockerisiert unter /opt/caddy
```

Siehe [Caddyfile](./Caddyfile) und [.env.example](./latenta/.env.example).
