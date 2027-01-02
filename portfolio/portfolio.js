// LZ Audiovisual — portfólio por categoria

// ===== VÍDEOS: é só aqui que se mexe =====
// Cada vídeo é { video: 'arquivo.mp4', capa: 'arquivo.jpg', sobre: 'descrição curta' }, com os arquivos na pasta clips/.
// O endereço de cada categoria é /portfolio#id (ex.: /portfolio#casamento). Categoria sem vídeo não aparece na página.
// PROVISÓRIO: por enquanto os mesmos dois vídeos se repetem nas quatro categorias.
const reel1 = { video: 'reel-1.mp4', capa: 'reel-1.jpg', sobre: 'casal de noivos' };
const reel2 = { video: 'reel-2.mp4', capa: 'reel-2.jpg', sobre: 'making of da noiva' };

const CATEGORIAS = [
    { id: 'casamento', nome: 'Casamento', botao: 'Quero a LZ no meu casamento', assunto: 'o meu casamento', videos: [reel1, reel2] },
    { id: 'aniversario-infantil', nome: 'Aniversário infantil', botao: 'Quero a LZ no aniversário', assunto: 'um aniversário infantil', videos: [reel2, reel1] },
    { id: 'corporativo', nome: 'Corporativo', botao: 'Quero a LZ na minha empresa', assunto: 'a minha empresa', videos: [reel1, reel2] },
    { id: 'eventos', nome: 'Eventos em geral', botao: 'Quero a LZ no meu evento', assunto: 'o meu evento', videos: [reel2, reel1] }
].filter(c => c.videos.length);
// ==========================================

const $ = id => document.getElementById(id);
const feed = $('feed'), chips = $('chips'), thumbs = $('thumbs'), dots = $('dots'), count = $('count'), cta = $('cta');
const calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
let atual = null, indice = -1;

const criar = (tag, props) => Object.assign(document.createElement(tag), props);

function tocar(slide) {
    const v = slide.querySelector('video');
    if (!v.getAttribute('src')) v.src = v.dataset.src; // só baixa o vídeo que vai tocar
    v.play().then(() => slide.classList.remove('is-paused')).catch(() => slide.classList.add('is-paused'));
}

function pausar(slide) { slide.querySelector('video').pause(); }

function ativar(i) {
    if (i === indice || !feed.children[i]) return;
    indice = i;
    [...feed.children].forEach((s, k) => { if (k !== i) pausar(s); s.tabIndex = k === i ? 0 : -1; });
    [...thumbs.children].forEach((t, k) => t.setAttribute('aria-current', String(k === i)));
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    const total = atual.videos.length;
    count.textContent = total > 1 ? `Vídeo ${i + 1} de ${total}, arraste para ver mais` : '';
    if (calmo.matches) feed.children[i].classList.add('is-paused'); else tocar(feed.children[i]);
}

function abrir(cat) {
    if (cat === atual) return;
    atual = cat; indice = -1;
    feed.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });
    feed.replaceChildren(...cat.videos.map((item, i) => {
        const slide = criar('button', { type: 'button', className: 'slide' });
        slide.setAttribute('aria-label', `${cat.nome}: ${item.sobre}. Tocar ou pausar`);
        const v = criar('video', { muted: true, loop: true, playsInline: true, preload: 'none', poster: '../clips/' + item.capa });
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.dataset.src = '../clips/' + item.video;
        slide.append(v);
        slide.insertAdjacentHTML('beforeend', '<svg class="play" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2 22 12 4 22z"/></svg>');
        slide.addEventListener('click', () => {
            if (i !== indice) return;
            if (v.paused) tocar(slide); else { v.pause(); slide.classList.add('is-paused'); }
        });
        return slide;
    }));
    thumbs.replaceChildren(...(cat.videos.length > 1 ? cat.videos : []).map((item, i) => {
        const t = criar('button', { type: 'button' });
        t.setAttribute('aria-label', `Ver vídeo ${i + 1}: ${item.sobre}`);
        t.append(criar('img', { src: '../clips/' + item.capa, alt: '', loading: 'lazy' }));
        t.addEventListener('click', () => feed.scrollTo({ top: i * feed.clientHeight, behavior: calmo.matches ? 'auto' : 'smooth' }));
        return t;
    }));
    dots.replaceChildren(...(cat.videos.length > 1 ? cat.videos : []).map(() => criar('span', {})));
    [...chips.children].forEach((b, k) => b.setAttribute('aria-pressed', String(CATEGORIAS[k] === cat)));
    cta.textContent = cat.botao;
    cta.href = 'https://wa.me/5541984614507?text=' + encodeURIComponent(`Olá, Luiza! Vi o seu portfólio e quero um orçamento para ${cat.assunto}.`);
    feed.scrollTop = 0;
    ativar(0);
}

chips.append(...CATEGORIAS.map(cat => {
    const b = criar('button', { type: 'button', textContent: cat.nome });
    b.addEventListener('click', () => { history.replaceState(null, '', '#' + cat.id); abrir(cat); });
    return b;
}));

chips.hidden = CATEGORIAS.length < 2;

let espera;
feed.addEventListener('scroll', () => {
    clearTimeout(espera);
    espera = setTimeout(() => ativar(Math.round(feed.scrollTop / feed.clientHeight)), 80);
}, { passive: true });
window.addEventListener('resize', () => { feed.scrollTop = Math.max(indice, 0) * feed.clientHeight; });

const doEndereco = () => CATEGORIAS.find(c => '#' + c.id === location.hash) || CATEGORIAS[0];
window.addEventListener('hashchange', () => abrir(doEndereco()));
abrir(doEndereco());

// na chegada, o vídeo sobe um pouquinho e volta, para mostrar que dá para arrastar
if (atual.videos.length > 1) setTimeout(() => { if (indice === 0 && feed.scrollTop === 0) feed.classList.add('dica'); }, 1600);
feed.addEventListener('animationend', () => feed.classList.remove('dica'));
