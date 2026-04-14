import { useState, useEffect } from 'react';
import { menuAPI } from '../api';
import MenuCard from '../components/MenuCard';

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    menuAPI.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    menuAPI.getAll(activeCategory === 'all' ? '' : activeCategory)
      .then(r => setMenu(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const filtered = menu.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page" style={{ paddingTop: '16px' }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          background: 'var(--bg-input)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)', padding: '10px 14px',
        }}>
          <span style={{ fontSize: '16px', opacity: 0.5 }}>🔍</span>
          <input
            style={{ background: 'none', border: 'none', outline: 'none', flex: 1,
              color: 'var(--text-primary)', fontSize: '14px' }}
            placeholder="Search dishes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', marginBottom: '16px',
        scrollbarWidth: 'none' }}>
        <button
          onClick={() => setActiveCategory('all')}
          style={{
            flexShrink: 0, padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 500,
            background: activeCategory === 'all' ? 'var(--rose)' : 'var(--bg-elevated)',
            color: activeCategory === 'all' ? '#fff' : 'var(--text-secondary)',
            border: `1px solid ${activeCategory === 'all' ? 'var(--rose)' : 'var(--border)'}`,
            cursor: 'pointer', transition: 'all 0.2s',
          }}>All</button>
        {categories.filter(c => c.name !== 'All').map(cat => (
          <button key={cat.id}
            onClick={() => setActiveCategory(cat.name)}
            style={{
              flexShrink: 0, padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 500,
              background: activeCategory === cat.name ? 'var(--rose)' : 'var(--bg-elevated)',
              color: activeCategory === cat.name ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${activeCategory === cat.name ? 'var(--rose)' : 'var(--border)'}`,
              cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
            }}>{cat.icon} {cat.name}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px' }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="icon">🍽️</span>
          <h3>No items found</h3>
          <p>{search ? 'Try a different search term' : 'No items in this category'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map(item => <MenuCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
