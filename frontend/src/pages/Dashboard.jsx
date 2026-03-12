import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [workspaces, setWorkspaces] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const { data } = await axios.get('/api/workspaces');
      setWorkspaces(data);
    } catch (error) {
      console.error(error);
    }
  };

  const createWorkspace = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/workspaces', { name, description });
      setShowModal(false);
      setName('');
      setDescription('');
      fetchWorkspaces();
    } catch (error) {
      console.error(error);
    }
  };

  const joinWorkspace = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/workspaces/join', { inviteCode });
      setShowJoinModal(false);
      setInviteCode('');
      fetchWorkspaces();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to join');
    }
  };

  const deleteWorkspace = async (id) => {
    if (!confirm('Delete this workspace?')) return;
    try {
      await axios.delete(`/api/workspaces/${id}`);
      fetchWorkspaces();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="dashboard">
      <header>
        <h1>Team Workspace</h1>
        <div className="user-info">
          <span>{user?.name}</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="actions">
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Create Workspace
          </button>
          <button onClick={() => setShowJoinModal(true)} className="btn-secondary">
            Join Workspace
          </button>
        </div>

        <div className="workspaces-grid">
          {workspaces.map((workspace) => (
            <div key={workspace._id} className="workspace-card">
              <h3>{workspace.name}</h3>
              <p>{workspace.description}</p>
              <div className="workspace-actions">
                <button
                  onClick={() => navigate(`/workspace/${workspace._id}`)}
                  className="btn-open"
                >
                  Open
                </button>
                {workspace.owner._id === user?._id && (
                  <button
                    onClick={() => deleteWorkspace(workspace._id)}
                    className="btn-delete"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Workspace</h2>
            <form onSubmit={createWorkspace}>
              <input
                type="text"
                placeholder="Workspace Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Create</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showJoinModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Join Workspace</h2>
            <form onSubmit={joinWorkspace}>
              <input
                type="text"
                placeholder="Invite Code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Join</button>
                <button type="button" onClick={() => setShowJoinModal(false)} className="btn-cancel">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
