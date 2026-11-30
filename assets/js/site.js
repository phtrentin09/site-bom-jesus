{
const WA = '5541984400788';
const root = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const revisao = document.body.hasAttribute('data-revisao');

/* cabecalho */
const top = document.querySelector('.top');
const waF = document.querySelector('.wa-f');
const aoRolar = () => {
  const y = scrollY;
  if (top) top.classList.toggle('sh', y > 8);
  if (waF) waF.classList.toggle('on', y > 520);
};
addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

const menuB = document.querySelector('.menu-b');
if (menuB) {
  menuB.addEventListener('click', () => {
    const ab = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', ab);
    menuB.setAttribute('aria-expanded', ab ? 'true' : 'false');
  });
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => {
    document.body.classList.remove('menu-open'); menuB.setAttribute('aria-expanded', 'false');
  }));
}

/* revelar ao rolar */
const obsRv = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); obsRv.unobserve(e.target); } });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
const observar = () => document.querySelectorAll('.rv:not(.vis),.zoom:not(.vis),.semana:not(.vis),.convite:not(.vis)').forEach(el => obsRv.observe(el));
observar();

/* foto da abertura: leve paralaxe */
const fotoHero = document.querySelector('.tigela img');
let tickH = false;
const paralaxe = () => {
  tickH = false;
  if (!fotoHero || reduz) return;
  const r = fotoHero.parentElement.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const p = Math.min(Math.max((innerHeight - r.top) / (innerHeight + r.height), 0), 1);
  fotoHero.style.transform = `translate3d(0,${(-p * 10).toFixed(2)}%,0)`;
};
addEventListener('scroll', () => { if (!tickH) { tickH = true; requestAnimationFrame(paralaxe); } }, { passive: true });
paralaxe();

/* trilho horizontal das fotos */
const trilho = document.querySelector('.trilho');
const faixa = trilho && trilho.querySelector('.faixa');
const deitado = () => matchMedia('(min-width: 901px)').matches && !reduz;
let distancia = 0;
const medir = () => {
  if (!trilho || !faixa) return;
  if (!deitado()) { trilho.style.height = ''; faixa.style.transform = ''; return; }
  distancia = Math.max(faixa.scrollWidth - innerWidth, 0);
  trilho.style.height = (innerHeight + distancia) + 'px';
  mover();
};
const mover = () => {
  if (!trilho || !deitado()) return;
  const r = trilho.getBoundingClientRect();
  const p = Math.min(Math.max(-r.top / Math.max(r.height - innerHeight, 1), 0), 1);
  faixa.style.transform = `translate3d(${(-p * distancia).toFixed(1)}px,0,0)`;
};
let tickT = false;
addEventListener('scroll', () => { if (!tickT) { tickT = true; requestAnimationFrame(() => { tickT = false; mover(); }); } }, { passive: true });
addEventListener('resize', medir);
addEventListener('load', medir);
medir();
document.querySelectorAll('.nav-f .seta').forEach(b => b.addEventListener('click', () => {
  const lado = b.dataset.lado === 'ant' ? -1 : 1;
  faixa.scrollBy({ left: lado * faixa.clientWidth * 0.8, behavior: 'smooth' });
}));
if (faixa) faixa.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') faixa.scrollBy({ left: 300, behavior: 'smooth' });
  if (e.key === 'ArrowLeft') faixa.scrollBy({ left: -300, behavior: 'smooth' });
});

/* cuidados: o item no meio da tela troca a foto do painel */
const itens = [...document.querySelectorAll('.itens li')];
const fotos = [...document.querySelectorAll('.painel img')];
const tag = document.querySelector('.painel .tag');
let atual = -1;
const ativar = i => {
  if (i === atual) return;
  itens.forEach((li, k) => li.classList.toggle('on', k === i));
  fotos.forEach((im, k) => {
    im.classList.remove('sai');
    if (k === atual) im.classList.add('sai');
    im.classList.toggle('on', k === i);
  });
  if (tag && itens[i]) tag.textContent = itens[i].dataset.tag || '';
  atual = i;
};
if (itens.length) {
  const obsI = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) ativar(itens.indexOf(e.target)); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  itens.forEach(li => { obsI.observe(li); li.addEventListener('mouseenter', () => ativar(itens.indexOf(li))); });
  ativar(0);
}

/* mapa so quando pedir */
document.querySelectorAll('[data-mapa]').forEach(b => b.addEventListener('click', () => {
  const box = b.closest('.mapa');
  box.classList.add('on');
  box.innerHTML = '<iframe title="Mapa da Casa de Repouso Bom Jesus" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Rua+Bartolomeu+Louren%C3%A7o+de+Gusm%C3%A3o,+3810,+Boqueir%C3%A3o,+Curitiba+PR&output=embed"></iframe>';
}));

/* formularios: montam a mensagem e abrem o WhatsApp */
document.querySelectorAll('form[data-wa]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  if (!f.reportValidity()) return;
  const d = new FormData(f);
  const v = k => (d.get(k) || '').toString().trim();
  let msg = '';
  if (f.dataset.wa === 'visita') {
    msg = `Olá! Meu nome é ${v('nome')}. Gostaria de agendar uma visita para conhecer a Casa de Repouso Bom Jesus.` +
      (v('para') ? ` A vaga seria para: ${v('para')}.` : '') +
      (v('quando') ? ` Prefiro ${v('quando')}.` : '');
  } else if (f.dataset.wa === 'trabalho') {
    msg = `Olá! Meu nome é ${v('nome')} e tenho interesse em trabalhar na Casa de Repouso Bom Jesus, na função de ${v('funcao')}.` +
      (v('exp') ? ` Experiência: ${v('exp')}.` : '') + ' Posso enviar meu currículo por aqui.';
  } else {
    msg = `Olá! Meu nome é ${v('nome')}. ${v('msg')}`;
  }
  location.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
}));

/* link de revisao: uma pagina so, rotas pelo #nome */
if (revisao) {
  const secoes = [...document.querySelectorAll('[data-rota]')];
  const mostrar = () => {
    const h = (location.hash || '#inicio').slice(1);
    let alvo = secoes.find(s => s.dataset.rota === h);
    let ancora = null;
    if (!alvo) {
      ancora = document.getElementById(h);
      alvo = ancora ? ancora.closest('[data-rota]') : secoes[0];
    }
    secoes.forEach(s => s.classList.toggle('atual', s === alvo));
    const base = alvo.dataset.rota.split('--')[0];
    document.querySelectorAll('.nav a[data-r]').forEach(a => {
      if (a.dataset.r === base) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = alvo.dataset.titulo || document.title;
    if (ancora) ancora.scrollIntoView(); else scrollTo(0, 0);
    observar(); medir(); paralaxe();
    if (alvo.querySelector('.itens')) { atual = -1; ativar(0); }
  };
  addEventListener('hashchange', mostrar);
  mostrar();
}

/* ano no rodape */
document.querySelectorAll('[data-ano]').forEach(el => el.textContent = new Date().getFullYear());
}
