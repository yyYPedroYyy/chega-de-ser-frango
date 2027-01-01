# App de Academia — código-fonte

App de treino estilo Duolingo, tema preto e azul escuro, com XP,
sequência de dias (🔥), 10 níveis, 15 conquistas, meta diária,
progresso, recordes de carga, histórico e aba **Ficha** para editar
os treinos ou montar a ficha de outra pessoa.

Já vem com a ficha **TOGURO 100%**:

| Dia | Treino |
|---|---|
| Segunda | Superior A — Supino Reto 4x10, Remada Curvada 4x12, Desenvolvimento 4x10, Elevação Lateral 3x15, Rosca Direta 3x12, Tríceps Polia 3x12 |
| Terça | Inferior A — Agachamento Livre 4x8, Leg Press 45 4x12, Extensora 3x15, Mesa Flexora 4x12, Panturrilha em Pé 4x20 |
| Quinta | Superior B — Barra Fixa 3x Falha, Supino Inclinado 4x10, Pulley Frente 4x12, Crucifixo Inverso 3x15, Rosca Martelo 3x12, Tríceps Francês 3x12 |
| Sexta | Inferior B — Levantamento Terra 4x6, Stiff 4x10, Passadas 3x12, Cadeira Adutora 3x15, Panturrilha Sentada 4x20 |

Quarta, sábado e domingo são descanso (não quebram a sequência).

## Estrutura

```
app-de-academia/
├── index.html              ← telas do app
├── css/styles.css          ← visual (preto e azul escuro)
├── js/app.js               ← toda a lógica + ficha Toguro 100%
├── manifest.webmanifest    ← vira app instalável (PWA)
├── sw.js                   ← funcionamento offline
├── capacitor.config.json   ← configuração p/ gerar o APK
└── package.json
```

É HTML, CSS e JavaScript puro — sem biblioteca nenhuma.
Os dados (XP, histórico, ficha editada) ficam salvos no
`localStorage` do aparelho/navegador de cada pessoa.

## Abrir no editor de código (VS Code)

1. Descompacte o ZIP.
2. No VS Code: **Arquivo → Abrir Pasta** e escolha `app-de-academia`.
3. Para testar, o jeito mais simples: clique duas vezes em
   `index.html` (abre no navegador e já funciona).
4. Melhor ainda: instale a extensão **Live Server**, clique com o
   botão direito em `index.html` → **Open with Live Server**.
   Assim o app recarrega sozinho a cada alteração que você salvar.

Para mudar a ficha inicial direto no código, edite o objeto
`TOGURO` no começo de `js/app.js`. Para mudar as cores, edite as
variáveis `--bg`, `--card`, `--blue` etc. no começo de
`css/styles.css`.

> Atenção: se você já abriu o app antes, a ficha salva no
> navegador tem prioridade sobre a do código. Use o botão
> **Voltar p/ Toguro 100%** na aba Ficha, ou limpe os dados do
> site no navegador, para ver a ficha nova.

## Gerar o APK (Android) com Capacitor

Pré-requisitos: [Node.js](https://nodejs.org) e
[Android Studio](https://developer.android.com/studio) instalados.

Dentro da pasta do projeto, no terminal:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

Isso abre o projeto no Android Studio. Lá dentro:

1. Espere ele terminar de sincronizar (barra de progresso embaixo).
2. Menu **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
3. Quando terminar, clique em **locate** na notificação para achar
   o arquivo `app-debug.apk`.
4. Passe o APK para o celular e instale (o Android pede permissão
   para instalar de fonte desconhecida — permita naquela instalação).

Esse APK é de verdade: o app roda dentro dele, funciona offline e
os dados ficam salvos no celular de cada pessoa.

Toda vez que alterar o código, rode `npx cap sync android` antes
de gerar o APK de novo.

### Trocar nome e ícone do app

- Nome: campo `appName` em `capacitor.config.json` (e o `<title>`
  do `index.html`).
- Identificador único: campo `appId` em `capacitor.config.json`
  (ex.: `com.pedro.appdeacademia`). Se um dia publicar na Play
  Store, esse ID não pode mudar depois.
- Ícone: no Android Studio, clique com o botão direito na pasta
  `app` → **New → Image Asset** e escolha sua imagem.

## Alternativa sem APK: instalar pelo navegador (PWA)

Publique a pasta em qualquer hospedagem gratuita de sites
estáticos (GitHub Pages, Netlify, Vercel...), abra o link no
Chrome do celular e toque em **⋮ → Adicionar à tela inicial**.
Vira um ícone de app, em tela cheia e offline — sem gerar APK.

## Como funciona o XP

- 10 XP por série marcada como feita + 50 XP de bônus ao concluir.
- Níveis: Iniciante → Aquecendo → Focado → Consistente → Forte →
  Monstro → Toguro → Toguro 100% → Lenda da Academia → Lenda Viva.
- A última carga de cada exercício já vem pré-preenchida no
  próximo treino, e a maior carga vira recorde na aba Progresso.


## Gerar APK automaticamente (sem instalar Android Studio no computador)

O repositório inclui o workflow `.github/workflows/android-apk.yml`. Para usá-lo:

1. Crie um repositório no GitHub e envie os arquivos desta pasta para ele.
2. Abra a aba **Actions** do repositório e permita a execução de workflows, se solicitado.
3. Selecione **Gerar APK Android** e clique em **Run workflow** (ou envie um commit para `main`/`master`).
4. Quando a execução terminar, abra a execução e baixe o artefato **app-de-academia-apk-debug**.
5. Extraia o ZIP baixado; dentro dele estará `app-debug.apk`, pronto para instalação como versão de teste.

O workflow configura Node.js, Java e Android SDK na máquina de compilação do GitHub. O APK debug não é assinado para publicação na Play Store.
