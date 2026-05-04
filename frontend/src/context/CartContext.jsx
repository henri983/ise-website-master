import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const storedCart = localStorage.getItem("ise_cart");

    if (!storedCart) {
      return [];
    }

    try {
      return JSON.parse(storedCart);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ise_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = ({ event, ticketType }) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.ticketTypeId === ticketType.id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item.ticketTypeId === ticketType.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ticketTypeId: ticketType.id,
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.start_date,
          eventLocation: event.location,
          ticketName: ticketType.name,
          price: Number(ticketType.price),
          quantity: 1
        }
      ];
    });
  };

  const removeFromCart = (ticketTypeId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.ticketTypeId !== ticketTypeId)
    );
  };

  const updateQuantity = (ticketTypeId, quantity) => {
    const parsedQuantity = Number(quantity);

    if (parsedQuantity <= 0) {
      removeFromCart(ticketTypeId);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.ticketTypeId === ticketTypeId
          ? { ...item, quantity: parsedQuantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalAmount = useMemo(() => {
    return cartItems.reduce((total, item) => {
      return total + Number(item.price) * Number(item.quantity);
    }, 0);
  }, [cartItems]);

  const totalQuantity = useMemo(() => {
    return cartItems.reduce((total, item) => total + Number(item.quantity), 0);
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalAmount,
        totalQuantity,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  return useContext(CartContext);
};