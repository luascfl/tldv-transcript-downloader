# tl;dv Transcript Downloader

Userscript para baixar a transcrição completa de uma reunião do tl;dv no plano Free.

Ele rola o painel virtualizado da transcrição, coleta o texto visível em cada posição, remove duplicados e mantém separação de quem falou. No fim baixa `tldv-transcricao.txt`.

## Como usar

1. Instale Tampermonkey ou Violentmonkey.
2. Instale `tldv-transcript-downloader.user.js`.
3. Abra uma reunião em `https://tldv.io/app/meetings/*`.
4. Mostre a transcrição.
5. Clique em **Baixar transcrição**.

## Observação

A transcrição do tl;dv é virtualizada. Só o trecho visível existe no DOM. Por isso o script rola o painel em passos pequenos e coleta em cada posição, em vez de tentar copiar tudo de uma vez.

MIT
