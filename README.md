# Frangão — Aplicativo de Academia

O Frangão é um aplicativo de treino inspirado no estilo Duolingo, criado para ajudar a acompanhar os treinos e manter a motivação.

O aplicativo possui tema escuro, sistema de XP, níveis, conquistas e acompanhamento de progresso. Também permite criar e editar fichas de treino, inclusive para outras pessoas.

## Funcionalidades

- Sistema de XP: ganhe pontos ao completar séries.
- Sequência de treinos: acompanhe sua consistência com o indicador 🔥.
- 10 níveis de evolução.
- 15 conquistas para desbloquear.
- Meta diária de XP.
- Histórico de treinos.
- Recordes de carga por exercício.
- Gráfico de evolução semanal.
- Fichas de treino personalizadas.
- Possibilidade de exportar e importar fichas.
- Salvamento automático dos dados no aparelho.

## Estrutura do projeto

```text
app-de-academia/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── manifest.webmanifest
├── sw.js
├── capacitor.config.json
├── package.json
└── icon.png
```

O projeto utiliza HTML, CSS e JavaScript puro, sem frameworks.

As informações ficam armazenadas no `localStorage` do aparelho, incluindo XP, histórico, recordes e fichas personalizadas.

## Abrir e editar no VS Code

1. Extraia os arquivos do projeto.
2. Abra o VS Code.
3. Vá em **Arquivo → Abrir Pasta** e selecione a pasta `app-de-academia`.
4. Instale a extensão Live Server.
5. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

O aplicativo será aberto no navegador e atualizará automaticamente quando você salvar alterações.

### Personalizar o aplicativo

- Para alterar a ficha de treino, utilize a aba **Ficha** dentro do aplicativo.
- Para modificar as cores, edite as variáveis no início de `css/styles.css`.
- Para alterar o funcionamento do aplicativo, edite `js/app.js`.
- Para mudar o nome do aplicativo, edite `appName` em `capacitor.config.json` e o título no `index.html`.
- Para trocar o ícone, substitua `icon.png` e atualize os recursos de ícone do Android.

## Gerar o APK para Android

O projeto utiliza Capacitor para transformar o aplicativo em um APK Android.

Você precisa ter Node.js e Android Studio instalados caso queira fazer a compilação localmente.

Dentro da pasta do projeto, abra o terminal e execute:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```

O Android Studio será aberto com o projeto.

Depois:

1. Aguarde a sincronização terminar.
2. Acesse **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
3. Quando a compilação terminar, clique em **locate**.
4. Localize o arquivo `app-debug.apk`.
5. Transfira o arquivo para o celular e instale.

O aplicativo funciona diretamente no Android e mantém os dados salvos no próprio aparelho.

Sempre que modificar os arquivos do aplicativo, execute:

```bash
npx cap sync android
```

Antes de gerar uma nova versão do APK.

## Gerar APK pelo GitHub Actions

Também é possível gerar o APK sem precisar instalar o Android Studio no computador.

O projeto possui um workflow chamado `android-apk.yml`, localizado em:

```text
.github/workflows/android-apk.yml
```

Para gerar o APK:

1. Envie os arquivos do projeto para seu repositório no GitHub.
2. Acesse a aba **Actions**.
3. Selecione o workflow **Gerar APK Android**.
4. Clique em **Run workflow**.
5. Aguarde a compilação terminar.
6. Abra a execução concluída e baixe o artefato disponibilizado.
7. Extraia o arquivo ZIP para encontrar o APK.

O GitHub configura automaticamente o ambiente de compilação com Node.js, Java e Android SDK.

O APK gerado é uma versão de teste (debug), adequada para instalação manual, mas não está preparado para publicação na Play Store.

## Instalar sem gerar APK

Outra opção é utilizar o aplicativo como PWA.

Para isso, publique os arquivos em uma hospedagem de sites estáticos, como GitHub Pages, Netlify ou Vercel.

Depois, abra o endereço no Chrome do celular e selecione:

**⋮ → Adicionar à tela inicial**

O Frangão poderá ser instalado como um aplicativo, com ícone próprio e suporte ao funcionamento offline.

## Sistema de XP e evolução

O sistema de pontuação funciona da seguinte maneira:

- 10 XP por série concluída.
- 50 XP extras ao finalizar um treino.
- A cada nível alcançado, o usuário avança na jornada de evolução.

Os níveis disponíveis são:

1. Iniciante
2. Aquecendo
3. Focado
4. Consistente
5. Forte
6. Monstro
7. Toguro
8. Toguro 100%
9. Lenda da Academia
10. Lenda Viva

O aplicativo também guarda a última carga utilizada em cada exercício, facilitando o próximo treino. Quando uma carga maior é registrada, ela pode se tornar um novo recorde.

O objetivo do Frangão é tornar os treinos mais organizados, acompanhar a evolução e ajudar o usuário a manter a consistência.
