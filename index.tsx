import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Logo, btn, btnLeve } from "@/components/app-ui";
import { BotaoTema } from "@/components/tema";
import { useApp } from "@/lib/app-store";
import { FUNCOES_ASSOCIADO, FUNCOES_GESTOR, type Categoria } from "@/lib/funcoes";
import type { Papel } from "@/lib/modelo";
import { SignInButtons, AccountControls } from "@/integrations/auth/auth-controls";

const DESCRICAO = "Conheça o Seu Gestor: tarefas com foto, escala, avisos, faltas, vendas, compras, extratos e estoque. Entre como Gestor ou como Associado.";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => ({
    ...(typeof s["error"] === "string" ? { error: s["error"] } : {}),
    ...(typeof s["error_description"] === "string" ? { error_description: s["error_description"] } : {}),
  }),
  head: () => ({ meta: [{ title: "Seu Gestor — app da equipe e da loja" }, { name: "description", content: DESCRICAO }, { property: "og:title", content: "Seu Gestor — app da equipe e da loja" }, { property: "og:description", content: DESCRICAO }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Index,
});

function Lado({ papel, titulo, resumo, categorias }: { papel: Papel; titulo: string; resumo: string; categorias: Categoria[] }) {
  const { acoes, eu, demo } = useApp();
  const base = papel === "gestor" ? "/gestor" : "/funcionario";
  // Quem já entrou com este papel abre a função de verdade; os demais veem a demonstração.
  const real = !!eu && !demo && eu.papel === papel;
  const abrir = () => { if (!real) acoes.entrarComo(papel); };
  return <section aria-labelledby={`lado-${papel}`} className="flex flex-col gap-4 rounded-[20px] border bg-card p-4">
    <div>
      <h2 id={`lado-${papel}`} className="text-xl font-extrabold">{titulo}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{resumo}</p>
    </div>
    {categorias.map(c => <div key={c.nome} className="flex flex-col gap-2">
      <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">{c.nome}</h3>
      <ul className="flex flex-col gap-2">
        {c.funcoes.map(f => <li key={f.tela}>
          <Link to={base} search={{ tela: f.tela }} onClick={abrir} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-background p-3 hover:bg-accent">
            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-primary text-primary-foreground"><f.icone className="size-5" /></span>
            <span className="min-w-0">
              <span className="block font-bold">{f.titulo}</span>
              <span className="block text-sm leading-snug text-muted-foreground">{f.texto}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </li>)}
      </ul>
    </div>)}
    <Link to={base} search={{}} onClick={abrir} className={btnLeve + " min-h-12"}>{real ? "Abrir meu painel" : `Ver a demonstração como ${papel === "gestor" ? "Gestor" : "Associado"}`}</Link>
  </section>;
}

function Index() {
  const { eu, conectado, carregando, erro, atualizar, demo } = useApp();
  const busca = Route.useSearch();
  return <main className="relative flex min-h-screen flex-col">
    <div className="absolute top-9 right-3"><BotaoTema /></div>
    <div className="bg-gold px-3 py-1.5 text-center text-[11px] font-bold text-gold-foreground">Seu Gestor · No celular da equipe e no computador do gestor</div>
    <section className="mx-auto flex w-full max-w-[460px] flex-col items-center px-6 pt-10 pb-8 text-center">
      <Logo className="mb-4 size-28" />
      <h1 className="text-2xl font-extrabold">O app da equipe e da loja</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">O gestor organiza a equipe, as tarefas e o dinheiro da loja. O associado recebe tudo no celular: o que fazer, a escala e os avisos.</p>
      <div className="mt-6 flex w-full flex-col gap-3">
        {busca.error && <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm text-destructive">O acesso não foi concluído. {busca.error_description || "Tente entrar novamente."}</p>}
        {carregando ? <p className="text-sm text-muted-foreground">Carregando sua equipe…</p> : erro ? <><p className="text-sm text-destructive">Não consegui carregar sua equipe.</p><button onClick={atualizar} className={btnLeve}>Tentar de novo</button></> : eu && !demo ? <>
          <p className="text-sm">Olá, <b>{eu.nome.split(" ")[0]}</b>! Você entrou como <b>{eu.papel === "gestor" ? "Gestor" : "Associado"}</b>.</p>
          <Link to={eu.papel === "gestor" ? "/gestor" : "/funcionario"} search={{}} className={btn}>Abrir meu painel</Link>
          <AccountControls locale="pt-BR" className="flex flex-col gap-2" />
        </> : conectado && !demo ? <>
          <p className="rounded-xl bg-accent p-3 text-sm">Seu acesso ainda não foi cadastrado ou está bloqueado. Peça ao gestor para cadastrar o e-mail da sua conta e entre novamente.</p>
          <AccountControls locale="pt-BR" className="flex flex-col gap-2" />
        </> : <>
          <SignInButtons showSignUp={false} label="Entrar como Gestor" locale="pt-BR" callbackURL="/gestor" errorCallbackURL="/" className="flex w-full flex-col gap-2.5" />
          <SignInButtons showSignUp={false} label="Entrar como Associado" outlined locale="pt-BR" callbackURL="/funcionario" errorCallbackURL="/" className="flex w-full flex-col gap-2.5" />
          <p className="text-xs leading-relaxed text-muted-foreground">Cada pessoa entra com a própria conta. O associado usa o e-mail que o gestor cadastrou.</p>
        </>}
      </div>
    </section>
    <section className="mx-auto w-full max-w-[1000px] px-4 pb-12">
      <h2 className="text-center text-lg font-extrabold">Tudo o que o app faz</h2>
      <p className="mx-auto mt-1 max-w-[460px] text-center text-sm leading-relaxed text-muted-foreground">Toque em uma função para ver como ela é. Sem entrar, você vê uma demonstração com dados de exemplo: nada é salvo.</p>
      <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
        <Lado papel="gestor" titulo="Para o Gestor" resumo="Quem comanda a equipe e cuida das contas da loja." categorias={FUNCOES_GESTOR} />
        <Lado papel="funcionario" titulo="Para o Associado" resumo="Quem faz o dia a dia acontecer, com tudo na palma da mão." categorias={FUNCOES_ASSOCIADO} />
      </div>
    </section>
  </main>;
}
