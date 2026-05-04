import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
import { validatePromoCode } from "../services/promoService";

function CartPage() {
  const navigate = useNavigate();

  const {
    cartItems,
    totalAmount,
    removeFromCart,
    updateQuantity,
    clearCart
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [promoLoading, setPromoLoading] = useState(false);
  const [error, setError] = useState("");
  const [promoMessage, setPromoMessage] = useState("");

  const finalAmount = useMemo(() => {
    return Math.max(Number(totalAmount) - Number(discountAmount), 0);
  }, [totalAmount, discountAmount]);

  const handleApplyPromo = async () => {
    setError("");
    setPromoMessage("");

    if (!promoInput.trim()) {
      setError("Entre un code promo.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Ton panier est vide.");
      return;
    }

    try {
      setPromoLoading(true);

      const data = await validatePromoCode({
        code: promoInput.trim(),
        cartTotal: totalAmount
      });

      setAppliedPromo(data.promo);
      setDiscountAmount(Number(data.discountAmount || 0));
      setPromoMessage(`Code ${data.promo.code} appliqué avec succès.`);
    } catch (err) {
      setAppliedPromo(null);
      setDiscountAmount(0);
      setError(err.response?.data?.message || "Code promo invalide.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
    setPromoInput("");
    setPromoMessage("");
  };

  const handleCheckout = async () => {
    setError("");

    if (cartItems.length === 0) {
      setError("Ton panier est vide.");
      return;
    }

    try {
      setLoading(true);

      const items = cartItems.map((item) => ({
        ticketTypeId: item.ticketTypeId,
        quantity: item.quantity
      }));

      await createOrder(items, appliedPromo?.code || null);

      clearCart();
      handleRemovePromo();
      navigate("/my-tickets");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la validation de commande.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <section className="cart-layout">
        <div className="cart-main">
          <span className="section-kicker">Panier</span>
          <h1>Mon panier</h1>

          {error && <div className="alert-error">{error}</div>}
          {promoMessage && <div className="alert-success">{promoMessage}</div>}

          {cartItems.length === 0 ? (
            <div className="empty-state">
              Ton panier est vide.
              <br />
              <Link to="/catalogue">Retour au catalogue</Link>
            </div>
          ) : (
            <div className="cart-list">
              {cartItems.map((item) => (
                <article key={item.ticketTypeId} className="cart-item">
                  <div>
                    <h3>{item.eventTitle}</h3>
                    <p>{item.ticketName}</p>
                    <span>{item.eventLocation}</span>
                  </div>

                  <div className="cart-item-actions">
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(event) => {
                        updateQuantity(item.ticketTypeId, event.target.value);
                        handleRemovePromo();
                      }}
                    />

                    <strong>
                      {(Number(item.price) * Number(item.quantity)).toFixed(2)} €
                    </strong>

                    <button
                      className="btn-secondary"
                      onClick={() => {
                        removeFromCart(item.ticketTypeId);
                        handleRemovePromo();
                      }}
                    >
                      Retirer
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="cart-summary">
          <h2>Résumé</h2>

          <div className="promo-box">
            <label>Code promo</label>

            <div className="promo-row">
              <input
                type="text"
                placeholder="WELCOME10"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
                disabled={Boolean(appliedPromo)}
              />

              {!appliedPromo ? (
                <button
                  className="btn-secondary"
                  onClick={handleApplyPromo}
                  disabled={promoLoading || cartItems.length === 0}
                >
                  {promoLoading ? "..." : "OK"}
                </button>
              ) : (
                <button className="btn-secondary" onClick={handleRemovePromo}>
                  X
                </button>
              )}
            </div>

            {appliedPromo && (
              <small>
                {appliedPromo.discount_type === "percent"
                  ? `${appliedPromo.discount_value}% de réduction`
                  : `${Number(appliedPromo.discount_value).toFixed(2)} € de réduction`}
              </small>
            )}
          </div>

          <div className="summary-line">
            <span>Articles</span>
            <strong>{cartItems.length}</strong>
          </div>

          <div className="summary-line">
            <span>Total initial</span>
            <strong>
              {Number(totalAmount) === 0
                ? "Gratuit"
                : `${Number(totalAmount).toFixed(2)} €`}
            </strong>
          </div>

          <div className="summary-line">
            <span>Réduction</span>
            <strong>- {Number(discountAmount).toFixed(2)} €</strong>
          </div>

          <div className="summary-line final-total">
            <span>Total final</span>
            <strong>
              {Number(finalAmount) === 0
                ? "Gratuit"
                : `${Number(finalAmount).toFixed(2)} €`}
            </strong>
          </div>

          <button
            className="btn-primary full-width"
            onClick={handleCheckout}
            disabled={loading || cartItems.length === 0}
          >
            {loading ? "Validation..." : "Valider la commande"}
          </button>

          <button
            className="btn-secondary full-width"
            onClick={() => {
              clearCart();
              handleRemovePromo();
            }}
            disabled={cartItems.length === 0}
          >
            Vider le panier
          </button>
        </aside>
      </section>
    </main>
  );
}

export default CartPage;