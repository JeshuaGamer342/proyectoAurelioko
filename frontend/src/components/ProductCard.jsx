import { Link } from 'react-router-dom';

const ProductCard = ({ id, image, title, subtitle, price, description }) => {
  return (
    <Link
      to={`/producto/${id}`}
      className="group cursor-pointer block border border-gray-100 hover:border-transparent"
      style={{ transition: 'box-shadow 0.25s ease, transform 0.25s ease' }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 8px 28px rgba(26,58,107,0.12)';
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Imagen */}
      <div className="relative overflow-hidden bg-gray-100" style={{ aspectRatio: '3/4' }}>
        <img
          src={image}
          alt={subtitle || title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        {/* Overlay hover — igual que ProductCardHombre */}
        <div className="absolute inset-0 bg-blue-900 bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
          <span className="text-white text-xs font-bold tracking-widest uppercase border border-white border-opacity-80 px-5 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Ver producto
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 space-y-1">
        <p className="text-xs font-semibold tracking-widest uppercase text-gray-400">
          {title}
        </p>
        {subtitle && (
          <h3 className="text-base font-bold text-gray-900 leading-snug">{subtitle}</h3>
        )}
        {description && (
          <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
        )}
        <p className="text-base font-bold text-blue-900 pt-1">${price}</p>
      </div>
    </Link>
  );
};

export default ProductCard;