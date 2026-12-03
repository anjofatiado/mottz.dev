# Mottz — Portfolio

Design antigo, minimalista e profissional, melhorado. So TypeScript + JavaScript no portfolio.

Status: Indisponivel — focado no Pandacord.

## Rotas
- `/` -> `/home`
- `/home`, `/projects`, `/skills`, `/terminal`, `/contact`
- `/pt-br`, `/pt-br/home` etc. tambem funcionam

## Rodar
```bash
npm install
npm run dev
# Para testar a Function do Discord local: npx netlify dev
```

## Build / Netlify
Build: `npm run build`
Publish: `dist`
Functions: `netlify/functions`

## Discord RPC — como funciona (SEGURO)

NUNCA coloque o bot token no front-end. O token fica so como variavel de ambiente no Netlify.

Fluxo:
Front (`src/discord.ts`) -> `GET /api/discord` -> Function (`netlify/functions/discord.ts`) -> Discord API + Lanyard -> JSON limpo pro front

1. Crie um bot em https://discord.com/developers/applications
   - Bot > Reset Token > copie (so mostra uma vez)
   - Ative: Presence Intent + Server Members Intent
   - Convide o bot para um servidor onde voce esta
2. Pegue seu User ID: Discord > Configuracoes > Avancado > Modo Desenvolvedor > clique direito no seu perfil > Copiar ID
3. No Netlify: Site settings > Environment variables
   - `DISCORD_BOT_TOKEN` = token do bot
   - `DISCORD_USER_ID` = seu ID
   - `DISCORD_GUILD_ID` = opcional
4. Deploy.

## Terminal
Comandos: `help`, `whoami`, `projects`, `skills`, `discord`, `rpc`, `status`, `clear`
