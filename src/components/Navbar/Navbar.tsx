import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WHATSAPP } from '../../conteudo';
import styles from './Navbar.module.css';

const LINKS = [
  { nome: 'Serviços', href: '#servicos' },
  { nome: 'Resultados', href: '#resultados' },
  { nome: 'Sobre', href: '#sobre' },
  { nome: 'Depoimentos', href: '#depoimentos' },
  { nome: 'Dúvidas', href: '#faq' },
];

export default function Navbar() {
  const [aberto, setAberto] = useState(false);
  const [recolhida, setRecolhida] = useState(false);
  const [tinta, setTinta] = useState('escura');

  // A barra não tem fundo: ela troca de cor conforme o bloco que passa por baixo.
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setTinta((e.target as HTMLElement).dataset.tinta ?? 'escura');
        }
      },
      { rootMargin: '-44px 0px -90% 0px' },
    );
    document.querySelectorAll('[data-tinta]').forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);

  // Some ao descer, para não cruzar com o conteúdo, e volta ao subir.
  useEffect(() => {
    let anterior = window.scrollY;
    const rolar = () => {
      const y = window.scrollY;
      if (Math.abs(y - anterior) < 6) return;
      setRecolhida(y > anterior && y > 120);
      anterior = y;
    };
    window.addEventListener('scroll', rolar, { passive: true });
    return () => window.removeEventListener('scroll', rolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', fechar);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', fechar);
    };
  }, [aberto]);

  return (
    <header
      className={styles.barra}
      data-cor={aberto ? 'clara' : tinta}
      data-recolhida={recolhida && !aberto}
    >
      <a href="#" className={styles.marca} onClick={() => setAberto(false)}>
        <span>Odonto</span>Excellence
      </a>

      <nav className={styles.links} aria-label="Principal">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.nome}
          </a>
        ))}
      </nav>

      <a href={WHATSAPP} className={styles.agendar}>
        Agendar avaliação
      </a>

      <button
        type="button"
        className={styles.menu}
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
      >
        {aberto ? <X size={26} /> : <Menu size={26} />}
      </button>

      <nav
        id="menu-celular"
        className={styles.painel}
        data-aberto={aberto}
        inert={!aberto}
        aria-label="Menu"
      >
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setAberto(false)}>
            {l.nome}
          </a>
        ))}
        <a href={WHATSAPP} className="botao" onClick={() => setAberto(false)}>
          Agendar avaliação
        </a>
      </nav>
    </header>
  );
}
