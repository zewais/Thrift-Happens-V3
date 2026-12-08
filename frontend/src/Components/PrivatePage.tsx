import useAuth from "../hooks/useAuth";
export default function PrivatePage() {
  const { currentUser, handleLogout } = useAuth();
  return (
    <div>
      <h2>THIS IS A PRIVATE PAGE</h2>
      <p>{`Welcome ${currentUser?.username}`}</p>
      <button onClick={() => handleLogout()}>Logout</button>
    </div>
  );
}
