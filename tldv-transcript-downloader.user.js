// ==UserScript==
// @name         tl;dv Transcript Downloader
// @namespace    https://github.com/luascfl
// @version      1.1.0
// @description  Substitui o botão nativo de copiar do tl;dv. Ao clicar, copia a transcrição completa rolando o painel virtualizado, mantendo separação de quem falou, sem abrir o premium.
// @author       Lucas Camilo Carvalho
// @match        https://tldv.io/app/meetings/*
// @grant        none
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/luascfl/tldv-transcript-downloader/main/tldv-transcript-downloader.user.js
// @downloadURL  https://raw.githubusercontent.com/luascfl/tldv-transcript-downloader/main/tldv-transcript-downloader.user.js
// ==/UserScript==

(function () {
  'use strict';

  async function copyFullTranscript() {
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
    }

    panel.scrollTop = panel.scrollHeight;
    await frame();
    collect();

    await navigator.clipboard.writeText(out.join('\n\n'));
    return out.length;
  }

  function isNativeCopyButton(el) {
    const btn = el.closest('button, [role="button"], a');
    if (!btn) return null;
    const label = (btn.innerText || btn.getAttribute('aria-label') || btn.title || '').trim().toLowerCase();
    const html = btn.innerHTML.toLowerCase();
    if (label.includes('copiar') || label.includes('copy') || html.includes('copy')) return btn;
    return null;
  }

  document.addEventListener('click', async (event) => {
    const btn = isNativeCopyButton(event.target);
    if (!btn) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const original = btn.innerHTML;
    try {
      btn.innerHTML = 'Copiando...';
      const total = await copyFullTranscript();
      btn.innerHTML = 'Copiado ' + total + ' falas';
      setTimeout(() => { btn.innerHTML = original; }, 2500);
    } catch (err) {
      btn.innerHTML = original;
      alert(err.message);
    }
  }, true);
})();
