import { Facebook, Instagram } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer data-tinta="clara" className={styles.rodape}>
      <div className={styles.grade}>
        <div>
          <p className={styles.marca}>
            <span>Odonto</span>Excellence
          </p>
          <p>Clínica odontológica premium em São Paulo</p>
          <div className={styles.redes}>
            <a href="#" aria-label="Instagram">
              <Instagram size={22} />
            </a>
            <a href="#" aria-label="Facebook">
              <Facebook size={22} />
            </a>
          </div>
        </div>

        <div>
          <h2>Fale conosco</h2>
          <ul>
            <li>
              <a href="tel:+5511999999999">(11) 99999-9999</a>
            </li>
            <li>
              <a href="mailto:contato@odontoexcellence.com.br">contato@odontoexcellence.com.br</a>
            </li>
            <li>Av. Paulista, 1000 - Conj. 123, São Paulo - SP</li>
          </ul>
        </div>

        <div>
          <h2>Horário</h2>
          <dl>
            <dt>Seg a sex</dt>
            <dd>08:00 às 19:00</dd>
            <dt>Sábado</dt>
            <dd>08:00 às 13:00</dd>
            <dt>Domingo</dt>
            <dd>Fechado</dd>
          </dl>
        </div>
      </div>

      <p className={styles.fim}>
        <span suppressHydrationWarning>
          &copy; {new Date().getFullYear()} Odonto Excellence. Todos os direitos reservados.
        </span>
        <span>
          Desenvolvido por{' '}
          <a
            href="https://www.linkedin.com/in/allandeyvson/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Allan Deyvson
          </a>
        </span>
      </p>
    </footer>
  );
}
