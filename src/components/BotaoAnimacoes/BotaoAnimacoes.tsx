import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { folga, opcaoDeAnimacao, trocarAnimacao } from '../../movimento';
import styles from './BotaoAnimacoes.module.css';

/** Só aparece para quem recebeu a página parada. Ver src/movimento.ts. */
export default function BotaoAnimacoes() {
  const [opcao, setOpcao] = useState<ReturnType<typeof opcaoDeAnimacao>>();
  useEffect(() => {
    let montado = true;
    void folga().then(() => montado && setOpcao(opcaoDeAnimacao()));
    return () => {
      montado = false;
    };
  }, []);

  if (!opcao) return null;
  const Icone = opcao === 'ativar' ? Play : Pause;
  const texto = opcao === 'ativar' ? 'Ativar animações' : 'Parar animações';
  return (
    <button
      type="button"
      title={texto}
      className={styles.botao}
      onClick={() => trocarAnimacao(opcao)}
    >
      <Icone size={16} aria-hidden="true" />
      <span>{texto}</span>
    </button>
  );
}
