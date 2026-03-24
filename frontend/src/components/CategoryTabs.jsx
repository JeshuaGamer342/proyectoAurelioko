import { useState } from 'react';

const CategoryTabs = ({ onCategoryChange }) => {
  const [active, setActive] = useState('playeras');

  const tabs = [
    { id: 'playeras',   label: 'Playeras'             },
    { id: 'pantalones', label: 'Pantalones Deportivos' },
  ];

  const handleClick = (id) => {
    setActive(id);
    if (onCategoryChange) onCategoryChange(id);
  };

  return (
    <div className="bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
        <div className="flex">
          {tabs.map(({ id, label }) => {
            const isActive = active === id;
            return (
              <button
                key={id}
                onClick={() => handleClick(id)}
                className="relative flex-1 py-5 text-center text-sm font-bold tracking-widest uppercase transition-colors duration-200"
                style={{ color: isActive ? '#1a3a6b' : '#6b7280' }}
              >
                {label}
                {/* Underline animado — igual que Navbar y Footer */}
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 transition-all duration-300"
                  style={{
                    width: isActive ? '40%' : '0%',
                    background: 'linear-gradient(90deg, #1a3a6b, #3b82f6)',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
