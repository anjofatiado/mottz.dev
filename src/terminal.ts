import { fetchDiscord, discordToTerminalText } from "./discord";
const commands: Record<string, string> = {
  help: `Comandos disponiveis:<br>
  - <strong>whoami</strong> — Informacoes pessoais<br>
  - <strong>projects</strong> — Lista de projetos<br>
  - <strong>skills</strong> — Stack tecnologica<br>
  - <strong>discord</strong> / <strong>rpc</strong> / <strong>status</strong> — Ver meu RPC no Discord ao vivo<br>
  - <strong>contact</strong> — Canais de contato<br>
  - <strong>clear</strong> — Limpar terminal`,
  whoami: `Meu nome e <strong>Mottz</strong>. No momento estou <strong>indisponivel</strong> e focado 100% no <strong>Pandacord</strong>. Sou desenvolvedor apaixonado por codigo limpo e design que nao distrai, explorando as profundezas da seguranca da informacao.`,
  projects: `Projetos em destaque:<br>
  1. <strong>Pandacord</strong> (Foco atual) — Discord Open Source Plugin<br>
     github.com/anjofatiado/Pandacord<br>
  2. <strong>Clobak</strong> — Rust CLI AI Assistant<br>
     github.com/rootmykel/Clobak`,
  skills: `Stack:<br>
  - Frontend: React, Next.js, Vue.js, HTML, CSS, JS<br>
  - Backend: Node.js, TypeScript, Python, Rust<br>
  - Infra: Docker, Linux, Git, GitHub`,
  contact: `<strong>GitHub</strong>: github.com/rootmykel<br><strong>Discord</strong>: mottz<br><strong>Status</strong>: Indisponivel — focado no Pandacord`,
  clear: "",
};
export function initTerminal(): void {
  const terminalInput = document.getElementById("terminalInput") as HTMLInputElement | null;
  const terminalBody = document.getElementById("terminalBody") as HTMLElement | null;
  const inputLine = document.getElementById("inputLine") as HTMLElement | null;
  if (!terminalInput || !terminalBody || !inputLine) return;
  const history: string[] = [];
  let historyIndex = -1;
  terminalInput.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      if (historyIndex === -1) historyIndex = history.length - 1;
      else if (historyIndex > 0) historyIndex -= 1;
      terminalInput.value = history[historyIndex] ?? "";
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      historyIndex += 1;
      if (historyIndex >= history.length) {
        historyIndex = -1;
        terminalInput.value = "";
      } else {
        terminalInput.value = history[historyIndex] ?? "";
      }
      return;
    }
    if (e.key !== "Enter") return;
    const raw = terminalInput.value;
    const val = raw.trim().toLowerCase();
    if (!val) return;
    history.push(raw);
    historyIndex = -1;
    const cmdLine = document.createElement("div");
    cmdLine.className = "term-line";
    cmdLine.innerHTML = `<span class="term-prompt">mottz@ubuntu:~$</span> ${raw}`;
    const outLine = document.createElement("div");
    outLine.className = "term-output";
    const finish = (html: string) => {
      terminalBody.insertBefore(cmdLine, inputLine);
      outLine.innerHTML = html;
      terminalBody.insertBefore(outLine, inputLine);
      terminalInput.value = "";
      terminalBody.scrollTop = terminalBody.scrollHeight;
    };
    if (val === "clear") {
      terminalBody.innerHTML = "";
      terminalBody.appendChild(inputLine);
      terminalInput.value = "";
      return;
    }
    if (val === "discord" || val === "rpc" || val === "status") {
      terminalBody.insertBefore(cmdLine, inputLine);
      outLine.innerHTML = "Buscando RPC no Discord...";
      terminalBody.insertBefore(outLine, inputLine);
      terminalInput.value = "";
      fetchDiscord()
        .then((data) => {
          outLine.innerHTML = discordToTerminalText(data);
          terminalBody.scrollTop = terminalBody.scrollHeight;
        })
        .catch(() => {
          outLine.innerHTML = "Erro ao buscar Discord RPC.";
        });
      return;
    }
    if (commands[val] !== undefined) {
      finish(commands[val]);
    } else {
      finish(`bash: ${val}: command not found. Type <strong>help</strong>.`);
    }
  });
  terminalBody.addEventListener("click", () => terminalInput.focus());
}
