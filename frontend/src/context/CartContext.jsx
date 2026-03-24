import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  const addItem = (product) => {
    setItems(prev => {
      const exists = prev.find(
        i => i.id === product.id && i.color === product.color && i.talla === product.talla
      );
      if (exists) {
        return prev.map(i =>
          i.id === product.id && i.color === product.color && i.talla === product.talla
            ? { ...i, qty: i.qty + 1 }
            : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeItem = (id, color, talla) => {
    setItems(prev => prev.filter(
      i => !(i.id === id && i.color === color && i.talla === talla)
    ));
  };

  const updateQty = (id, color, talla, qty) => {
    if (qty < 1) { removeItem(id, color, talla); return; }
    setItems(prev => prev.map(i =>
      i.id === id && i.color === color && i.talla === talla ? { ...i, qty } : i
    ));
  };

  const clearCart = () => setItems([]);

  const total      = items.reduce((sum, i) => sum + parseFloat(i.price) * i.qty, 0);
  const count      = items.reduce((sum, i) => sum + i.qty, 0);
  const shipping   = total > 0 ? 10 : 0;
  const grandTotal = total + shipping;

  return (
    <CartContext.Provider value={{
      items, addItem, removeItem, updateQty, clearCart,
      total, count, shipping, grandTotal,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);