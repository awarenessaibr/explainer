# Gurupi: investigação cidadã (passeio)

Abra `gurupi-explainer.html` no navegador. O motor é o mesmo do passeio de Los Bronces: Beards, passos com 1 a 3 cenas, perguntas (botão direito no Beards ou texto), tempo de narração, editores por faixa, envio de áudio, animação do personagem, gaveta de Fontes, painel de Documentos, aba Prompts com exportação CSV, vídeo com legendas, atalhos (setas, Espaço, T, M) e links `#bN`.

O texto é para moradores de Gurupi, em português. Ele apresenta inconsistências e perguntas. Não afirma crime.

## Arquivos
- `gurupi-explainer.html`: o passeio, 22 passos.
- `gurupi-docs.js`, `docs/md/`: cópias de leitura e o visualizador.
- `docs_catalogue.csv`, `docs_refs.csv`: catálogo e citações.
- `audio/gurupi-explainer/`: `script.csv`, `beats.csv`, `qa.csv`, `system.csv`, `image_prompts.csv`, `script.md` e as legendas do vídeo.
- `image_prompts.md`: um prompt por cena.
- `research/`: os documentos da pesquisa.
- `../narration-editor.js`: o editor compartilhado (cópia da versão de referência).

## Pastas opcionais
- `audio/gurupi-explainer/voices/Padrao/beats|qa|system/*.mp3`: narração. `ATLAS_AUDIO_REPORT()` no console lista o que foi encontrado.
- `images/<chave>.jpg`: ilustrações. Sem o arquivo, a cena mostra o prompt.
- `beards/assets/`: o rig do Beards. Sem ele, entra o desenho vetorial. Nesta pasta, `beards` aponta para `character/beards`.
- `videos/facebook_reel_1225758653487129.mp4`: o vídeo da prefeita. O arquivo não veio nos anexos. O player também tenta `../videos/`.
- `diario-oficial/<ano>/<arquivo>.pdf`: PDFs do Diário. Não vieram nos anexos. A edição 1132 é citada sem nome de arquivo nas fontes, então não há caminho de PDF inventado para ela.

## O que não foi trazido
- O vídeo MP4 e os PDFs do Diário Oficial.
- Arquivos de áudio gravados.
- Imagens geradas.

## Segundo passeio: os 16 casos

Abra `gurupi-casos-explainer.html`. É o mesmo motor, em português, com um passo para cada caso de C01 a C16. O primeiro passeio continua em `gurupi-explainer.html`. Cada um aponta para o outro.

- `gurupi-casos-docs.js` e `docs/md/C01.md` a `C16.md`, com os `.md.js`.
- `audio/gurupi-casos-explainer/`: CSVs e `script.md`.
- `image_prompts-casos.md`.
- `research/casos/`: os 16 dossiês e `casos-resumo.csv`.
- `docs_catalogue-casos.csv`.

Este passeio não embute o vídeo da prefeita. Esse vídeo continua no primeiro explicador.
