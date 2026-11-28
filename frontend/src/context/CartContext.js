import React, { createContext, useState, useEffect, useContext } from 'react';
import { getStorageItem, saveStorageItem, STORAGE_KEYS } from '../storage/asyncStorage';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Restore cart on startup
  useEffect(() => {
    async function loadCart() {
      try {
        const stored = await getStorageItem(STORAGE_KEYS.CART, []);
        if (Array.isArray(stored)) {
          setItems(stored);
        }
      } catch (err) {
        console.error('Error loading cart from AsyncStorage:', err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadCart();
  }, []);

  // Save cart whenever items change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      saveStorageItem(STORAGE_KEYS.CART, items);
    }
  }, [items, isLoaded]);

  // Add item or increment quantity
  const addToCart = (product, quantity = 1) => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + quantity,
        };
        return newItems;
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            origin: product.origin,
            seller_name: product.seller_name,
            quantity: quantity,
          },
        ];
      }
    });
  };

  // Remove item
  const removeFromCart = (productId) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  };

  // Update quantity
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Clear cart
  const clearCart = () => {
    setItems([]);
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal > 0 && subtotal < 2500 ? 120 : 0; // Free delivery over ₹2500
  const total = subtotal + deliveryFee;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        deliveryFee,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
