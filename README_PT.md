<div align=center>
  <img width="640px"  alt="hero-wide-v1" src="https://github.com/user-attachments/assets/ca23dd6d-a676-4c6b-a33e-0a2687bff534" />
</div>
<div align=center>
  <a href="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml"><img alt="Build Windows x64" src="https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
</div>
<p align='center'>AGENT Harness Tudo-em-Um para Tradução · Um Clique · Alta Qualidade · Todos os Formatos</p>
<p align='center'>Quadrinhos Jogos Áudio e Vídeo E-books · PDF EPUB ASMR MANGA COMIC RPGGAME GALGAME</p>

&ensp;
&ensp;

## 🌍 README
- [ [中文](./README.md) | [English](./README_EN.md) | [日本語](./README_JA.md) | [한국어](./README_KO.md) | [Deutsch](./README_DE.md) | [Português](./README_PT.md) | [Tiếng Việt](./README_VI.md) ]

## O que este fork acrescenta

**[horse5g/LinguaGacha](https://github.com/horse5g/LinguaGacha)** · [Windows x64](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml) · [Formatos e limites (inglês)](./README_EN.md#visual-novel-scene-files) · [Aplicativo e CLI (inglês)](./README_EN.md#visual-novel-tools)

Este fork de [neavo/LinguaGacha](https://github.com/neavo/LinguaGacha) acrescenta um fluxo de tradução para visual novels. Selecione a pasta de um jogo compatível, traduza as falas extraídas na bancada de trabalho e gere os arquivos de substituição. O aplicativo extrai e reempacota os roteiros automaticamente.

| Motor | Pacotes na pasta do jogo | Roteiros avulsos |
| --- | --- | --- |
| CatSystem2 | KIF `.int` | `.cst` |
| Artemis | PF2 / PF6 / PF8 `.pfs`, `.pfs.001` | `.ast`, `.asb`, `.artemis.txt` |
| SiglusEngine | `Scene.pck` | — |
| KiriKiri / KAG / KiriKiri Z | `.xp3` | `.ks`, `.scn` |
| AdvHD / WillPlus | `.arc` | `.ws2` |

Ao importar a pasta, o aplicativo procura perfis e chaves do SiglusEngine, reconhece o KAG SimpleCrypt e testa os filtros XP3 compatíveis.

**Baú de tesouros → Ferramentas de visual novel** · `cli.exe vn --help`

- Detecte a caixa de diálogo, visualize fontes locais e verifique o texto excedente no projeto inteiro. [Compare versões, migre traduções e crie pacotes incrementais para Windows](README_EN.md#game-updates-and-patch-bundles).
- Verifique a compatibilidade antes de traduzir. Em um projeto salvo, procure inconsistências em nomes e falas, compare termos com um dicionário JSON e confira se a fonte escolhida contém os caracteres usados.
- Veja as falas em contexto e siga links estáticos do KAG entre roteiros. Os avisos de texto excedente ficam desativados por padrão. Um patch específico do jogo pode fornecer as medidas da caixa de diálogo. Você também pode usar **Definir área de texto** para marcar a área das falas em uma captura de tela.
- A exportação verifica os roteiros alterados e pode reutilizar pacotes já verificados. Instale um pacote por vez ou restaure o backup. Teste em uma cópia do jogo. O suporte à criptografia varia conforme a versão do jogo.

Mantenha `.linguagacha-patches` na pasta de exportação. Reimporte os roteiros KAG antigos para reconhecer as novas escolhas.

**[Windows x64 · GitHub Actions](https://github.com/horse5g/LinguaGacha/actions/workflows/windows.yml)** — Escolha uma compilação bem-sucedida do commit desejado, baixe o artefato `LinguaGacha-Windows-x64` e extraia o ZIP portátil incluído.

## 📢 Visão Geral (Projeto original)
- [LinguaGacha](https://github.com/neavo/LinguaGacha) (/ˈlɪŋɡwə ˈɡɑːtʃə/), um `AGENT Harness` de nova geração especializado em tradução
- `Um Clique`
  - Entre com o original e receba a tradução
  - Tradução totalmente automática entre vários idiomas, sem intervenção humana
- `Alta Qualidade`
  - Exportação livre, sem restrições
  - Ajustes precisos para cada tipo de conteúdo, com foco na melhor qualidade de tradução
  - Com o gerenciamento inteligente de termos e a revisão, basta uma conversa rápida para adaptar a tradução às suas preferências
- `Tudo-em-Um`
  - Interpretação de personagens: assuma um personagem original a partir de qualquer ponto da trama para avançar na história
  - Traduz qualquer tipo de conteúdo — quadrinhos, jogos, e-books, áudio e vídeo — se você consegue imaginar, dá para traduzir

> <img width="1600" alt="Tema claro" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/light.jpg" />

> <img width="1600" alt="Tema escuro" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/dark.jpg" />

> [!IMPORTANT]
> - Ao publicar uma obra traduzida com o [LinguaGacha](https://github.com/neavo/LinguaGacha), você deve dar crédito ao [LinguaGacha](https://github.com/neavo/LinguaGacha) em local de destaque!
> - O autor reserva todos os direitos. O código-fonte é disponibilizado apenas para demonstração. É proibida qualquer forma de integração, modificação, distribuição, revenda ou desenvolvimento derivado!

## ✨ Demonstração (tradução totalmente automática, sem intervenção humana)
<table>
  <tbody>
    <tr><td><details open><summary><b>🗯️ Quadrinhos</b></summary><br><img width="1280" alt="Imagens" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/image.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎬 Vídeo</b></summary><br><img width="1280" alt="Vídeo" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/video.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎧 Áudio</b></summary><br><img width="1280" alt="Áudio" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/audio.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>🎮 Jogos</b></summary><br><img width="1280" alt="Jogos" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/game.jpg" /></details></td></tr>
    <tr><td><details open><summary><b>📚 E-books</b></summary><br><img width="1280" alt="E-books" src="https://raw.githubusercontent.com/wiki/neavo/LinguaGacha/assets/book.png" /></details></td></tr>
  </tbody>
</table>

> [!TIP]
> Em teoria, todos os formatos de arquivo, tipos de conteúdo e motores de jogo podem ser traduzidos, incluindo, mas não se limitando à lista abaixo:

- Legendas
  - `.srt` `.ass` `.ssa` `.vtt` `.lrc`
- Documentos e E-books
  - `.md` `.txt` `.pdf` `.epub` `.xlsx`
- Quadrinhos e Imagens
  - `Mangás` `Quadrinhos americanos` `Preto e branco` `Colorido` `Texto horizontal` `Texto vertical`
- Áudio e Vídeo
  - `ASMR` `Anime` `Filmes e Séries` `Motion Comics`
- Motores de Jogo
  - `MTool` `Tyrano` `Godot` `RenPy` `WOLFRPG` `GALGAME` `RPGMAKER` `ACTION GAME MAKER`
  - `Unity` `Naninovel` `Kirikiri` `SRPG Studio` `RPG Developer Bakin` `RealLive` `Escude`
  - `Bruns` `YU-RIS` `Selene` `Artemis` `LiveMaker`

## 🛸 Fluxo Básico de Uso (Projeto original)
- Baixe o aplicativo na [página de Releases](https://github.com/neavo/LinguaGacha/releases)
  - Windows:
    - Baixe `*_Windows_x64.zip` ou `*_Windows_arm64.zip` de acordo com seu processador
    - Extraia o arquivo e clique duas vezes em `app.exe` para iniciar
  - <details>
    <summary>macOS:</summary>
    - Baixe `*_macOS_x64.dmg` ou `*_macOS_arm64.dmg` de acordo com seu processador
    - Arraste-o para a pasta Aplicativos, mas ainda não abra
    - Abra o Terminal, digite `sudo xattr -rd com.apple.quarantine /Applications/LinguaGacha.app` e pressione Enter
    - Digite sua senha de sistema, feche o Terminal e abra o aplicativo normalmente
    </details>
  - <details>
    <summary>Linux:</summary>
    - Baixe `*_Linux_x64.AppImage` ou `*_Linux_arm64.AppImage` de acordo com seu processador
    - Conceda permissão de execução com `chmod +x LinguaGacha*.AppImage`
    - Execute `./LinguaGacha*.AppImage`
    </details>
- Obtenha acesso a uma API de modelo de IA confiável, como [ [DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN) ]
- Abra o aplicativo, arraste os `arquivos ou pastas que deseja traduzir` para o campo de entrada do `AGENTE` e pressione Enter!

## 📝 Guia do Usuário
- **Primeiros Passos**
  - [Tutorial Básico](https://github.com/neavo/LinguaGacha/wiki/BasicTutorialEN)　`👈 Tutorial passo a passo, leitura obrigatória para iniciantes`
  - [Gerenciamento de Modelos](https://github.com/neavo/LinguaGacha/wiki/ModelManagementEN)　　[DeepSeek](https://github.com/neavo/LinguaGacha/wiki/DeepSeekEN)　　[Formatos de Arquivo Suportados](https://github.com/neavo/LinguaGacha/wiki/SupportedFileFormatEN)
- **Recursos**
  - [AGENTE](https://github.com/neavo/LinguaGacha/wiki/AgentEN)　　[Revisão](https://github.com/neavo/LinguaGacha/wiki/ProofreadingEN)　　[Glossário](https://github.com/neavo/LinguaGacha/wiki/GlossaryEN)　　[Preservação de Texto](https://github.com/neavo/LinguaGacha/wiki/TextPreserveEN)　　[Substituição de Texto](https://github.com/neavo/LinguaGacha/wiki/ReplacementEN)
  - [Prompts Personalizados](https://github.com/neavo/LinguaGacha/wiki/CustomPromptEN)　　[Configurações](https://github.com/neavo/LinguaGacha/wiki/SettingsEN)　　[Otimizador MTool](https://github.com/neavo/LinguaGacha/wiki/MToolOptimizerEN)　　[Modo CLI](https://github.com/neavo/LinguaGacha/wiki/CLIModeEN)　　[Recursos Avançados](https://github.com/neavo/LinguaGacha/wiki/AdvancedFeaturesEN)
- **Melhores Práticas**
  - [Melhores Práticas para Áudio e Vídeo](https://github.com/neavo/LinguaGacha/wiki/MediaEN)
  - [Melhores Práticas para Tradução de Alta Qualidade de Quadrinhos e Imagens](https://github.com/neavo/LinguaGacha/wiki/ImageEN)
  - [Melhores Práticas para Jogos em Godot Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForGodotEN)
  - [Melhores Práticas para Jogos em RenPy Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRenPyEN)
  - [Melhores Práticas para Jogos em Tyrano Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForTyranoEN)
  - [Melhores Práticas para Jogos em WOLFRPG Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForWOLFRPGEN)
  - [Melhores Práticas para Jogos em RPGMAKER Engine](https://github.com/neavo/LinguaGacha/wiki/BestPracticeForRPGMakerEN)
- Mais detalhes sobre cada recurso podem ser encontrados na [Wiki](https://github.com/neavo/LinguaGacha/wiki)

## 📅 Atualizações Recentes (Projeto original)
- 20261213 v0.149.0
  - Novas habilidades de formato para motores de `GALGAME`
    - `Bruns` [#1218](https://github.com/neavo/LinguaGacha/issues/1218) `YU-RIS` [#1215](https://github.com/neavo/LinguaGacha/issues/1215)
    - `Selene` [#1219](https://github.com/neavo/LinguaGacha/issues/1219) `Artemis` [#1221](https://github.com/neavo/LinguaGacha/issues/1221)
  - Melhoria significativa na precisão da linha do tempo das traduções de áudio [#1214](https://github.com/neavo/LinguaGacha/issues/1214)
  - Correções e melhorias [#1216](https://github.com/neavo/LinguaGacha/issues/1216) [#1220](https://github.com/neavo/LinguaGacha/issues/1220)

## ❓ Perguntas frequentes
- Posso traduzir sem usar o `AGENT`\
  Para formatos nativos, como arquivos de texto e legendas, use a tradução em lote na `Bancada` ou pela linha de comando. [Ver instruções](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-translate-without-agent)

- Posso manter as traduções existentes após uma atualização do jogo ou dos arquivos\
  No projeto original, use `Atualizar arquivos` no `AGENT` para manter as traduções concluídas e depois traduzir o conteúdo novo ou alterado. [Ver instruções](https://github.com/neavo/LinguaGacha/wiki/FAQEN#-can-i-keep-existing-translations-after-a-game-or-file-update)

## 😥 Suporte
- Os registros de execução são armazenados na pasta `log`
- Ao reportar problemas, anexe os registros correspondentes
- Participe dos grupos da comunidade para discussões e feedback:
  - Discord - https://discord.gg/pyMRBGse75
