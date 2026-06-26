import { useState, useEffect } from 'react';
import api from '../api';
import Swal from 'sweetalert2';
import { UserPlus, Users } from 'lucide-react';

export default function Participantes() {
  const [participantes, setParticipantes] = useState([]);
  const [novoNome, setNovoNome] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    carregarParticipantes();
  }, []);

  const carregarParticipantes = async () => {
    try {
      const response = await api.get('/chaRifa/participante');
      setParticipantes(response.data);
    } catch (error) {
      console.error("Erro ao carregar participantes:", error);
      Swal.fire({
        title: 'Oops!',
        text: 'Não foi possível carregar os participantes.',
        icon: 'error',
        customClass: {
          popup: 'swal-custom-popup',
          title: 'swal-custom-title',
          confirmButton: 'swal-custom-confirm'
        }
      });
    }
  };

  const cadastrarParticipante = async (e) => {
    e.preventDefault();
    if (!novoNome.trim()) return;

    setLoading(true);
    try {
      // O endpoint recebe o nome na URL
      await api.post(`/chaRifa/participante/${encodeURIComponent(novoNome.trim())}`);
      setNovoNome('');
      carregarParticipantes();
      
      Swal.fire({
        title: 'Eba!',
        text: 'Participante cadastrado com muito carinho! 💕',
        icon: 'success',
        customClass: {
          popup: 'swal-custom-popup',
          title: 'swal-custom-title',
          confirmButton: 'swal-custom-confirm'
        }
      });
    } catch (error) {
      console.error("Erro ao cadastrar:", error);
      Swal.fire({
        title: 'Oops!',
        text: 'Erro ao cadastrar participante.',
        icon: 'error',
        customClass: {
          popup: 'swal-custom-popup',
          title: 'swal-custom-title',
          confirmButton: 'swal-custom-confirm'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '30px' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <UserPlus size={28} /> Cadastrar Titio(a) ou Padrinho(a)
      </h2>
      
      <form onSubmit={cadastrarParticipante} style={{ display: 'flex', gap: '15px', marginBottom: '40px' }}>
        <input 
          type="text" 
          className="input-field" 
          placeholder="Digite o nome com muito amor..." 
          value={novoNome}
          onChange={(e) => setNovoNome(e.target.value)}
          disabled={loading}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !novoNome.trim()}>
          {loading ? 'Salvando...' : 'Cadastrar'}
        </button>
      </form>

      <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <Users size={28} /> Lista de Participantes ({participantes.length})
      </h2>

      {participantes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
          <p>Nenhum participante cadastrado ainda. Seja o primeiro! 🍼</p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
          gap: '15px' 
        }}>
          {participantes.map((p) => (
            <div key={p.id} style={{
              background: 'rgba(255, 255, 255, 0.9)',
              padding: '15px',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-sm)',
              borderLeft: '4px solid var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1.2rem'
              }}>
                {p.nome.charAt(0).toUpperCase()}
              </div>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>{p.nome}</strong>
                <small style={{ color: '#888' }}>
                  {new Date(p.dataHoraCadastro).toLocaleDateString('pt-BR')}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
