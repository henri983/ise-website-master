import React, { useEffect, useState } from "react";
import LoadingSpinner from "../../components/LoadingSpinner";
import { getAdminUsers } from "../../services/adminService";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const data = await getAdminUsers();
      setUsers(data.users || []);
    } catch (error) {
      console.error("Erreur utilisateurs admin :", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  if (loading) {
    return (
      <main className="page">
        <LoadingSpinner label="Chargement des utilisateurs..." />
      </main>
    );
  }

  return (
    <main className="page">
      <section className="admin-header">
        <div>
          <span className="section-kicker">Admin</span>
          <h1>Utilisateurs</h1>
          <p>
            {users.length} compte(s) inscrit(s) sur la plateforme ISE.
          </p>
        </div>
      </section>

      <section className="admin-table-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Inscription</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong style={{ color: "var(--color-text)" }}>
                    {user.first_name} {user.last_name}
                  </strong>
                </td>
                <td>{user.email}</td>
                <td>
                  <span
                    className="ticket-status-inline"
                    style={
                      user.role === "admin"
                        ? { background: "linear-gradient(135deg,#ff0f7b,#8b0038)" }
                        : { background: "linear-gradient(135deg,#00d084,#00a36c)" }
                    }
                  >
                    {user.role === "admin" ? "Admin" : "Étudiant"}
                  </span>
                </td>
                <td>
                  {new Date(user.created_at).toLocaleDateString("fr-FR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="empty-state">Aucun utilisateur inscrit.</div>
        )}
      </section>
    </main>
  );
}

export default AdminUsers;