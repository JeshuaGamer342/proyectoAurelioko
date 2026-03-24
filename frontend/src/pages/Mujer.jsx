import { useState } from 'react';
import HeroSection from '../components/HeroSection';
import CategoryTabs from '../components/CategoryTabs';
import ProductGrid from '../components/ProductGrid';

const Mujer = () => {
  const [categoria, setCategoria] = useState('playeras');

  return (
    <div className="min-h-screen bg-white">
      <HeroSection />
      <CategoryTabs onCategoryChange={setCategoria} />
      <ProductGrid categoria={categoria} />
    </div>
  );
};

export default Mujer;