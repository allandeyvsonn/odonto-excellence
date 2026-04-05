import { Phone, Mail, MapPin, Instagram, Facebook } from 'lucide-react';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Left: Logo + Social */}
          <div className={styles.col}>
            <a href="#" className={styles.logo}>
              Odonto<span>Excellence</span>
            </a>
            <p className={styles.tagline}>Clínica odontológica premium em São Paulo</p>
            <div className={styles.social}>
              <a href="#" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" aria-label="Facebook">
                <Facebook size={20} />
              </a>
            </div>
          </div>

          {/* Center: Contact + Address */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Fale Conosco</h4>
            <ul className={styles.infoList}>
              <li>
                <Phone size={16} />
                <span>(11) 99999-9999</span>
              </li>
              <li>
                <Mail size={16} />
                <span>contato@odontoexcellence.com.br</span>
              </li>
              <li>
                <MapPin size={16} />
                <span>Av. Paulista, 1000 - Conj. 123, São Paulo - SP</span>
              </li>
            </ul>
          </div>

          {/* Right: Hours */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Horário</h4>
            <ul className={styles.hoursList}>
              <li>
                <span>Seg-Sex</span>
                <span>08:00 - 19:00</span>
              </li>
              <li>
                <span>Sábado</span>
                <span>08:00 - 13:00</span>
              </li>
              <li>
                <span>Domingo</span>
                <span>Fechado</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; {new Date().getFullYear()} Odonto Excellence. Todos os direitos reservados.{' '}
            <span className={styles.separator}>|</span> Desenvolvido por{' '}
            <a
              href="https://www.linkedin.com/in/allandeyvson/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.devLink}
            >
              Allan Deyvson
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
