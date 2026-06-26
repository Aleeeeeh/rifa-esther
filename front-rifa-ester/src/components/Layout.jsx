import { Outlet, NavLink } from 'react-router-dom';
import { Baby, Users, Heart } from 'lucide-react';

export default function Layout() {
  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <header className="glass-panel" style={{ 
        padding: '20px', 
        marginBottom: '30px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Heart color="var(--color-primary-dark)" size={32} />
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Chá Rifa da Esther</h1>
        </div>
        
        <nav style={{ display: 'flex', gap: '15px' }}>
          <NavLink 
            to="/sorteio" 
            style={({isActive}) => ({
              padding: '10px 20px',
              borderRadius: '99px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
              color: isActive ? 'var(--color-text)' : 'var(--color-primary-dark)',
              transition: 'all 0.3s'
            })}
          >
            <Baby size={20} /> Sorteio
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
