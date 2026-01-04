import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user, logout, ready } = useAuth();

  if (!ready) return <p>Loading...</p>;
  if (!user) return <p>Please login</p>;

  const permissionsArray: string[] = Array.isArray(user.permissions)
  ? user.permissions
  : JSON.parse(user.permissions || "[]");

  return (
    <div>
      
      <h1>Welcome, {user.email}</h1>
      <button onClick={logout}>Logout</button>

      <h2>Permissions:</h2>
      <ul>
        {permissionsArray.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
