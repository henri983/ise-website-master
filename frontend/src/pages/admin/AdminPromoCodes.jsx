import React, { useEffect, useState } from "react";
import LoadingSpinner from "../../components/LoadingSpinner";
import {
  createPromoCode,
  deletePromoCode,
  getPromoCodes
} from "../../services/promoService";

const initialForm = {
  code: "",
  discountType: "percent",
  discountValue: 10,
  maxUses: 100,
  expiresAt: "2026-12-31T23:59",
  isActive: true
};

function AdminPromoCodes() {
  const [promoCodes, setPromoCodes] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPromoCodes = async () => {
    try {
      setLoading(true);
      const data = await getPromoCodes();
      setPromoCodes(data.promoCodes || []);
    } catch (err) {
      setError(err.response?.data?.message || "Impossible de charger les codes promos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromoCodes();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      await createPromoCode({
        code: formData.code,
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        maxUses: Number(formData.maxUses),
        expiresAt: formData.expiresAt || null,
        isActive: formData.isActive
      });

      setSuccess("Code promo créé avec succès.");
      setFormData(initialForm);
      await loadPromoCodes();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la création du code promo.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (promoId) => {
    const confirmed = window.confirm("Supprimer ce code promo ?");

    if (!confirmed) {
      return;
    }

    try {
      await deletePromoCode(promoId);
      setSuccess("Code promo supprimé.");
      await loadPromoCodes();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement des codes promos..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Admin</span>
          <h1>Codes promos</h1>
          <p>Crée et gère les réductions applicables dans le panier ISE.</p>
        </div>
      </section>

      <section className="promo-admin-layout">
        <div className="admin-form-card">
          <span className="section-kicker">Création</span>
          <h2>Nouveau code promo</h2>

          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-success">{success}</div>}

          <form onSubmit={handleSubmit} className="admin-event-form">
            <div className="field">
              <label>Code</label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    code: event.target.value.toUpperCase()
                  })
                }
                placeholder="WELCOME10"
                required
              />
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Type de réduction</label>
                <select
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleChange}
                >
                  <option value="percent">Pourcentage</option>
                  <option value="fixed">Montant fixe</option>
                </select>
              </div>

              <div className="field">
                <label>Valeur</label>
                <input
                  type="number"
                  name="discountValue"
                  min="0"
                  step="0.01"
                  value={formData.discountValue}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="field-grid">
              <div className="field">
                <label>Nombre max utilisations</label>
                <input
                  type="number"
                  name="maxUses"
                  min="1"
                  value={formData.maxUses}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label>Expiration</label>
                <input
                  type="datetime-local"
                  name="expiresAt"
                  value={formData.expiresAt}
                  onChange={handleChange}
                />
              </div>
            </div>

            <label className="checkbox-field">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              Code actif
            </label>

            <button className="btn-primary full-width" disabled={saving}>
              {saving ? "Création..." : "Créer le code promo"}
            </button>
          </form>
        </div>

        <div className="admin-table-card promo-table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Valeur</th>
                <th>Utilisation</th>
                <th>Expiration</th>
                <th>Actif</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {promoCodes.map((promo) => (
                <tr key={promo.id}>
                  <td>{promo.code}</td>
                  <td>{promo.discount_type}</td>
                  <td>
                    {promo.discount_type === "percent"
                      ? `${promo.discount_value}%`
                      : `${Number(promo.discount_value).toFixed(2)} €`}
                  </td>
                  <td>
                    {promo.used_count}
                    {promo.max_uses ? ` / ${promo.max_uses}` : ""}
                  </td>
                  <td>
                    {promo.expires_at
                      ? new Date(promo.expires_at).toLocaleDateString("fr-FR")
                      : "Aucune"}
                  </td>
                  <td>{promo.is_active ? "Oui" : "Non"}</td>
                  <td>
                    <button
                      className="btn-danger small-button"
                      onClick={() => handleDelete(promo.id)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {promoCodes.length === 0 && (
            <div className="empty-state">
              Aucun code promo enregistré.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminPromoCodes;