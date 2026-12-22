// ==UserScript==
// @name         tl;dv Transcript Downloader
// @namespace    https://github.com/luascfl
// @version      1.0.0
// @description  Baixa a transcrição completa do tl;dv rolando o painel virtualizado, mantendo separação de quem falou.
// @author       Lucas Camilo Carvalho
// @match        https://tldv.io/app/meetings/*
// @grant        none
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/luascfl/tldv-transcript-downloader/main/tldv-transcript-downloader.user.js
// @downloadURL  https://raw.githubusercontent.com/luascfl/tldv-transcript-downloader/main/tldv-transcript-downloader.user.js
// ==/UserScript==

(function () {
  'use strict';

  const btn = document.createElement('button');
  btn.textContent = 'Copiar transcrição completa';
  btn.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:999999;padding:10px 14px;border-radius:999px;border:0;background:#681582;color:#fff;font:600 14px system-ui;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)';
  document.body.appendChild(btn);

  btn.onclick = async () => {
    btn.disabled = true;
    btn.textContent = 'Coletando...';
    try {
      const panel = [...document.querySelectorAll('*')]
        .filter(e => e.scrollHeight > e.clientHeight + 100 && e.clientHeight > 100)
        .sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
      if (!panel) throw new Error('Painel de transcrição não encontrado. Mostre a transcrição primeiro.');

      const seen = new Set();
      const out = [];
      let current = '';

      const collect = () => {
        panel.innerText.split('\n').map(s => s.trim()).filter(Boolean).forEach(line => {
          const isSpeaker = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÁÉÍÓÚÂÊÔÃÕÇáéíóúâêôãõç.'-]+(?: [A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÁÉÍÓÚÂÊÔÃÕÇáéíóúâêôãõç.'-]+){0,3}$/.test(line) && line.length < 60;
          if (isSpeaker) { current = line; return; }
          const key = current + '|' + line;
          if (!seen.has(key)) {
            seen.add(key);
            out.push(current ? current + ': ' + line : line);
          }
        });
      };

      const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      panel.scrollTop = 0;
      await frame();
      collect();

      const step = Math.max(80, panel.clientHeight * 0.35);
      for (let top = 0; top < panel.scrollHeight; top += step) {
        panel.scrollTop = top;
        await frame();
        collect();
        btn.textContent = 'Coletando ' + Math.round(panel.scrollTop) + '/' + panel.scrollHeight + ' falas ' + out.length;
      }

      panel.scrollTop = panel.scrollHeight;
      await frame();
      collect();

      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([out.join('\n\n')], { type: 'text/plain;charset=utf-8' }));
      a.download = 'tldv-transcricao.txt';
      a.click();
      await navigator.clipboard.writeText(out.join('\n\n'));
      btn.textContent = 'Copiado ' + out.length + ' falas';
    } catch (err) {
      alert(err.message);
      btn.textContent = 'Copiar transcrição completa';
    } finally {
      btn.disabled = false;
    }
  };
})();
