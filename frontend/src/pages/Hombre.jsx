import { useState } from 'react';
import HeroHombre from '../components/HeroHombre';
import CategoryTabs from '../components/CategoryTabs';
import ProductGridHombre from '../components/ProductGridHombre';

const Hombre = () => {
  const [categoria, setCategoria] = useState('playeras');

  return (
    <div className="min-h-screen bg-white">
      <HeroHombre />
      <CategoryTabs onCategoryChange={setCategoria} />
      <ProductGridHombre categoria={categoria} />
    </div>
  );
};

export default Hombre;