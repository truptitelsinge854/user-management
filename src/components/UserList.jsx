import { useState, useEffect } from 'react';
import { getAllUsers, deleteUser, searchUsers } from '../services/api';
import '../styles/userlist.css';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [deleteMessage, setDeleteMessage] = useState('');

  // Fetch all users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    if (searchTerm.trim()) {
      handleSearch();
    } else {
      setFilteredUsers(users);
    }
  }, [users, searchTerm]);

  // Fetch users from API
  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Handle search
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }

    try {
      const data = await searchUsers(searchTerm);
      setFilteredUsers(data);
    } catch (err) {
      // Fallback to client-side filtering if API search fails
      const filtered = users.filter(
        (user) =>
          user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  };

  // Handle delete user
  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(userId);
        setDeleteMessage('User deleted successfully!');
        // Remove user from list
        setUsers(users.filter((user) => user.id !== userId));
        setTimeout(() => setDeleteMessage(''), 3000);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  // Handle input change for search
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="userlist-container">
      <div className="userlist-header">
        <h2>User Management</h2>
        <a href="/create-user" className="btn-add-user">
          + Add New User
        </a>
      </div>

      {error && <div className="message error">{error}</div>}
      {deleteMessage && <div className="message success">{deleteMessage}</div>}

      <div className="search-box">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="search-input"
        />
        <button onClick={fetchUsers} className="btn-refresh">
          Refresh
        </button>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="no-users">
          <p>No users found. {searchTerm && 'Try a different search term.'}</p>
        </div>
      ) : (
        <div className="users-grid">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    {user.firstName} {user.lastName}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role}`}>{user.role}</span>
                  </td>
                  <td>
                    <span className={`status status-${user.isActive ? 'active' : 'inactive'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button className="btn-edit">Edit</button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="userlist-footer">
        <p>Total Users: {filteredUsers.length}</p>
      </div>
    </div>
  );
}
