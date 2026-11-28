import React, { createContext, useState, useEffect, useContext } from 'react';
import { getStorageItem, saveStorageItem, STORAGE_KEYS } from '../storage/asyncStorage';

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadWishlist() {
      try {
        const stored = await getStorageItem(STORAGE_KEYS.WISHLIST, []);
        if (Array.isArray(stored)) {
          setItems(stored);
        }
      } catch (err) {
        console.error('Error loading wishlist:', err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadWishlist();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveStorageItem(STORAGE_KEYS.WISHLIST, items);
    }
  }, [items, isLoaded]);

  const toggleWishlist = (product) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId) => {
    return items.some((p) => p.id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        toggleWishlist,
        isInWishlist,
        count: items.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
