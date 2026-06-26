import { useState, useEffect, useRef } from 'react';
import api from '../api';
import Swal from 'sweetalert2';
import Confetti from 'react-confetti';
import { Gift, Sparkles } from 'lucide-react';

export default function Sorteio() {
  const [numeros, setNumeros] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [sorteando, setSorteando] = useState(false);
  const [numeroAnimacao, setNumeroAnimacao] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const { innerWidth: width, innerHeight: height } = window;

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const [resSorteio, resParticipantes] = await Promise.all([
        api.get('/chaRifa/sorteio'),
        api.get('/chaRifa/participante')
      ]);
      setNumeros(resSorteio.data);
      setParticipantes(resParticipantes.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      Swal.fire({
        title: 'Erro',
        text: 'Não foi possível carregar os dados da rifa.',
        icon: 'error',
        customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
      });
    }
  };

  const handleClickNumero = async (item) => {
    if (item.foiEscolhido) {
      Swal.fire({
        title: 'Número Ocupado! 💖',
        text: `O número ${item.numero} já foi escolhido com muito amor por ${item.participante?.nome || 'alguém'}!`,
        icon: 'info',
        iconColor: 'var(--color-danger)',
        confirmButtonText: 'Entendi',
        customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
      });
      return;
    }

    if (participantes.length === 0) {
      Swal.fire({
        title: 'Ops!',
        text: 'Não há participantes cadastrados. Vá na aba Participantes primeiro!',
        icon: 'warning',
        customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
      });
      return;
    }

    const options = participantes.reduce((acc, p) => {
      acc[p.id] = p.nome;
      return acc;
    }, {});

    const { value: participanteId } = await Swal.fire({
      title: `Escolher Número ${item.numero}`,
      text: 'Selecione quem escolheu este número:',
      input: 'select',
      inputOptions: options,
      inputPlaceholder: 'Selecione um participante',
      showCancelButton: true,
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Cancelar',
      customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' },
      inputValidator: (value) => {
        return new Promise((resolve) => {
          if (value !== '') {
            resolve();
          } else {
            resolve('Você precisa selecionar um participante :)');
          }
        });
      }
    });

    if (participanteId) {
      try {
        await api.put('/chaRifa/sorteio', {
          participanteId: parseInt(participanteId),
          numero: item.numero
        });

        Swal.fire({
          title: 'Sucesso!',
          text: `Número ${item.numero} marcado com sucesso! 🎉`,
          icon: 'success',
          customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
        });
        carregarDados();
      } catch (error) {
        console.error("Erro ao marcar número:", error);
        Swal.fire('Erro', 'Não foi possível marcar o número.', 'error');
      }
    }
  };

  const sortear = () => {
    const hoje = new Date();
    // 29/08/2026 (Lembrando que no JavaScript os meses começam em 0, então somamos 1)
    if (hoje.getFullYear() !== 2026 || (hoje.getMonth() + 1) !== 8 || hoje.getDate() !== 29) {
      Swal.fire({
        title: 'Ainda não chegou a hora! ⏰',
        text: 'O sorteio mágico da Esther só acontecerá no dia 29/08/2026. Guarde a ansiedade! 💕',
        icon: 'info',
        customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
      });
      return;
    }

    setSorteando(true);
    setShowConfetti(false);

    let tempo = 0;
    const duracaoTotal = 3000; // 3 segundos de animação
    const intervalo = 50; // Atualiza a cada 50ms

    const intervalId = setInterval(() => {
      const randomNum = Math.floor(Math.random() * 50) + 1;
      setNumeroAnimacao(randomNum);
      tempo += intervalo;

      if (tempo >= duracaoTotal) {
        clearInterval(intervalId);
        finalizarSorteio(randomNum);
      }
    }, intervalo);
  };

  const finalizarSorteio = async (numeroSorteado) => {
    setNumeroAnimacao(numeroSorteado);
    setSorteando(false);

    try {
      const response = await api.get(`/chaRifa/sorteio/numero/${numeroSorteado}`);
      const ganhador = response.data?.participante;

      if (ganhador) {
        setShowConfetti(true);
        Swal.fire({
          title: '🎊 TEMOS UM GANHADOR! 🎊',
          html: `O número <b>${numeroSorteado}</b> foi sorteado!<br><br>Ganhador(a): <br><b style="font-size: 1.5rem; color: var(--color-primary-dark);">${ganhador.nome}</b><br><br>Parabéns!! 🍼💖`,
          imageUrl: '/bg-nossa-senhora.png',
          imageWidth: 200,
          imageHeight: 200,
          imageAlt: 'Nossa Senhora Baby',
          customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' },
          willClose: () => setShowConfetti(false)
        });
      } else {
        Swal.fire({
          title: 'Puxa vida...',
          html: `O número sorteado foi o <b>${numeroSorteado}</b>.<br>Infelizmente, ninguém escolheu esse número dessa vez. 😢`,
          icon: 'info',
          customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
        });
      }
    } catch (error) {
      console.error("Erro ao verificar ganhador:", error);
      Swal.fire({
        title: 'Oops!',
        text: 'Erro ao consultar o ganhador do número sorteado.',
        icon: 'error',
        customClass: { popup: 'swal-custom-popup', title: 'swal-custom-title', confirmButton: 'swal-custom-confirm' }
      });
    }
  };

  // Garante que existam 50 cartelas caso o backend retorne vazio, ou mapeia os retornados
  const cartelaCompleta = Array.from({ length: 50 }, (_, i) => {
    const num = i + 1;
    const existente = numeros.find(n => n.numero === num);
    return existente || { numero: num, foiEscolhido: false };
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} />}

      {/* Área do Sorteio */}
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '2rem' }}><Gift style={{ display: 'inline', verticalAlign: 'middle' }} /> Hora do Sorteio! <Sparkles style={{ display: 'inline', verticalAlign: 'middle' }} /></h2>

        <div style={{
          height: '150px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '30px'
        }}>
          {numeroAnimacao ? (
            <div className={sorteando ? 'roulette-number' : ''} style={{
              fontSize: '6rem',
              fontWeight: '800',
              color: 'var(--color-primary-dark)',
              textShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}>
              {numeroAnimacao}
            </div>
          ) : (
            <div style={{ fontSize: '1.2rem', color: '#888' }}>Clique abaixo para iniciar o sorteio mágico ✨</div>
          )}
        </div>

        <button
          className="btn btn-primary"
          onClick={sortear}
          disabled={sorteando}
          style={{ fontSize: '1.5rem', padding: '15px 40px', borderRadius: '50px' }}
        >
          {sorteando ? 'Sorteando...' : 'Sortear Ganhador'}
        </button>
      </div>

      {/* Cartela de Números */}
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Cartela de Números</h3>

        <div className="cartela-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
          gap: '15px'
        }}>
          {cartelaCompleta.map((item) => (
            <button
              key={item.numero}
              className="cartela-btn"
              onClick={() => handleClickNumero(item)}
              style={{
                width: '100%',
                aspectRatio: '1',
                borderRadius: '50%',
                border: 'none',
                fontWeight: 'bold',
                fontSize: '1.2rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s ease',
                backgroundColor: item.foiEscolhido ? 'var(--color-danger)' : 'var(--color-success)',
                color: 'white',
                boxShadow: 'var(--shadow-sm)',
                opacity: sorteando ? 0.6 : 1
              }}
              disabled={sorteando}
              onMouseOver={(e) => {
                if (!sorteando) e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              {item.numero}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--color-success)' }}></div>
            <span>Disponível</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--color-danger)' }}></div>
            <span>Ocupado</span>
          </div>
        </div>
      </div>
    </div>
  );
}
